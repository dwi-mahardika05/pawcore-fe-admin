// The user's own menu arrangement (which group, which order). Kept in this browser only.
import { reactive, watch } from 'vue'
import type { NavSection } from './data'
import type { NavItem } from './types'

export interface Placement {
  section: string
  order: number
}

const KEY = 'menu-arrangement'
function read(): Record<string, Placement> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

export const arrangement = reactive<{ items: Record<string, Placement> }>({ items: read() })
watch(arrangement, () => localStorage.setItem(KEY, JSON.stringify(arrangement.items)))

export const itemId = (n: NavItem) => n.path ?? n.name

export function arrange(sections: NavSection[]): NavSection[] {
  const known = new Set(sections.map((s) => s.type))
  const placed = sections.flatMap((s) =>
    s.items.map((item, i) => {
      const p = arrangement.items[itemId(item)]
      return { item, section: p && known.has(p.section) ? p.section : s.type, order: p?.order ?? i }
    }),
  )
  return sections.map((s) => ({ ...s, items: placed.filter((p) => p.section === s.type).sort((a, b) => a.order - b.order).map((p) => p.item) }))
}
