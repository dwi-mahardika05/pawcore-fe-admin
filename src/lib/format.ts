import { tr } from '@/i18n'
export const num = (v: number | string | undefined | null) => Number(v ?? 0)

const nf = new Intl.NumberFormat(document.documentElement.lang || 'id')
export const fmtNumber = (v: number | string | undefined | null) => nf.format(num(v))

export function fmtDate(iso: string | undefined, withTime = false): string {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString(document.documentElement.lang || 'id', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

/** "2026-12-10" -> "10 Des" */
export function fmtDay(day: string): string {
  const d = new Date(`${day}T00:00:00`)
  return d.toLocaleDateString(document.documentElement.lang || 'id', { day: '2-digit', month: 'short' })
}

export function fmtBytes(v: number | string): string {
  let n = num(v)
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`
}

const regionNames = (() => {
  try {
    return new Intl.DisplayNames(['id'], { type: 'region' })
  } catch {
    return null
  }
})()

/** "ID" -> "Indonesia"; "ZZ" -> the "unknown" label */
export function countryName(code: string): string {
  if (!code || code === 'ZZ') return tr('format.text.t139')
  try {
    return regionNames?.of(code) ?? code
  } catch {
    return code
  }
}

/** "ID" -> flag emoji */
export function flag(code: string): string {
  if (!/^[A-Z]{2}$/.test(code) || code === 'ZZ') return '🌐'
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
}

export function toLocalInput(iso: string | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export function fromLocalInput(v: string): string {
  return v ? new Date(v).toISOString() : ''
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
}
