import request from '@/utils/request'

export function getChallengeList(params) {
  return request.get('/challenge/list', params)
}

export function getChallengeDetail(id) {
  return request.get(`/challenge/detail/${id}`)
}

export function joinChallenge(id) {
  return request.post(`/challenge/join/${id}`)
}

export function submitWork(id, data) {
  return request.post(`/challenge/submit/${id}`, data)
}

export function voteSubmission(submissionId) {
  return request.post(`/challenge/vote/${submissionId}`)
}

export function getSubmissions(challengeId, params) {
  return request.get(`/challenge/submissions/${challengeId}`, params)
}

export function getRanking(challengeId) {
  return request.get(`/challenge/ranking/${challengeId}`)
}

export function createChallenge(data) {
  return request.post('/challenge/create', data)
}
