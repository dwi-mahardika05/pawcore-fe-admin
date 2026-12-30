// Interface texts. The built-in texts below are the fallback; texts stored in the core
// override them at runtime, so wording changes need no rebuild.
import { createI18n } from 'vue-i18n'
import { api } from '@/lib/api'
import { enText, idText } from './generated'
import { en, id } from './messages'

const saved = localStorage.getItem('locale') || 'id'
export const builtin: Record<string, Record<string, string>> = {
  id: { ...idText, ...id },
  en: { ...enText, ...en },
}

export const i18n = createI18n({
  legacy: false,
  locale: saved,
  fallbackLocale: 'en',
  messages: { id: { ...builtin.id }, en: { ...builtin.en } },
  // Texts are plain strings with {name} placeholders, so characters such as "@" or "|"
  // typed by an administrator are never treated as message syntax.
  messageCompiler: ((message: unknown) => (ctx: { named: (key: string) => unknown }) =>
    String(message).replace(/\{(\w+)\}/g, (all, key) => String(ctx.named(key) ?? all))) as never,
  // keys are flat ("menu.pages"), not nested objects
  messageResolver: (obj, path) => (obj as Record<string, string>)[path] ?? null,
})

export async function loadTexts(code: string) {
  try {
    const texts = await api.get<Record<string, string>>(`/public/i18n/admin/${code}`)
    i18n.global.mergeLocaleMessage(code, texts)
  } catch {
    // keep the built-in texts
  }
}

export async function setLocale(code: string) {
  localStorage.setItem('locale', code)
  // reload so that texts read once (route titles, option lists) use the new language
  location.reload()
}

export function tr(key: string, params: Record<string, unknown> = {}): string {
  return i18n.global.t(key, params)
}

/** Translates a sidebar label, keeping the original when it has no key. */
document.documentElement.lang = saved

export function menuLabel(name: string) {
  const key = `menu.${name.toLowerCase().replace(/\s+/g, '_')}`
  return i18n.global.te(key) || i18n.global.te(key, 'en') ? i18n.global.t(key) : name
}
