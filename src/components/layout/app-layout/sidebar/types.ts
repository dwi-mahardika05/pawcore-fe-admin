import type { Component } from 'vue'

export type MenuType = string

export interface SubItem {
  name: string
  path: string
  pro?: boolean
  new?: boolean
  target?: string
}

export interface NavItem {
  name: string
  icon: Component
  path?: string
  new?: boolean
  target?: string
  subItems?: SubItem[]
  /** Visible when the user holds ANY of these permissions; omitted = everyone signed in. */
  perm?: string[]
}
