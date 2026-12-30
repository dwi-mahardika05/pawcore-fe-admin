import { tr } from '@/i18n'
import { brand } from '@/lib/brand'
import { createRouter, createWebHistory } from 'vue-router'
import { isAuthenticated, loadMe, useAuth } from '@/lib/auth'
import { ensurePlugins, pluginsLoaded } from '@/lib/plugins'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    public?: boolean
    /** Allowed when the user holds ANY of these permissions. */
    perm?: string[]
    /** Allowed even while a password change is pending. */
    allowPasswordChange?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (_to, _from, saved) => saved || { left: 0, top: 0 },
  routes: [
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { title: tr('index.text.t143'), public: true } },
    { path: '/change-password', name: 'change-password', component: () => import('@/views/ChangePasswordView.vue'), meta: { title: tr('index.text.t144'), allowPasswordChange: true } },
    { path: '/', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { title: tr('index.text.t145') } },
    { path: '/articles', name: 'articles', component: () => import('@/views/PageListView.vue'), meta: { title: tr('article.text.title'), perm: ['page:manage'] } },
    { path: '/articles/new', name: 'article-new', component: () => import('@/views/PageEditView.vue'), meta: { title: tr('article.text.new'), perm: ['page:manage'] } },
    { path: '/articles/:id', name: 'article-edit', component: () => import('@/views/PageEditView.vue'), meta: { title: tr('article.text.edit'), perm: ['page:manage'] } },
    { path: '/pages', name: 'pages', component: () => import('@/views/PageListView.vue'), meta: { title: tr('pagination.text.t55'), perm: ['page:manage'] } },
    { path: '/pages/new', name: 'page-new', component: () => import('@/views/PageEditView.vue'), meta: { title: tr('index.text.t146'), perm: ['page:manage'] } },
    { path: '/pages/:id', name: 'page-edit', component: () => import('@/views/PageEditView.vue'), meta: { title: tr('index.text.t147'), perm: ['page:manage'] } },
    { path: '/menus', name: 'menus', component: () => import('@/views/MenusView.vue'), meta: { title: tr('index.text.t148'), perm: ['setting:manage'] } },
    { path: '/locale', name: 'locale', component: () => import('@/views/locale/LocaleView.vue'), meta: { title: 'Bahasa', perm: ['setting:manage'] } },
    { path: '/messages', name: 'messages', component: () => import('@/views/MessagesView.vue'), meta: { title: tr('index.text.t149'), perm: ['message:manage'] } },
    { path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue'), meta: { title: tr('index.text.t150'), perm: ['setting:manage'] } },
    { path: '/settings/appearance', name: 'appearance', component: () => import('@/views/AppearanceView.vue'), meta: { title: 'Tampilan landing', perm: ['setting:manage'] } },
    { path: '/files', name: 'files', component: () => import('@/views/FilesView.vue'), meta: { title: 'File manager', perm: ['file:manage'] } },
    { path: '/users', name: 'users', component: () => import('@/views/UsersView.vue'), meta: { title: tr('index.text.t151'), perm: ['user:list'] } },
    { path: '/roles', name: 'roles', component: () => import('@/views/RolesView.vue'), meta: { title: tr('index.text.t152'), perm: ['role:read'] } },
    { path: '/plugins', name: 'plugins', component: () => import('@/views/PluginsView.vue'), meta: { title: 'Plugin', perm: ['plugin:manage'] } },
    { path: '/profile', name: 'profile', component: () => import('@/views/ProfileView.vue'), meta: { title: tr('user_dropdown.text.t129') } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue'), meta: { title: tr('index.text.t153'), public: true } },
  ],
})

router.beforeEach(async (to) => {
  // Opening /p/<plugin>/... directly (reload, bookmark): the plugin's routes do not exist yet, so
  // the URL landed on not-found. Load the plugins, then resolve the same URL again.
  if (to.name === 'not-found' && isAuthenticated.value && !pluginsLoaded()) {
    await ensurePlugins(router)
    return { path: to.fullPath, replace: true }
  }
  if (to.meta.public) {
    if (to.name === 'login' && isAuthenticated.value) return { path: '/' }
    return true
  }
  if (!isAuthenticated.value) return { name: 'login', query: to.fullPath === '/' ? {} : { next: to.fullPath } }

  let me
  try {
    me = await loadMe()
  } catch {
    return { name: 'login' }
  }
  if (!me) return { name: 'login' }
  if (me.must_change_password && !to.meta.allowPasswordChange) return { name: 'change-password' }
  await ensurePlugins(router) // no-op after the first time
  const { canAny } = useAuth()
  if (to.meta.perm && !canAny(...to.meta.perm)) return { path: '/' }
  return true
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? 'Admin'} · ${brand.name}`
})

window.addEventListener('gocms:signed-out', () => {
  if (router.currentRoute.value.name !== 'login') void router.replace({ name: 'login' })
})

export default router
