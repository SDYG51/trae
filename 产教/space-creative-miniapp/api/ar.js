import request from '@/utils/request'

export function uploadModel(filePath, formData = {}) {
  return request.upload('/ar/upload-model', filePath, 'model', formData)
}

export function generateArLink(modelId) {
  return request.post('/ar/generate-link', { modelId })
}

export function getArLink(id) {
  return request.get(`/ar/link/${id}`)
}

export function getArList(params) {
  return request.get('/ar/list', params)
}

export function deleteArLink(id) {
  return request.del(`/ar/delete/${id}`)
}
