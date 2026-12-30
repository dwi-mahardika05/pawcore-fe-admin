<script setup lang="ts">
import { tr } from '@/i18n'
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import StatusBadge from '@/components/cms/StatusBadge.vue'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { fmtDate, fmtNumber } from '@/lib/format'
import type { MessageList, Page, Paged } from '@/lib/types'

const { user, can } = useAuth()
const pages = ref<Paged<Page> | null>(null)
const published = ref<number | null>(null)
const messages = ref<MessageList | null>(null)
const failed = ref(false)

onMounted(async () => {
  const jobs: Promise<unknown>[] = []
  if (can('page:manage')) {
    jobs.push(api.get<Paged<Page>>('/pages', { limit: 5 }).then((r) => (pages.value = r)))
    jobs.push(api.get<Paged<Page>>('/pages', { status: 'published', limit: 1 }).then((r) => (published.value = r.total)))
  }
  if (can('message:manage')) jobs.push(api.get<MessageList>('/messages', { limit: 5, status: 'unread' }).then((r) => (messages.value = r)))
  const results = await Promise.allSettled(jobs)
  failed.value = results.some((r) => r.status === 'rejected')
})

const cards = () => [
  ...(pages.value
    ? [
        { label: tr('pagination.text.t55'), value: fmtNumber(pages.value.total), sub: `${fmtNumber(published.value ?? 0)} terbit` },
      ]
    : []),
  ...(messages.value ? [{ label: tr('dashboard.text.t205'), value: fmtNumber(messages.value.unread), sub: tr('dashboard.text.t206') }] : []),
]
</script>

<template>
  <AdminLayout>
    <PageHeader :title="`Halo, ${user?.name || user?.email || 'admin'}`" :subtitle="tr('dashboard.text.t207')">
      <RouterLink v-if="can('page:manage')" to="/pages/new" class="cms-btn cms-btn-primary">{{ tr('index.text.t146') }}</RouterLink>
    </PageHeader>
    <p v-if="failed" class="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">{{ tr('dashboard.text.t208') }}</p>

    <div v-if="cards().length" class="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="c in cards()" :key="c.label" class="cms-card">
        <p class="text-sm text-gray-500 dark:text-gray-400">{{ c.label }}</p>
        <p class="mt-2 text-title-md font-semibold text-gray-800 dark:text-white/90">{{ c.value }}</p>
        <p class="mt-1 text-xs text-gray-500">{{ c.sub }}</p>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <section v-if="pages" class="cms-card">
        <div class="mb-3 flex items-center justify-between"><h2 class="font-semibold text-gray-800 dark:text-white/90">{{ tr('dashboard.text.t209') }}</h2><RouterLink to="/pages" class="text-sm text-brand-500">{{ tr('dashboard.text.t210') }}</RouterLink></div>
        <p v-if="!pages.items.length" class="py-6 text-center text-sm text-gray-500">{{ tr('dashboard.text.t211') }}</p>
        <ul class="divide-y divide-gray-100 dark:divide-gray-800">
          <li v-for="p in pages.items" :key="p.id" class="flex items-center justify-between gap-3 py-3">
            <RouterLink :to="`/pages/${p.id}`" class="min-w-0 truncate text-sm font-medium text-gray-800 hover:text-brand-500 dark:text-gray-200">{{ p.title }}</RouterLink>
            <div class="flex shrink-0 items-center gap-3"><span class="hidden text-xs text-gray-500 sm:block">{{ fmtDate(p.updated_at) }}</span><StatusBadge :status="p.status" /></div>
          </li>
        </ul>
      </section>
      <section v-if="messages" class="cms-card">
        <div class="mb-3 flex items-center justify-between"><h2 class="font-semibold text-gray-800 dark:text-white/90">{{ tr('dashboard.text.t212') }}{{ messages.unread }})</h2><RouterLink to="/messages" class="text-sm text-brand-500">{{ tr('dashboard.text.t213') }}</RouterLink></div>
        <p v-if="!messages.items.length" class="py-6 text-center text-sm text-gray-500">{{ tr('dashboard.text.t214') }}</p>
        <ul class="divide-y divide-gray-100 dark:divide-gray-800">
          <li v-for="m in messages.items" :key="m.id" class="py-3">
            <p class="truncate text-sm font-medium text-gray-800 dark:text-gray-200">{{ m.subject || '(tanpa subjek)' }}</p>
            <p class="truncate text-xs text-gray-500">{{ m.name }} · {{ fmtDate(m.created_at, true) }}</p>
          </li>
        </ul>
      </section>
    </div>
    <p v-if="!pages && !messages && !failed" class="py-12 text-center text-sm text-gray-500">{{ tr('dashboard.text.t215') }}</p>
  </AdminLayout>
</template>
