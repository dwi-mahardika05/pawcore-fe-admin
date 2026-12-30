import { tr } from '@/i18n'
import * as Vue from 'vue'
import * as VueRouter from 'vue-router'
import { defineAsyncComponent, h, type Component } from 'vue'
import type { Router } from 'vue-router'
import EmptyState from '@/components/cms/EmptyState.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import ImagePicker from '@/components/cms/ImagePicker.vue'
import ImageField from '@/components/cms/ImageField.vue'
import Pagination from '@/components/cms/Pagination.vue'
import { api, API_BASE } from './api'
import { useAuth } from './auth'
import { confirmDialog } from './confirm'
import { pluginPath, pluginState, type ActivePlugin } from './pluginState'
import { fail, ok } from './toast'

// A plugin's frontend is ONE script (an IIFE built by Vite) plus one CSS file, served by the core.
// The script registers itself in window.__pawcorePlugins[<name>]; this file then calls install()
// with a context. Vue and vue-router are NOT bundled into plugins: they use the host's copies
// from window.Vue / window.VueRouter, otherwise reactivity, provide/inject and useRoute break.

type Query = Parameters<typeof api.get>[1]

export interface PluginContext {
  name: string
  title: string
  /** The plugin's own API: ctx.api.get('/notes') calls GET /api/v1/plugins/<name>/notes. */
  api: {
    get<T>(path: string, query?: Query): Promise<T>
    post<T>(path: string, body?: unknown): Promise<T>
    put<T>(path: string, body?: unknown): Promise<T>
    patch<T>(path: string, body?: unknown): Promise<T>
    del<T>(path: string, query?: Query): Promise<T>
    upload<T>(path: string, form: FormData): Promise<T>
  }
  /** Does the signed-in user hold the permission? */
  can(permission: string): boolean
  toast: { ok(text: string): void; fail(e: unknown): void }
  confirm: typeof confirmDialog
  /** File manager (the signed-in user needs the file permission; the core checks it). */
  files: { buckets(): Promise<{ name: string }[]>; upload(bucket: string, prefix: string, file: File): Promise<{ key: string }> }
  /** Admin components a plugin page may reuse. */
  components: { PageHeader: Component; EmptyState: Component; Pagination: Component; BlocksEditor: Component; ImageField: Component; ImagePicker: Component }
  /** Registers a page at /p/<name><path>. It is wrapped in the admin layout (sidebar, header). */
  addPage(page: { path: string; component: Component; title?: string; perm?: string[] }): void
}

export interface PluginModule {
  install(ctx: PluginContext): void | Promise<void>
}

declare global {
  interface Window {
    Vue: typeof Vue
    VueRouter: typeof VueRouter
    __pawcorePlugins?: Record<string, PluginModule>
  }
}

// Loaded on demand so the admin's first chunk does not grow for people who use no plugin.
const AdminLayout = defineAsyncComponent(() => import('@/components/layout/AdminLayout.vue'))
const BlocksEditor = defineAsyncComponent(() => import('@/components/cms/BlocksEditor.vue'))

const cleanups: Array<() => void> = []
let loading: Promise<void> | null = null

export const pluginsLoaded = () => pluginState.loaded

const absolute = (u: string) => (API_BASE ? API_BASE + u : u)

function loadCss(id: string, href: string) {
  if (document.getElementById(id)) return
  const style = document.createElement('style')
  style.id = id
  style.dataset.pluginCss = ''
  // the layer order is declared in assets/main.css
  style.textContent = `@import url(${JSON.stringify(absolute(href))}) layer(plugin);`
  document.head.appendChild(style)
}

function loadScript(id: string, src: string): Promise<void> {
  if (document.getElementById(id)) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    Object.assign(s, { id, src: absolute(src), async: true })
    s.onload = () => resolve()
    s.onerror = () => reject(new Error(tr('plugins.text.t141', { p0: src })))
    document.head.appendChild(s)
  })
}

function makeContext(router: Router, p: ActivePlugin): PluginContext {
  const base = `/plugins/${p.name}`
  const { can } = useAuth()
  return {
    name: p.name,
    title: p.title,
    api: {
      get: (path, query) => api.get(base + path, query),
      post: (path, body) => api.post(base + path, body),
      put: (path, body) => api.put(base + path, body),
      patch: (path, body) => api.patch(base + path, body),
      del: (path, query) => api.del(base + path, query),
      upload: (path, form) => api.upload(base + path, form),
    },
    can,
    files: {
      buckets: () => api.get<{ name: string }[]>('/files/buckets'),
      upload: (bucket, prefix, file) => {
        const form = new FormData()
        form.append('bucket', bucket)
        form.append('prefix', prefix)
        form.append('file', file)
        return api.upload<{ key: string }>('/files/upload', form)
      },
    },
    toast: { ok, fail },
    confirm: confirmDialog,
    components: { PageHeader, EmptyState, Pagination, BlocksEditor, ImageField, ImagePicker },
    addPage(page) {
      const wrapped: Component = {
        name: `Plugin_${p.name}`,
        setup: () => () => h(AdminLayout, null, { default: () => h(page.component) }),
      }
      const remove = router.addRoute({
        path: pluginPath(p.name, page.path),
        name: `plugin:${p.name}:${page.path}`,
        component: wrapped,
        meta: { title: page.title ?? p.title, perm: page.perm },
      })
      cleanups.push(remove)
    },
  }
}

async function loadOne(router: Router, p: ActivePlugin) {
  if (!p.ui) return
  if (p.ui.css) loadCss(`plugin-css-${p.name}-${p.version}`, p.ui.css)
  await loadScript(`plugin-js-${p.name}-${p.version}`, p.ui.entry)
  const mod = window.__pawcorePlugins?.[p.name]
  if (!mod) throw new Error(tr('plugins.text.t142', { p0: p.name }))
  await mod.install(makeContext(router, p))
}

/**
 * Loads every running plugin the user may use: fetches the list, injects script and style, runs
 * install(). Safe to call on every navigation; it does the work once per sign-in. A plugin that
 * fails to load is skipped (and logged), it never takes the admin down with it.
 */
export function ensurePlugins(router: Router): Promise<void> {
  if (pluginState.loaded) return Promise.resolve()
  loading ??= (async () => {
    try {
      // Plugins were built against these globals.
      window.Vue = Vue
      window.VueRouter = VueRouter
      const { items } = await api.get<{ items: ActivePlugin[] }>('/plugin-manager/active')
      const loaded: ActivePlugin[] = []
      await Promise.all(
        items.map(async (p) => {
          try {
            await loadOne(router, p)
            loaded.push(p)
          } catch (e) {
            console.error(`[plugin ${p.name}]`, e)
          }
        }),
      )
      pluginState.items = loaded.sort((a, b) => a.name.localeCompare(b.name))
    } catch (e) {
      console.error('[plugins]', e)
    } finally {
      // Also after a failure: the router redirects to a not-found page once, and must not loop.
      pluginState.loaded = true
      loading = null
    }
  })()
  return loading
}

/** Removes the plugin routes and menu (on sign-out). Their scripts stay loaded; install() runs again at the next sign-in. */
export function unloadPlugins() {
  cleanups.splice(0).forEach((remove) => remove())
  document.querySelectorAll('style[data-plugin-css]').forEach((el) => el.remove())
  pluginState.items = []
  pluginState.loaded = false
}

window.addEventListener('gocms:signed-out', unloadPlugins)
