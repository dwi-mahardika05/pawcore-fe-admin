import { tr } from '@/i18n'
import { clearSession, session, setSession } from './session'

// '' = same origin (the Vite dev server proxies /api to the gateway). In production set
// VITE_API_URL to the gateway's public URL, e.g. https://api.example.com
const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** Stable machine-readable code from the backend, e.g. "slug_taken". */
    public code = '',
    /** The parsed error body, for errors that carry details. */
    public data?: unknown,
  ) {
    super(message)
  }
}

/** Only the token endpoints and register wrap their answer as {code, message, data}. */
interface Envelope<T> {
  code: number
  message: string
  data: T
}

/** Every other success response is the object itself; failures are {code: string, message}. */
function unwrap<T>(body: unknown): T {
  if (body && typeof body === 'object' && typeof (body as Envelope<T>).code === 'number' && 'data' in body) {
    return (body as Envelope<T>).data
  }
  return (body ?? null) as T
}

type Query = Record<string, string | number | boolean | undefined | null>

interface Options {
  query?: Query
  body?: unknown
  auth?: boolean
  signal?: AbortSignal
}

function url(path: string, query?: Query) {
  const u = new URL(`${BASE}/api/v1${path}`, window.location.origin)
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, String(v))
  }
  return BASE ? u.toString() : u.pathname + u.search
}

let refreshing: Promise<boolean> | null = null

// One refresh at a time: parallel requests that hit an expired token share the same attempt.
function refresh(): Promise<boolean> {
  if (!session.refreshToken) return Promise.resolve(false)
  refreshing ??= (async () => {
    try {
      const res = await fetch(url('/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refreshToken }),
      })
      if (!res.ok) return false
      setSession(unwrap<{ access_token: string; refresh_token: string; expires_in: string | number }>(await res.json()))
      return true
    } catch {
      return false
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

async function send<T>(method: string, path: string, opts: Options, retry: boolean): Promise<T> {
  const headers: Record<string, string> = {}
  // FormData sets its own Content-Type (with the multipart boundary).
  const isForm = opts.body instanceof FormData
  if (opts.body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  if (opts.auth !== false && session.accessToken) headers.Authorization = `Bearer ${session.accessToken}`

  let res: Response
  try {
    res = await fetch(url(path, opts.query), {
      method,
      headers,
      body: opts.body === undefined ? undefined : isForm ? (opts.body as FormData) : JSON.stringify(opts.body),
      signal: opts.signal,
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ApiError(0, tr('api.text.t131'))
  }

  if (res.status === 401 && opts.auth !== false && retry && (await refresh())) {
    return send<T>(method, path, opts, false)
  }
  // 204 No Content has no body, hence the catch.
  const body = (await res.json().catch(() => null)) as { code?: unknown; message?: string } | null
  if (!res.ok) {
    if (res.status === 401 && opts.auth !== false) {
      clearSession()
      window.dispatchEvent(new Event('gocms:signed-out'))
    }
    throw new ApiError(
      res.status,
      body?.message || tr('api.text.t132', { p0: res.status }),
      typeof body?.code === 'string' ? body.code : '',
      body,
    )
  }
  return unwrap<T>(body)
}

export const api = {
  get: <T>(path: string, query?: Query, o: Options = {}) => send<T>('GET', path, { ...o, query }, true),
  post: <T>(path: string, body?: unknown, o: Options = {}) => send<T>('POST', path, { ...o, body: body ?? {} }, true),
  put: <T>(path: string, body?: unknown, o: Options = {}) => send<T>('PUT', path, { ...o, body: body ?? {} }, true),
  patch: <T>(path: string, body?: unknown, o: Options = {}) => send<T>('PATCH', path, { ...o, body: body ?? {} }, true),
  del: <T>(path: string, query?: Query, o: Options = {}) => send<T>('DELETE', path, { ...o, query }, true),
  /** POST a multipart form (file upload). */
  upload: <T>(path: string, form: FormData, o: Options = {}) => send<T>('POST', path, { ...o, body: form }, true),
}

export { BASE as API_BASE }
