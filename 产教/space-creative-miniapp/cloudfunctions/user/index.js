const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const wxLogin = async (data, context) => {
  const { code } = data
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const userRes = await db.collection('users').where({ openid }).get()

  if (userRes.data.length > 0) {
    return { code: 0, data: userRes.data[0], msg: '登录成功' }
  }

  const newUser = {
    openid,
    nickname: '航天创作者',
    avatar: '',
    phone: '',
    role: 'designer',
    createdAt: db.serverDate()
  }
  const addRes = await db.collection('users').add({ data: newUser })
  return { code: 0, data: { _id: addRes._id, ...newUser }, msg: '注册并登录成功' }
}

const phoneLogin = async (data, context) => {
  const { phone, code: verifyCode } = data
  if (!phone || !verifyCode) {
    return { code: -1, msg: '手机号和验证码不能为空' }
  }

  const codeRes = await db.collection('verify_codes')
    .where({ phone, code: verifyCode, used: false, expireAt: _.gt(new Date()) })
    .orderBy('createdAt', 'desc')
    .limit(1)
    .get()

  if (codeRes.data.length === 0) {
    return { code: -1, msg: '验证码无效或已过期' }
  }

  await db.collection('verify_codes').doc(codeRes.data[0]._id).update({ data: { used: true } })

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const userRes = await db.collection('users').where({ openid }).get()
  if (userRes.data.length > 0) {
    await db.collection('users').doc(userRes.data[0]._id).update({ data: { phone } })
    const updated = await db.collection('users').doc(userRes.data[0]._id).get()
    return { code: 0, data: updated.data, msg: '登录成功' }
  }

  const newUser = {
    openid,
    nickname: '航天创作者',
    avatar: '',
    phone,
    role: 'designer',
    createdAt: db.serverDate()
  }
  const addRes = await db.collection('users').add({ data: newUser })
  return { code: 0, data: { _id: addRes._id, ...newUser }, msg: '注册并登录成功' }
}

const getUserInfo = async (data, context) => {
  const { userId } = data
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  let query = userId ? { _id: userId } : { openid }
  const res = await db.collection('users').where(query).get()

  if (res.data.length === 0) {
    return { code: -1, msg: '用户不存在' }
  }
  return { code: 0, data: res.data[0], msg: '获取成功' }
}

const updateUser = async (data, context) => {
  const { nickname, avatar, role } = data
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const userRes = await db.collection('users').where({ openid }).get()
  if (userRes.data.length === 0) {
    return { code: -1, msg: '用户不存在' }
  }

  const updateData = {}
  if (nickname !== undefined) updateData.nickname = nickname
  if (avatar !== undefined) updateData.avatar = avatar
  if (role !== undefined) {
    if (!['designer', 'brand'].includes(role)) {
      return { code: -1, msg: '角色类型无效' }
    }
    updateData.role = role
  }

  await db.collection('users').doc(userRes.data[0]._id).update({ data: updateData })
  const updated = await db.collection('users').doc(userRes.data[0]._id).get()
  return { code: 0, data: updated.data, msg: '更新成功' }
}

const sendCode = async (data, context) => {
  const { phone } = data
  if (!phone) {
    return { code: -1, msg: '手机号不能为空' }
  }

  const code = String(Math.floor(100000 + Math.random() * 900000))
  const expireAt = new Date(Date.now() + 5 * 60 * 1000)

  await db.collection('verify_codes').add({
    data: {
      phone,
      code,
      used: false,
      expireAt,
      createdAt: db.serverDate()
    }
  })

  try {
    const res = await cloud.openapi.cloudbase.sendSms({
      env: cloud.DYNAMIC_CURRENT_ENV,
      content: `【航天创意】您的验证码为${code}，5分钟内有效，请勿泄露。`,
      phoneNumberList: [`+86${phone}`]
    })
    return { code: 0, msg: '验证码已发送' }
  } catch (err) {
    console.error('短信发送失败:', err)
    return { code: 0, msg: '验证码已生成（开发模式）', devCode: code }
  }
}

const actionMap = {
  wxLogin,
  phoneLogin,
  getUserInfo,
  updateUser,
  sendCode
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
