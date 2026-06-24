const BASE_URL = ''

class Request {
  constructor() {
    this.baseUrl = BASE_URL
  }

  request(options = {}) {
    return new Promise((resolve, reject) => {
      const token = uni.getStorageSync('token')
      const header = {
        'Content-Type': 'application/json',
        ...options.header
      }
      if (token) {
        header.Authorization = `Bearer ${token}`
      }

      uni.request({
        url: this.baseUrl + options.url,
        method: options.method || 'GET',
        data: options.data || {},
        header,
        success: (res) => {
          if (res.statusCode === 200) {
            if (res.data.code === 0) {
              resolve(res.data.data)
            } else if (res.data.code === 401) {
              this.handleUnauthorized()
              reject(res.data)
            } else {
              uni.showToast({
                title: res.data.message || '请求失败',
                icon: 'none'
              })
              reject(res.data)
            }
          } else {
            uni.showToast({
              title: '网络异常',
              icon: 'none'
            })
            reject(res)
          }
        },
        fail: (err) => {
          uni.showToast({
            title: '网络异常，请稍后重试',
            icon: 'none'
          })
          reject(err)
        }
      })
    })
  }

  handleUnauthorized() {
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
    uni.reLaunch({ url: '/pages/login/index' })
  }

  get(url, data = {}) {
    return this.request({ url, method: 'GET', data })
  }

  post(url, data = {}) {
    return this.request({ url, method: 'POST', data })
  }

  put(url, data = {}) {
    return this.request({ url, method: 'PUT', data })
  }

  del(url, data = {}) {
    return this.request({ url, method: 'DELETE', data })
  }

  upload(url, filePath, name = 'file', formData = {}) {
    return new Promise((resolve, reject) => {
      const token = uni.getStorageSync('token')
      uni.uploadFile({
        url: this.baseUrl + url,
        filePath,
        name,
        formData,
        header: {
          Authorization: token ? `Bearer ${token}` : ''
        },
        success: (res) => {
          const data = JSON.parse(res.data)
          if (data.code === 0) {
            resolve(data.data)
          } else {
            uni.showToast({ title: data.message || '上传失败', icon: 'none' })
            reject(data)
          }
        },
        fail: (err) => {
          uni.showToast({ title: '上传失败', icon: 'none' })
          reject(err)
        }
      })
    })
  }
}

export default new Request()
