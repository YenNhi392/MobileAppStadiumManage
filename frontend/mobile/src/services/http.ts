import axios from 'axios'
import { getAuthSession } from './auth-session'

// Use Android emulator loopback by default; change for physical device.
const API_BASE_URL = 'http://192.168.1.43:3000'

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
})

http.interceptors.request.use(config => {
  const session = getAuthSession()
  if (session.userId) {
    config.headers['x-user-id'] = session.userId
  }

  return config
})
