import { computed, reactive } from 'vue'
import {
  BoxIcon,
  CalendarIcon,
  GearIcon,
  InboxIcon,
  KeyIcon,
  LayoutGridIcon,
  ListIcon,
  MapIcon,
  PageIcon,
  PieChartIcon,
  PluginIcon,
  TableIcon,
  UsersIcon,
} from '@/icons/layout'
import type { NavSection } from '@/components/layout/app-layout/sidebar/data'
import type { NavItem } from '@/components/layout/app-layout/sidebar/types'

/** What GET /plugin-manager/active returns for one running plugin. */
export interface ActivePlugin {
  name: string
  version: string
  title: string
  ui?: { entry: string; css?: string }
  menu: { label: string; path: string; icon: string }[]
}

// Kept apart from plugins.ts so the sidebar can import it without pulling in the loader
// (which imports AdminLayout, which imports the sidebar).
export const pluginState = reactive<{ loaded: boolean; items: ActivePlugin[] }>({ loaded: false, items: [] })

/** Icons a plugin may name in its manifest ("icon": "list"). Anything else gets the plugin icon. */
const icons = {
  box: BoxIcon,
  calendar: CalendarIcon,
  gear: GearIcon,
  inbox: InboxIcon,
  key: KeyIcon,
  grid: LayoutGridIcon,
  list: ListIcon,
  map: MapIcon,
  page: PageIcon,
  chart: PieChartIcon,
  plugin: PluginIcon,
  table: TableIcon,
  users: UsersIcon,
} as const

const iconFor = (key: string) => icons[key as keyof typeof icons] ?? PluginIcon

/** URL of a plugin page in the admin: the manifest path is relative to the plugin. */
export const pluginPath = (name: string, path: string) => `/p/${name}${path === '/' ? '' : path}`

/** The sidebar section with every running plugin. The server already left out what this user may not see. */
export const pluginSections = computed<NavSection[]>(() => {
  const items: NavItem[] = []
  for (const p of pluginState.items) {
    const [first, ...rest] = p.menu
    if (!first) continue
    items.push(
      rest.length === 0
        ? { icon: iconFor(first.icon), name: first.label, path: pluginPath(p.name, first.path) }
        : {
            icon: iconFor(first.icon),
            name: p.title,
            subItems: p.menu.map((m) => ({ name: m.label, path: pluginPath(p.name, m.path) })),
          },
    )
  }
  return items.length ? [{ type: 'plugins', label: 'Plugin', items }] : []
})
