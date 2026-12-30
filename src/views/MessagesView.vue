<script setup lang="ts">
import { tr } from '@/i18n'
import { onMounted, reactive, ref, watch } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import Pagination from '@/components/cms/Pagination.vue'
import EmptyState from '@/components/cms/EmptyState.vue'
import { api } from '@/lib/api'
import { confirmDialog } from '@/lib/confirm'
import { fmtDate } from '@/lib/format'
import { fail, ok } from '@/lib/toast'
import type { Message, MessageList } from '@/lib/types'

const empty = (): MessageList => ({ items: [], total: 0, unread: 0, page: 1, limit: 20, total_pages: 0, has_next: false, has_prev: false })

const data = ref<MessageList>(empty())
const f = reactive({ status: '', page: 1 })
const open = ref('')
const loading = ref(true)

async function load() {
  try {
    data.value = await api.get<MessageList>('/messages', { ...f, limit: 20 })
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)
watch(() => f.status, () => ((f.page = 1), load()))

async function toggle(m: Message) {
  open.value = open.value === m.id ? '' : m.id
  if (open.value === m.id && !m.is_read) await mark(m, true)
}

async function mark(m: Message, read: boolean) {
  try {
    const was = m.is_read
    const r = await api.patch<Message>(`/messages/${m.id}`, { read })
    Object.assign(m, r)
    if (was !== r.is_read) data.value.unread = Math.max(0, data.value.unread + (r.is_read ? -1 : 1))
  } catch (e) {
    fail(e)
  }
}

async function remove(m: Message) {
  if (!(await confirmDialog({ title: tr('messages.text.t250'), text: tr('messages.text.t251', { p0: m.name }), action: tr('blocks_editor.text.t1'), danger: true }))) return
  try {
    await api.del(`/messages/${m.id}`)
    ok(tr('messages.text.t252'))
    // The page may now be empty: go back one page instead of showing "no messages".
    if (data.value.items.length === 1 && f.page > 1) f.page -= 1
    await load()
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <AdminLayout>
    <PageHeader :title="tr('index.text.t149')" :subtitle="tr('messages.text.t253', { p0: data.unread })">
      <select v-model="f.status" class="cms-input w-44" :aria-label="tr('messages.text.t254')"><option value="">{{ tr('messages.text.t255') }}</option><option value="unread">{{ tr('messages.text.t256') }}</option><option value="read">{{ tr('messages.text.t257') }}</option></select>
    </PageHeader>
    <div class="cms-card p-0! sm:p-0!">
      <ul v-if="data.items.length" class="divide-y divide-gray-100 dark:divide-gray-800">
        <li v-for="m in data.items" :key="m.id">
          <button class="flex w-full items-center gap-3 px-5 py-4 text-start hover:bg-gray-50 dark:hover:bg-white/3" :aria-expanded="open === m.id" @click="toggle(m)">
            <span :class="['size-2.5 shrink-0 rounded-full', m.is_read ? 'bg-transparent' : 'bg-brand-500']" :title="m.is_read ? tr('messages.text.t257') : tr('messages.text.t256')" />
            <span class="min-w-0 flex-1">
              <span :class="['block truncate text-sm', m.is_read ? 'text-gray-700 dark:text-gray-300' : 'font-semibold text-gray-900 dark:text-white']">{{ m.subject || '(tanpa subjek)' }}</span>
              <span class="block truncate text-xs text-gray-500">{{ m.name }} · {{ m.email }}</span>
            </span>
            <span class="shrink-0 text-xs text-gray-500">{{ fmtDate(m.created_at, true) }}</span>
          </button>
          <div v-if="open === m.id" class="border-t border-gray-100 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-white/2">
            <p class="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200">{{ m.message }}</p>
            <p class="mt-3 text-xs text-gray-500">{{ tr('messages.text.t258') }} {{ m.name }} &lt;{{ m.email }}{{ tr('messages.text.t259') }} {{ m.ip || '-' }}</p>
            <div class="mt-3 flex gap-2">
              <a :href="`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + m.subject)}`" class="cms-btn cms-btn-primary cms-btn-sm">{{ tr('messages.text.t260') }}</a>
              <button class="cms-btn cms-btn-outline cms-btn-sm" @click="mark(m, !m.is_read)">{{ m.is_read ? tr('messages.text.t261') : tr('messages.text.t262') }}</button>
              <button class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" @click="remove(m)">{{ tr('blocks_editor.text.t1') }}</button>
            </div>
          </div>
        </li>
      </ul>
      <p v-else-if="loading" class="p-8 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
      <EmptyState v-else :title="tr('messages.text.t263')" :hint="tr('messages.text.t264')" />
      <Pagination :page="data.page" :limit="data.limit" :total="data.total" @change="(p) => ((f.page = p), load())" />
    </div>
  </AdminLayout>
</template>
