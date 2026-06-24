import request from '@/utils/request'

export function generateSketch(data) {
  return request.post('/aigc/generate', data)
}

export function getGenerateHistory(params) {
  return request.get('/aigc/history', params)
}

export function getStyles() {
  return request.get('/aigc/styles')
}

export function enhanceImage(data) {
  return request.post('/aigc/enhance', data)
}

export function styleTransfer(data) {
  return request.post('/aigc/style-transfer', data)
}
