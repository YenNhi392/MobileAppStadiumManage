type AuthSession = {
  userId?: string
  role?: string
  macs?: string
  hovaten?: string
  hinhanh?: string
}

let currentSession: AuthSession = {}

export function setAuthSession(session: AuthSession) {
  currentSession = {
    userId: session.userId,
    role: session.role,
    macs: session.macs,
    hovaten: session.hovaten,
    hinhanh: session.hinhanh,
  }
}

export function getAuthSession() {
  return currentSession
}

export function clearAuthSession() {
  currentSession = {}
}
