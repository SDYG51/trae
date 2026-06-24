const TOKEN_KEY = 'token'
const USER_INFO_KEY = 'userInfo'
const LOCALE_KEY = 'locale'

export function getToken() {
  try { return uni.getStorageSync(TOKEN_KEY) } catch (e) { return '' }
}

export function setToken(token) {
  try { uni.setStorageSync(TOKEN_KEY, token) } catch (e) {}
}

export function removeToken() {
  try { uni.removeStorageSync(TOKEN_KEY) } catch (e) {}
}

export function getUserInfo() {
  try { return uni.getStorageSync(USER_INFO_KEY) || null } catch (e) { return null }
}

export function setUserInfo(info) {
  try { uni.setStorageSync(USER_INFO_KEY, info) } catch (e) {}
}

export function removeUserInfo() {
  try { uni.removeStorageSync(USER_INFO_KEY) } catch (e) {}
}

export function getLocale() {
  try { return uni.getStorageSync(LOCALE_KEY) || 'zh' } catch (e) { return 'zh' }
}

export function setLocale(locale) {
  try { uni.setStorageSync(LOCALE_KEY, locale) } catch (e) {}
}

export function checkLogin() {
  return !!getToken()
}

export function requireLogin() {
  return new Promise((resolve, reject) => {
    if (checkLogin()) {
      resolve(true)
    } else {
      uni.navigateTo({ url: '/pages/login/index' })
      reject(new Error('Not logged in'))
    }
  })
}
