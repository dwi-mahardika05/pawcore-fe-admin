import { computed, reactive } from 'vue'
import { api } from './api'
import { clearSession, session, setSession } from './session'
import type { Me, MeResponse, TokenPair, User } from './types'

const state = reactive<{ me: Me | null; loaded: boolean }>({ me: null, loaded: false })

window.addEventListener('gocms:signed-out', () => {
  state.me = null
})

export const isAuthenticated = computed(() => !!session.accessToken)

export async function login(email: string, password: string): Promise<TokenPair> {
  const t = await api.post<TokenPair>('/auth/login', { email, password }, { auth: false })
  setSession(t)
  state.me = null
  state.loaded = false
  return t
}

export async function loadMe(force = false): Promise<Me | null> {
  if (!session.accessToken) return null
  if (state.me && !force) return state.me
  const raw = await api.get<MeResponse>('/me')
  // /me only has the id, email, roles and permissions. The name and last login come from the
  // caller's own user record. While a password change is pending that endpoint is closed, so
  // fall back to what /me gave us.
  let user: User = {
    id: raw.user_id,
    name: '',
    email: raw.email,
    status: 'active',
    roles: raw.roles,
    email_verified: false,
    created_at: '',
  }
  if (!raw.must_change_password) {
    try {
      user = await api.get<User>(`/users/${raw.user_id}`)
    } catch {
      /* keep the fallback */
    }
  }
  state.me = { user, permissions: raw.permissions, must_change_password: raw.must_change_password }
  state.loaded = true
  return state.me
}

export async function changePassword(current: string, next: string) {
  const t = await api.put<TokenPair>('/me/password', { current_password: current, new_password: next })
  setSession(t)
  await loadMe(true)
}

export async function logout() {
  const refresh = session.refreshToken
  clearSession()
  state.me = null
  state.loaded = false
  if (refresh) {
    try {
      await api.post('/auth/logout', { refresh_token: refresh }, { auth: false })
    } catch {
      /* the local session is already gone */
    }
  }
}

export function useAuth() {
  return {
    me: computed(() => state.me),
    user: computed(() => state.me?.user ?? null),
    permissions: computed(() => state.me?.permissions ?? []),
    can: (perm: string) => !!state.me?.permissions.includes(perm),
    canAny: (...perms: string[]) => perms.some((p) => state.me?.permissions.includes(p)),
  }
}
