import {
  GearIcon,
  FolderIcon,
  InboxIcon,
  KeyIcon,
  LayoutGridIcon,
  ListIcon,
  PageIcon,
  PluginIcon,
  UsersIcon,
} from '@/icons/layout'
import type { NavItem } from './types'

export interface NavSection {
  type: string
  label: string
  items: NavItem[]
}

// `perm` = visible when the user holds any of these permissions (the server enforces them too).
export const sections: NavSection[] = [
  {
    type: 'main',
    label: 'Utama',
    items: [
      { icon: LayoutGridIcon, name: 'Dasbor', path: '/' },
    ],
  },
  {
    type: 'content',
    label: 'Konten',
    items: [
      { icon: PageIcon, name: 'Halaman', path: '/pages', perm: ['page:manage'] },
      { icon: PageIcon, name: 'Artikel', path: '/articles', perm: ['page:manage'] },
      { icon: FolderIcon, name: 'File manager', path: '/files', perm: ['file:manage'] },
      { icon: ListIcon, name: 'Menu navigasi', path: '/menus', perm: ['setting:manage'] },
      { icon: ListIcon, name: 'Bahasa', path: '/locale', perm: ['setting:manage'] },
      { icon: InboxIcon, name: 'Pesan masuk', path: '/messages', perm: ['message:manage'] },
    ],
  },
  {
    type: 'system',
    label: 'Sistem',
    items: [
      {
        icon: GearIcon,
        name: 'Pengaturan',
        perm: ['setting:manage'],
        subItems: [
          { name: 'Situs', path: '/settings' },
          { name: 'Tampilan landing', path: '/settings/appearance' },
        ],
      },
      { icon: UsersIcon, name: 'Pengguna', path: '/users', perm: ['user:list'] },
      { icon: KeyIcon, name: 'Peran', path: '/roles', perm: ['role:read'] },
      { icon: PluginIcon, name: 'Plugin', path: '/plugins', perm: ['plugin:manage'] },
    ],
  },
]
