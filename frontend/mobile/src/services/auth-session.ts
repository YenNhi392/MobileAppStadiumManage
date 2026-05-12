type AuthSession = {
  userId?: string
  role?: string
}

let currentSession: AuthSession = {}

export function setAuthSession(session: AuthSession) {
  currentSession = {
    userId: session.userId,
    role: session.role,
  }
}

export function getAuthSession() {
  return currentSession
}

export function clearAuthSession() {
  currentSession = {}
}
