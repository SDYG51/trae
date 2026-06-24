import request from '@/utils/request'

export function certifyWork(data) {
  return request.post('/copyright/certify', data)
}

export function getCertification(id) {
  return request.get(`/copyright/certification/${id}`)
}

export function getCertificationList(params) {
  return request.get('/copyright/list', params)
}

export function startMonitor(assetId) {
  return request.post('/copyright/monitor/start', { assetId })
}

export function stopMonitor(assetId) {
  return request.post('/copyright/monitor/stop', { assetId })
}

export function getMonitorResults(assetId, params) {
  return request.get(`/copyright/monitor/results/${assetId}`, params)
}

export function collectEvidence(data) {
  return request.post('/copyright/evidence', data)
}

export function getEvidenceReport(id) {
  return request.get(`/copyright/evidence-report/${id}`)
}
