import { reactive } from 'vue'

// Tokens live in localStorage so a reload keeps you signed in. The access token is short lived
// (minutes); the refresh token is rotated by the server on every use.
const KEY = 'gocms.session'

interface Stored {
  accessToken: string
  refreshToken: string
  expiresAt: number // epoch ms
}

function read(): Stored | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Stored) : null
  } catch {
    return null
  }
}

const stored = read()

export const session = reactive({
  accessToken: stored?.accessToken ?? '',
  refreshToken: stored?.refreshToken ?? '',
  expiresAt: stored?.expiresAt ?? 0,
})

export function setSession(t: { access_token: string; refresh_token: string; expires_in: number | string }) {
  session.accessToken = t.access_token
  session.refreshToken = t.refresh_token
  session.expiresAt = Date.now() + Number(t.expires_in) * 1000
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...session }))
  } catch {
    /* private mode: stay signed in for this tab only */
  }
}

export function clearSession() {
  session.accessToken = ''
  session.refreshToken = ''
  session.expiresAt = 0
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
