import http from './http'

export function fetchCaptcha() {
  return http.get('/api/captcha/generate')
}

export function verifyCaptcha(captchaId, code) {
  return http.post('/api/captcha/verify', null, { params: { captchaId, code } })
}
