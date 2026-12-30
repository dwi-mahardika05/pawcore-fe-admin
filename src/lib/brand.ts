import { reactive } from 'vue'
import { api } from './api'

/** Site name and logo of the panel, taken from the public site settings. */
export const brand = reactive({ name: localStorage.getItem('brand-name') || 'PawCore', logo: '', favicon: '' })

export async function loadBrand() {
  try {
    const { items } = await api.get<{ items: { key: string; value: string }[] }>('/public/settings')
    const value = (k: string) => items.find((s) => s.key === k)?.value ?? ''
    // only absolute addresses: a "/path" points at the landing site, not at this panel
    const absolute = (u: string) => (/^https?:\/\//.test(u) ? u : '')
    brand.name = value('site_name') || brand.name
    brand.logo = absolute(value('logo'))
    brand.favicon = absolute(value('favicon'))
    localStorage.setItem('brand-name', brand.name)
    document.title = document.title.replace(/·.*$/, `· ${brand.name}`)
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (icon && brand.favicon) {
      icon.removeAttribute('type')
      icon.href = brand.favicon
    }
  } catch {
    // keep the defaults: branding must never block the panel
  }
}
