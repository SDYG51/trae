const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const uploadModel = async (data, context) => {
  const { fileID, modelName, description, format, fileSize } = data
  if (!fileID || !modelName) {
    return { code: -1, msg: '模型文件和名称不能为空' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const modelRecord = {
    userId: openid,
    modelName,
    description: description || '',
    modelUrl: fileID,
    format: format || 'glb',
    fileSize: fileSize || 0,
    status: 'uploaded',
    createdAt: db.serverDate()
  }

  const addRes = await db.collection('ar_models').add({ data: modelRecord })
  return { code: 0, data: { _id: addRes._id, ...modelRecord }, msg: '上传成功' }
}

const generateLink = async (data, context) => {
  const { modelUrl, modelName, description, enableAR = true, enableVR = false } = data
  if (!modelUrl) {
    return { code: -1, msg: '模型地址不能为空' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENINT

  const linkId = `ar_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`
  const arLink = `https://space-creative.miniapp/ar/viewer?id=${linkId}`
  const embedCode = `<iframe src="${arLink}" width="100%" height="600" frameborder="0" allow="xr-spatial-tracking; camera; microphone"></iframe>`

  const linkRecord = {
    userId: openid,
    modelUrl,
    modelName: modelName || '未命名模型',
    description: description || '',
    arLink,
    embedCode,
    linkId,
    enableAR,
    enableVR,
    status: 'active',
    createdAt: db.serverDate()
  }

  const addRes = await db.collection('ar_links').add({ data: linkRecord })

  if (modelUrl.startsWith('cloud://')) {
    try {
      const tempListRes = await cloud.getTempFileURL({ fileList: [modelUrl] })
      if (tempListRes.fileList && tempListRes.fileList[0]) {
        linkRecord.tempFileURL = tempListRes.fileList[0].tempFileURL
      }
    } catch (err) {
      console.error('获取临时链接失败:', err)
    }
  }

  return { code: 0, data: { _id: addRes._id, ...linkRecord }, msg: '生成成功' }
}

const getList = async (data, context) => {
  const { page = 1, pageSize = 10, status } = data

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  let query = { userId: openid }
  if (status) query.status = status

  const totalRes = await db.collection('ar_links').where(query).count()
  const listRes = await db.collection('ar_links')
    .where(query)
    .orderBy('createdAt', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get()

  return {
    code: 0,
    data: { list: listRes.data, total: totalRes.total, page, pageSize },
    msg: '获取成功'
  }
}

const actionMap = {
  uploadModel,
  generateLink,
  getList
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
