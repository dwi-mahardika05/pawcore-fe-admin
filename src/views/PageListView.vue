<script setup lang="ts">
import { tr } from '@/i18n'
import { onMounted, reactive, ref, watch, computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import StatusBadge from '@/components/cms/StatusBadge.vue'
import EmptyState from '@/components/cms/EmptyState.vue'
import Pagination from '@/components/cms/Pagination.vue'
import { api } from '@/lib/api'
import { confirmDialog } from '@/lib/confirm'
import { fmtDate } from '@/lib/format'
import { fail, ok } from '@/lib/toast'
import type { Page, Paged } from '@/lib/types'

const LIMIT = 20
const route = useRoute()
const kind = computed(() => (route.path.startsWith('/articles') ? 'article' : 'page'))
const base = computed(() => (kind.value === 'article' ? '/articles' : '/pages'))
const data = ref<Paged<Page>>({ items: [], page: 1, limit: LIMIT, total: 0, total_pages: 0, has_next: false, has_prev: false })
const f = reactive({ status: '', page: 1 })
const loading = ref(true)

async function load() {
  try {
    data.value = await api.get<Paged<Page>>('/pages', { kind: kind.value, status: f.status, page: f.page, limit: LIMIT })
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)
watch(kind, () => ((f.page = 1), load()))
watch(() => f.status, () => ((f.page = 1), load()))

async function remove(p: Page) {
  if (!(await confirmDialog({ title: tr('page_list.text.t281', { p0: p.title }), action: tr('blocks_editor.text.t1'), danger: true }))) return
  try {
    await api.del(`/pages/${p.id}`)
    ok(tr('page_list.text.t282'))
    if (data.value.items.length === 1 && f.page > 1) f.page -= 1
    await load()
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <AdminLayout>
    <PageHeader :title="kind === 'article' ? tr('article.text.title') : tr('pagination.text.t55')" :subtitle="tr('page_list.text.t283')">
      <select v-model="f.status" class="cms-input w-40" :aria-label="tr('page_list.text.t284')"><option value="">{{ tr('page_list.text.t285') }}</option><option value="published">{{ tr('status_badge.text.t109') }}</option><option value="draft">{{ tr('status_badge.text.t110') }}</option></select>
      <RouterLink :to="`${base}/new`" class="cms-btn cms-btn-primary">{{ kind === 'article' ? tr('article.text.new') : tr('index.text.t146') }}</RouterLink>
    </PageHeader>
    <div class="cms-card p-0! sm:p-0!">
      <div v-if="data.items.length" class="overflow-x-auto">
      <table class="w-full">
        <thead class="border-b border-gray-200 dark:border-gray-800"><tr><th class="cms-th">{{ tr('blocks_editor.text.t3') }}</th><th class="cms-th hidden md:table-cell">{{ tr('menus.text.t242') }}</th><th class="cms-th">{{ tr('page_edit.text.t280') }}</th><th class="cms-th hidden md:table-cell">{{ tr('page_list.text.t286') }}</th><th class="cms-th" /></tr></thead>
        <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
          <tr v-for="p in data.items" :key="p.id">
            <td class="cms-td"><RouterLink :to="`${base}/${p.id}`" class="font-medium text-gray-800 hover:text-brand-500 dark:text-gray-200">{{ p.title }}</RouterLink><p class="mt-0.5 text-xs text-gray-500 md:hidden">{{ fmtDate(p.updated_at, true) }}</p></td>
            <td class="cms-td hidden text-gray-500 md:table-cell">/{{ p.slug }}</td>
            <td class="cms-td"><StatusBadge :status="p.status" /></td>
            <td class="cms-td hidden whitespace-nowrap md:table-cell">{{ fmtDate(p.updated_at, true) }}</td>
            <td class="cms-td whitespace-nowrap text-end">
              <RouterLink :to="`${base}/${p.id}`" class="cms-btn cms-btn-ghost cms-btn-sm">{{ tr('page_list.text.t287') }}</RouterLink>
              <button class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" @click="remove(p)">{{ tr('blocks_editor.text.t1') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
      </div>
      <p v-else-if="loading" class="p-8 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
      <EmptyState v-else :title="f.status ? tr('page_list.text.t288') : tr('page_list.text.t289')" />
      <Pagination :page="data.page" :limit="data.limit" :total="data.total" @change="(p) => ((f.page = p), load())" />
    </div>
  </AdminLayout>
</template>
