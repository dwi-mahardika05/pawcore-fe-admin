// Shapes of go-pawcore's JSON (see swagger.yaml). Success responses are the object itself;
// only /auth/login, /auth/refresh, /auth/register and /me/password wrap it as {code, message, data}
// (lib/api.ts unwraps those).

/** Every paged list: GET ...?page=1&limit=20 */
export interface Paged<T> {
  items: T[]
  page: number
  limit: number
  total: number
  total_pages: number
  has_next: boolean
  has_prev: boolean
}

export interface TokenPair {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  must_change_password: boolean
}

export interface User {
  id: string
  name: string
  email: string
  status: string
  roles: string[]
  email_verified: boolean
  must_change_password?: boolean
  created_at: string
  last_login_at?: string
}

/** GET /me as the backend sends it. */
export interface MeResponse {
  user_id: string
  email: string
  roles: string[]
  permissions: string[]
  must_change_password: boolean
}

/** What the panel keeps: /me plus the caller's own user record (name, last login). */
export interface Me {
  user: User
  permissions: string[]
  must_change_password: boolean
}

export interface Role {
  id: string
  name: string
  description: string
  permissions: string[]
  is_system: boolean
}

export interface Permission {
  code: string
  resource: string
  action: string
  description: string
}

export interface Seo {
  title: string
  description: string
  keywords: string
  canonical_url: string
  og_image: string
  noindex: boolean
}

export type PageStatus = 'draft' | 'published'

/** A page as the editor gets it. In lists, content_json and content_html are left out. */
export interface Page {
  id: string
  title: string
  slug: string
  /** The Tiptap document as an object (not a string). */
  content_json?: Record<string, unknown>
  content_html?: string
  blocks?: import('./blocks').Block[]
  status: PageStatus
  seo: Seo
  created_at: string
  updated_at: string
}

export interface Setting {
  key: string
  value: string
  group: string
  label: string
  input_type: 'text' | 'textarea' | 'image' | 'url' | 'email' | 'layout' | 'background' | 'blocks' | 'font' | 'toggle' | 'phone' | 'location' | 'chrome' | 'theme'
  is_public: boolean
}

export interface MenuItem {
  id?: string
  label: string
  url: string
  open_new_tab: boolean
  is_active: boolean
  children: MenuItem[]
}

export interface Menu {
  location: 'header' | 'footer'
  items: MenuItem[]
}

export interface Message {
  id: string
  name: string
  email: string
  subject: string
  message: string
  ip: string
  is_read: boolean
  created_at: string
}

/** A page of messages plus the overall number of unread ones. */
export interface MessageList extends Paged<Message> {
  unread: number
}
