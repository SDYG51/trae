const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const list = async (data, context) => {
  const { page = 1, pageSize = 10, status } = data

  let query = {}
  if (status) query.status = status

  const totalRes = await db.collection('challenges').where(query).count()
  const listRes = await db.collection('challenges')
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

const detail = async (data, context) => {
  const { challengeId } = data
  if (!challengeId) {
    return { code: -1, msg: '挑战赛ID不能为空' }
  }

  const res = await db.collection('challenges').doc(challengeId).get()
  if (!res.data) {
    return { code: -1, msg: '挑战赛不存在' }
  }

  const submissionsRes = await db.collection('submissions')
    .where({ challengeId })
    .orderBy('votes', 'desc')
    .limit(20)
    .get()

  const organizerRes = await db.collection('users')
    .where({ openid: res.data.organizerId })
    .get()
  const organizer = organizerRes.data.length > 0 ? organizerRes.data[0] : null

  return {
    code: 0,
    data: { ...res.data, submissions: submissionsRes.data, organizer },
    msg: '获取成功'
  }
}

const join = async (data, context) => {
  const { challengeId } = data
  if (!challengeId) {
    return { code: -1, msg: '挑战赛ID不能为空' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const challengeRes = await db.collection('challenges').doc(challengeId).get()
  if (!challengeRes.data) {
    return { code: -1, msg: '挑战赛不存在' }
  }

  const challenge = challengeRes.data
  if (challenge.status !== 'active') {
    return { code: -1, msg: '挑战赛未在进行中' }
  }

  const now = new Date()
  if (now < new Date(challenge.startDate) || now > new Date(challenge.endDate)) {
    return { code: -1, msg: '不在挑战赛时间范围内' }
  }

  if (challenge.participants && challenge.participants.includes(openid)) {
    return { code: -1, msg: '您已参加该挑战赛' }
  }

  await db.collection('challenges').doc(challengeId).update({
    data: { participants: _.push(openid) }
  })

  return { code: 0, msg: '参加成功' }
}

const submit = async (data, context) => {
  const { challengeId, assetId, description } = data
  if (!challengeId || !assetId) {
    return { code: -1, msg: '挑战赛ID和资产ID不能为空' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const challengeRes = await db.collection('challenges').doc(challengeId).get()
  if (!challengeRes.data) {
    return { code: -1, msg: '挑战赛不存在' }
  }

  if (challengeRes.data.status !== 'active') {
    return { code: -1, msg: '挑战赛未在进行中' }
  }

  const existSubmit = await db.collection('submissions')
    .where({ challengeId, userId: openid })
    .get()
  if (existSubmit.data.length > 0) {
    return { code: -1, msg: '您已投稿，请勿重复提交' }
  }

  const submission = {
    challengeId,
    userId: openid,
    assetId,
    votes: 0,
    description: description || '',
    createdAt: db.serverDate()
  }
  const addRes = await db.collection('submissions').add({ data: submission })

  if (!challengeRes.data.participants || !challengeRes.data.participants.includes(openid)) {
    await db.collection('challenges').doc(challengeId).update({
      data: { participants: _.push(openid) }
    })
  }

  return { code: 0, data: { _id: addRes._id, ...submission }, msg: '投稿成功' }
}

const vote = async (data, context) => {
  const { submissionId } = data
  if (!submissionId) {
    return { code: -1, msg: '投稿ID不能为空' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const submissionRes = await db.collection('submissions').doc(submissionId).get()
  if (!submissionRes.data) {
    return { code: -1, msg: '投稿不存在' }
  }

  const voteRes = await db.collection('challenge_votes')
    .where({ userId: openid, submissionId })
    .get()

  if (voteRes.data.length > 0) {
    await db.collection('challenge_votes').doc(voteRes.data[0]._id).remove()
    await db.collection('submissions').doc(submissionId).update({
      data: { votes: _.inc(-1) }
    })
    return { code: 0, data: { voted: false }, msg: '取消投票' }
  }

  await db.collection('challenge_votes').add({
    data: { userId: openid, submissionId, createdAt: db.serverDate() }
  })
  await db.collection('submissions').doc(submissionId).update({
    data: { votes: _.inc(1) }
  })
  return { code: 0, data: { voted: true }, msg: '投票成功' }
}

const ranking = async (data, context) => {
  const { challengeId, page = 1, pageSize = 20 } = data
  if (!challengeId) {
    return { code: -1, msg: '挑战赛ID不能为空' }
  }

  const totalRes = await db.collection('submissions')
    .where({ challengeId })
    .count()
  const listRes = await db.collection('submissions')
    .where({ challengeId })
    .orderBy('votes', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get()

  const rankings = []
  for (let i = 0; i < listRes.data.length; i++) {
    const sub = listRes.data[i]
    const userRes = await db.collection('users').where({ openid: sub.userId }).get()
    const assetRes = await db.collection('assets').doc(sub.assetId).get()
    rankings.push({
      rank: (page - 1) * pageSize + i + 1,
      submission: sub,
      user: userRes.data.length > 0 ? userRes.data[0] : null,
      asset: assetRes.data || null
    })
  }

  return {
    code: 0,
    data: { list: rankings, total: totalRes.total, page, pageSize },
    msg: '获取成功'
  }
}

const actionMap = {
  list,
  detail,
  join,
  submit,
  vote,
  ranking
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
