const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const list = async (data, context) => {
  const { page = 1, pageSize = 10, category, priceType, sort = 'createdAt', order = 'desc' } = data

  let query = { status: 'published' }
  if (category) query.category = category
  if (priceType) query.priceType = priceType

  const totalRes = await db.collection('assets').where(query).count()
  const listRes = await db.collection('assets')
    .where(query)
    .orderBy(sort, order)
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
  const { assetId } = data
  if (!assetId) {
    return { code: -1, msg: '资产ID不能为空' }
  }

  const res = await db.collection('assets').doc(assetId).get()
  if (!res.data) {
    return { code: -1, msg: '资产不存在' }
  }

  await db.collection('assets').doc(assetId).update({
    data: { views: _.inc(1) }
  })

  const authorRes = await db.collection('users').where({ openid: res.data.authorId }).get()
  const author = authorRes.data.length > 0 ? authorRes.data[0] : null

  return { code: 0, data: { ...res.data, author }, msg: '获取成功' }
}

const upload = async (data, context) => {
  const { title, description, category, coverUrl, fileUrls, priceType, price, licenseType, tags } = data
  if (!title || !category || !coverUrl) {
    return { code: -1, msg: '标题、分类和封面不能为空' }
  }

  if (!['image', 'model', 'audio', 'template'].includes(category)) {
    return { code: -1, msg: '分类类型无效' }
  }

  if (!['free', 'paid', 'license'].includes(priceType)) {
    return { code: -1, msg: '价格类型无效' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const asset = {
    title,
    description: description || '',
    category,
    coverUrl,
    fileUrls: fileUrls || [],
    priceType,
    price: price || 0,
    licenseType: licenseType || '',
    authorId: openid,
    tags: tags || [],
    likes: 0,
    downloads: 0,
    views: 0,
    status: 'published',
    createdAt: db.serverDate()
  }

  const addRes = await db.collection('assets').add({ data: asset })
  return { code: 0, data: { _id: addRes._id, ...asset }, msg: '上传成功' }
}

const buy = async (data, context) => {
  const { assetId } = data
  if (!assetId) {
    return { code: -1, msg: '资产ID不能为空' }
  }

  const assetRes = await db.collection('assets').doc(assetId).get()
  if (!assetRes.data) {
    return { code: -1, msg: '资产不存在' }
  }

  const asset = assetRes.data
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  if (asset.authorId === openid) {
    return { code: -1, msg: '不能购买自己的资产' }
  }

  const existOrder = await db.collection('orders')
    .where({ buyerId: openid, assetId, status: _.in(['paid', 'completed']) })
    .get()
  if (existOrder.data.length > 0) {
    return { code: -1, msg: '您已购买过该资产' }
  }

  if (asset.priceType === 'free') {
    const order = {
      buyerId: openid,
      sellerId: asset.authorId,
      assetId,
      amount: 0,
      status: 'completed',
      payTime: db.serverDate(),
      createdAt: db.serverDate()
    }
    await db.collection('orders').add({ data: order })
    await db.collection('assets').doc(assetId).update({ data: { downloads: _.inc(1) } })
    return { code: 0, data: order, msg: '获取成功' }
  }

  const order = {
    buyerId: openid,
    sellerId: asset.authorId,
    assetId,
    amount: asset.price,
    status: 'pending',
    payTime: null,
    createdAt: db.serverDate()
  }
  const addRes = await db.collection('orders').add({ data: order })
  return { code: 0, data: { _id: addRes._id, ...order }, msg: '订单已创建' }
}

const like = async (data, context) => {
  const { assetId } = data
  if (!assetId) {
    return { code: -1, msg: '资产ID不能为空' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const likeRes = await db.collection('asset_likes')
    .where({ userId: openid, assetId })
    .get()

  if (likeRes.data.length > 0) {
    await db.collection('asset_likes').doc(likeRes.data[0]._id).remove()
    await db.collection('assets').doc(assetId).update({ data: { likes: _.inc(-1) } })
    return { code: 0, data: { liked: false }, msg: '取消点赞' }
  }

  await db.collection('asset_likes').add({
    data: { userId: openid, assetId, createdAt: db.serverDate() }
  })
  await db.collection('assets').doc(assetId).update({ data: { likes: _.inc(1) } })
  return { code: 0, data: { liked: true }, msg: '点赞成功' }
}

const search = async (data, context) => {
  const { keyword, page = 1, pageSize = 10, category } = data
  if (!keyword) {
    return { code: -1, msg: '搜索关键词不能为空' }
  }

  let query = {
    status: 'published',
    title: db.RegExp({ regexp: keyword, options: 'i' })
  }
  if (category) query.category = category

  const totalRes = await db.collection('assets').where(query).count()
  const listRes = await db.collection('assets')
    .where(query)
    .orderBy('createdAt', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get()

  return {
    code: 0,
    data: { list: listRes.data, total: totalRes.total, page, pageSize },
    msg: '搜索成功'
  }
}

const recommend = async (data, context) => {
  const { page = 1, pageSize = 10 } = data

  const totalRes = await db.collection('assets').where({ status: 'published' }).count()
  const listRes = await db.collection('assets')
    .where({ status: 'published' })
    .orderBy('likes', 'desc')
    .orderBy('downloads', 'desc')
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
  list,
  detail,
  upload,
  buy,
  like,
  search,
  recommend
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
