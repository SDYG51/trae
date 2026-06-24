import request from '@/utils/request'

export function wxLogin(code) {
  return request.post('/user/wx-login', { code })
}

export function phoneLogin(phone, code) {
  return request.post('/user/phone-login', { phone, code })
}

export function sendSmsCode(phone) {
  return request.post('/user/send-code', { phone })
}

export function getUserInfo() {
  return request.get('/user/info')
}

export function updateUserInfo(data) {
  return request.put('/user/info', data)
}

export function updateUserAvatar(filePath) {
  return request.upload('/user/avatar', filePath, 'avatar')
}
