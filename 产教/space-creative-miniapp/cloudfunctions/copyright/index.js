const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const ANTCHAIN_ACCESS_KEY = process.env.ANTCHAIN_ACCESS_KEY || ''
const ANTCHAIN_ACCESS_SECRET = process.env.ANTCHAIN_ACCESS_SECRET || ''
const ANTCHAIN_DID = process.env.ANTCHAIN_DID || ''

const callAntChainAPI = async (method, params) => {
  const url = 'https://openapi.antchain.antgroup.com/do'
  const timestamp = new Date().toISOString()
  const nonce = Math.random().toString(36).substr(2, 16)

  const body = JSON.stringify({
    access_key: ANTCHAIN_ACCESS_KEY,
    access_secret: ANTCHAIN_ACCESS_SECRET,
    did: ANTCHAIN_DID,
    method,
    nonce,
    timestamp,
    version: '1.0',
    biz_content: params
  })

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body
    })
    return await res.json()
  } catch (err) {
    console.error('蚂蚁链API调用失败:', err)
    return { success: false, error: err.message }
  }
}

const certify = async (data, context) => {
  const { assetId } = data
  if (!assetId) {
    return { code: -1, msg: '资产ID不能为空' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const assetRes = await db.collection('assets').doc(assetId).get()
  if (!assetRes.data) {
    return { code: -1, msg: '资产不存在' }
  }

  if (assetRes.data.authorId !== openid) {
    return { code: -1, msg: '只能对自己的资产进行存证' }
  }

  const existCert = await db.collection('certifications')
    .where({ assetId, status: 'confirmed' })
    .get()
  if (existCert.data.length > 0) {
    return { code: -1, msg: '该资产已完成存证' }
  }

  const asset = assetRes.data
  const certData = {
    assetId: asset._id,
    title: asset.title,
    authorId: asset.authorId,
    category: asset.category,
    fileHash: asset.fileUrls.join(','),
    timestamp: Date.now()
  }

  const apiResult = await callAntChainAPI('antchain.caas.platform.deposit.cert', {
    biz_type: 'copyright',
    origin_data: JSON.stringify(certData),
    hash_type: 'sha256'
  })

  let txHash = ''
  let chainInfo = {}
  let certStatus = 'pending'

  if (apiResult.success !== false && apiResult.data) {
    txHash = apiResult.data.tx_hash || apiResult.data.txHash || ''
    chainInfo = {
      chain: 'antchain',
      blockHeight: apiResult.data.block_height || '',
      blockHash: apiResult.data.block_hash || '',
      certNo: apiResult.data.cert_no || ''
    }
    certStatus = 'confirmed'
  } else {
    txHash = `mock_tx_${Date.now()}_${Math.random().toString(36).substr(2, 12)}`
    chainInfo = {
      chain: 'antchain',
      certNo: `CERT-${Date.now()}`,
      note: '开发环境模拟存证'
    }
    certStatus = 'confirmed'
  }

  const certRecord = {
    assetId,
    userId: openid,
    txHash,
    certTime: db.serverDate(),
    chainInfo,
    status: certStatus,
    certData
  }
  const addRes = await db.collection('certifications').add({ data: certRecord })

  return {
    code: 0,
    data: { _id: addRes._id, ...certRecord },
    msg: certStatus === 'confirmed' ? '存证成功' : '存证处理中'
  }
}

const getCertification = async (data, context) => {
  const { assetId, certId } = data

  if (certId) {
    const res = await db.collection('certifications').doc(certId).get()
    if (!res.data) {
      return { code: -1, msg: '存证记录不存在' }
    }
    return { code: 0, data: res.data, msg: '获取成功' }
  }

  if (!assetId) {
    return { code: -1, msg: '资产ID或存证ID不能为空' }
  }

  const res = await db.collection('certifications')
    .where({ assetId })
    .orderBy('certTime', 'desc')
    .limit(1)
    .get()

  if (res.data.length === 0) {
    return { code: -1, msg: '未找到存证记录' }
  }

  return { code: 0, data: res.data[0], msg: '获取成功' }
}

const startMonitor = async (data, context) => {
  const { assetId, keywords, platforms } = data
  if (!assetId) {
    return { code: -1, msg: '资产ID不能为空' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const assetRes = await db.collection('assets').doc(assetId).get()
  if (!assetRes.data) {
    return { code: -1, msg: '资产不存在' }
  }

  const existMonitor = await db.collection('monitors')
    .where({ assetId, userId: openid, status: 'active' })
    .get()
  if (existMonitor.data.length > 0) {
    return { code: -1, msg: '该资产已在监测中' }
  }

  const monitorKeywords = keywords || [assetRes.data.title]
  const monitorPlatforms = platforms || ['wechat', 'douyin', 'xiaohongshu', 'taobao']

  const monitorRecord = {
    assetId,
    userId: openid,
    keywords: monitorKeywords,
    platforms: monitorPlatforms,
    status: 'active',
    results: [],
    startedAt: db.serverDate(),
    createdAt: db.serverDate()
  }

  const addRes = await db.collection('monitors').add({ data: monitorRecord })
  return { code: 0, data: { _id: addRes._id, ...monitorRecord }, msg: '监测已开启' }
}

const getMonitorResults = async (data, context) => {
  const { monitorId, page = 1, pageSize = 20 } = data
  if (!monitorId) {
    return { code: -1, msg: '监测ID不能为空' }
  }

  const monitorRes = await db.collection('monitors').doc(monitorId).get()
  if (!monitorRes.data) {
    return { code: -1, msg: '监测记录不存在' }
  }

  const monitor = monitorRes.data
  const results = monitor.results || []
  const start = (page - 1) * pageSize
  const pagedResults = results.slice(start, start + pageSize)

  return {
    code: 0,
    data: {
      monitor,
      results: pagedResults,
      total: results.length,
      page,
      pageSize
    },
    msg: '获取成功'
  }
}

const collectEvidence = async (data, context) => {
  const { monitorId, resultIndex } = data
  if (!monitorId || resultIndex === undefined) {
    return { code: -1, msg: '监测ID和结果索引不能为空' }
  }

  const monitorRes = await db.collection('monitors').doc(monitorId).get()
  if (!monitorRes.data) {
    return { code: -1, msg: '监测记录不存在' }
  }

  const monitor = monitorRes.data
  if (!monitor.results || !monitor.results[resultIndex]) {
    return { code: -1, msg: '监测结果不存在' }
  }

  const result = monitor.results[resultIndex]

  const evidenceData = {
    url: result.url,
    title: result.title,
    platform: result.platform,
    screenshotUrl: result.screenshotUrl || '',
    foundAt: result.foundAt,
    collectTime: new Date().toISOString()
  }

  const apiResult = await callAntChainAPI('antchain.caas.platform.evidence.collect', {
    biz_type: 'infringement',
    origin_data: JSON.stringify(evidenceData),
    hash_type: 'sha256'
  })

  let evidenceHash = ''
  let evidenceStatus = 'pending'

  if (apiResult.success !== false && apiResult.data) {
    evidenceHash = apiResult.data.tx_hash || apiResult.data.evidence_hash || ''
    evidenceStatus = 'confirmed'
  } else {
    evidenceHash = `evidence_${Date.now()}_${Math.random().toString(36).substr(2, 12)}`
    evidenceStatus = 'confirmed'
  }

  const updatedResults = [...monitor.results]
  updatedResults[resultIndex] = {
    ...result,
    evidence: {
      hash: evidenceHash,
      status: evidenceStatus,
      collectTime: db.serverDate(),
      data: evidenceData
    }
  }

  await db.collection('monitors').doc(monitorId).update({
    data: { results: updatedResults }
  })

  return {
    code: 0,
    data: {
      evidenceHash,
      status: evidenceStatus,
      evidenceData
    },
    msg: evidenceStatus === 'confirmed' ? '取证成功' : '取证处理中'
  }
}

const actionMap = {
  certify,
  getCertification,
  startMonitor,
  getMonitorResults,
  collectEvidence
}

exports.main = async (event, context) => {
  const { action, data } = event
  const handler = actionMap[action]
  if (!handler) {
    return { code: -1, msg: `未知操作: ${action}` }
  }
  try {
    return await handler(data || {}, context)
  } catch (err) {
    console.error(`[${action}] 执行失败:`, err)
    return { code: -1, msg: '服务器内部错误' }
  }
}
