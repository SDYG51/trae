const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const WENXIN_API_KEY = process.env.WENXIN_API_KEY || ''
const WENXIN_SECRET_KEY = process.env.WENXIN_SECRET_KEY || ''

const getAccessToken = async () => {
  const url = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${WENXIN_API_KEY}&client_secret=${WENXIN_SECRET_KEY}`
  const res = await fetch(url, { method: 'POST' })
  const data = await res.json()
  return data.access_token
}

const STYLE_LIST = [
  { id: 'space_realistic', name: '航天写实', desc: '真实感航天器与太空场景' },
  { id: 'space_scifi', name: '科幻未来', desc: '未来主义太空城市与飞船' },
  { id: 'space_ink', name: '水墨航天', desc: '中国风水墨融合航天元素' },
  { id: 'space_pixel', name: '像素航天', desc: '复古像素风格航天插画' },
  { id: 'space_lowpoly', name: '低多边形', desc: 'Low-Poly风格3D航天模型' },
  { id: 'space_anime', name: '动漫航天', desc: '日系动漫风格太空冒险' },
  { id: 'space_poster', name: '航天海报', desc: '复古宣传海报风格' },
  { id: 'space_blueprint', name: '蓝图技术', desc: '工程蓝图技术风格' }
]

const STYLE_PROMPTS = {
  space_realistic: 'photorealistic, detailed spacecraft, deep space, nebula, high resolution, 8k',
  space_scifi: 'futuristic sci-fi, cyberpunk space station, neon lights, advanced technology',
  space_ink: 'Chinese ink painting style, space theme, traditional brush strokes, astronaut',
  space_pixel: 'pixel art, retro game style, space exploration, 16-bit, spacecraft',
  space_lowpoly: 'low polygon 3D render, geometric shapes, space shuttle, minimal, clean',
  space_anime: 'anime style, space adventure, colorful, Studio Ghibli inspired, astronaut girl',
  space_poster: 'vintage propaganda poster style, space race, retro, bold typography, USSR style',
  space_blueprint: 'technical blueprint, engineering drawing, spacecraft schematic, grid lines, cyan'
}

const generate = async (data, context) => {
  const { prompt, style = 'space_realistic' } = data
  if (!prompt) {
    return { code: -1, msg: '请输入创作描述' }
  }

  const styleInfo = STYLE_LIST.find(s => s.id === style)
  if (!styleInfo) {
    return { code: -1, msg: '不支持的风格类型' }
  }

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    const accessToken = await getAccessToken()
    const stylePrompt = STYLE_PROMPTS[style] || ''
    const fullPrompt = `${prompt}, ${stylePrompt}, space theme, high quality, masterpiece`

    const url = `https://aip.baidubce.com/rpc/2.0/ernievilg/v1/txt2img?access_token=${accessToken}`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: fullPrompt,
        style: style,
        resolution: '1024x1024',
        num: 1
      })
    })
    const result = await res.json()

    let imageUrl = ''
    let taskId = ''

    if (result.data && result.data.task_id) {
      taskId = result.data.task_id
      const pollUrl = `https://aip.baidubce.com/rpc/2.0/ernievilg/v1/getImg?access_token=${accessToken}`
      let attempts = 0
      while (attempts < 30) {
        await new Promise(resolve => setTimeout(resolve, 2000))
        const pollRes = await fetch(pollUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ task_id: taskId })
        })
        const pollData = await pollRes.json()
        if (pollData.data && pollData.data.status === 1 && pollData.data.img_urls) {
          imageUrl = pollData.data.img_urls[0].image
          break
        }
        if (pollData.data && pollData.data.status === -1) {
          return { code: -1, msg: '生成失败，请重试' }
        }
        attempts++
      }
    } else if (result.data && result.data.img_urls) {
      imageUrl = result.data.img_urls[0].image
    } else {
      return { code: -1, msg: result.error_msg || '生成失败，请重试' }
    }

    if (!imageUrl) {
      return { code: -1, msg: '生成超时，请稍后查询历史记录' }
    }

    const historyRecord = {
      userId: openid,
      prompt,
      style,
      styleName: styleInfo.name,
      imageUrl,
      taskId,
      createdAt: db.serverDate()
    }
    await db.collection('aigc_history').add({ data: historyRecord })

    return { code: 0, data: historyRecord, msg: '生成成功' }
  } catch (err) {
    console.error('AIGC生成失败:', err)
    return { code: -1, msg: '生成服务异常，请稍后重试' }
  }
}

const getHistory = async (data, context) => {
  const { page = 1, pageSize = 10, style } = data
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  let query = { userId: openid }
  if (style) query.style = style

  const totalRes = await db.collection('aigc_history').where(query).count()
  const listRes = await db.collection('aigc_history')
    .where(query)
    .orderBy('createdAt', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get()

  return {
    code: 0,
    data: {
      list: listRes.data,
      total: totalRes.total,
      page,
      pageSize
    },
    msg: '获取成功'
  }
}

const getStyles = async (data, context) => {
  return { code: 0, data: STYLE_LIST, msg: '获取成功' }
}

const actionMap = {
  generate,
  getHistory,
  getStyles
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
