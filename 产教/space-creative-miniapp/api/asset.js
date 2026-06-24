import request from '@/utils/request'

export function getAssetList(params) {
  return request.get('/asset/list', params)
}

export function getAssetDetail(id) {
  return request.get(`/asset/detail/${id}`)
}

export function uploadAsset(data) {
  return request.post('/asset/upload', data)
}

export function uploadAssetFile(filePath, formData = {}) {
  return request.upload('/asset/upload-file', filePath, 'file', formData)
}

export function updateAsset(id, data) {
  return request.put(`/asset/update/${id}`, data)
}

export function deleteAsset(id) {
  return request.del(`/asset/delete/${id}`)
}

export function buyAsset(id) {
  return request.post(`/asset/buy/${id}`)
}

export function likeAsset(id) {
  return request.post(`/asset/like/${id}`)
}

export function getCategories() {
  return request.get('/asset/categories')
}

export function getRecommendList(params) {
  return request.get('/asset/recommend', params)
}

export function searchAssets(params) {
  return request.get('/asset/search', params)
}
