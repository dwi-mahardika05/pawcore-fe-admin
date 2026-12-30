<script setup lang="ts">
import { tr } from '@/i18n'
import { onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import EmptyState from '@/components/cms/EmptyState.vue'
import { api } from '@/lib/api'
import { confirmDialog } from '@/lib/confirm'
import { fmtDate } from '@/lib/format'
import { fail, ok } from '@/lib/toast'

interface Plugin {
  name: string
  version: string
  title: string
  description: string
  enabled: boolean
  running: boolean
  permissions: { code: string; description: string }[]
  installed_at: string
  public_routes: string[] | null
  public_enabled: boolean
}

const items = ref<Plugin[]>([])
const loading = ref(true)
const busy = ref('')
const sha = ref('')
const picker = ref<HTMLInputElement | null>(null)

async function load() {
  try {
    items.value = (await api.get<{ items: Plugin[] }>('/plugin-manager')).items
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

// A plugin's script cannot be unloaded from a running page, so after anything that changes which
// plugins run, the page is reloaded: that is the simplest way to get a clean menu and routes.
function applied(text: string) {
  ok(`${text} Memuat ulang…`)
  setTimeout(() => window.location.reload(), 900)
}

async function upload(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const form = new FormData()
  form.append('file', file)
  if (sha.value.trim()) form.append('sha256', sha.value.trim())
  busy.value = 'install'
  try {
    const p = await api.upload<Plugin>('/plugin-manager/install', form)
    if (p.enabled) return applied(`${p.title} ${p.version} terpasang.`)
    ok(tr('plugins.text.t290', { p0: p.title, p1: p.version }))
    sha.value = ''
    await load()
  } catch (err) {
    fail(err)
  } finally {
    busy.value = ''
    input.value = ''
  }
}

async function toggle(p: Plugin) {
  busy.value = p.name
  try {
    await api.post(`/plugin-manager/${p.name}/${p.enabled ? 'disable' : 'enable'}`)
    applied(p.enabled ? `${p.title} dinonaktifkan.` : `${p.title} diaktifkan.`)
  } catch (e) {
    fail(e)
    busy.value = ''
  }
}

async function togglePublic(p: Plugin) {
  const on = !p.public_enabled
  if (on && !(await confirmDialog({ title: tr('plugins.text.t291', { p0: p.title }), text: tr('plugins.text.t292', { p0: p.public_routes?.join(', ') }), action: tr('plugins.text.t293') }))) return
  busy.value = p.name
  try {
    await api.post(`/plugin-manager/${p.name}/public`, { enabled: on })
    ok(on ? 'Akses publik dibuka.' : 'Akses publik ditutup.')
    await load()
  } catch (e) {
    fail(e)
  } finally {
    busy.value = ''
  }
}

async function remove(p: Plugin) {
  const sure = await confirmDialog({
    title: tr('plugins.text.t294', { p0: p.title }),
    text: tr('plugins.text.t295'),
    action: tr('blocks_editor.text.t1'),
    danger: true,
  })
  if (!sure) return
  busy.value = p.name
  try {
    await api.del(`/plugin-manager/${p.name}`)
    applied(`${p.title} dihapus.`)
  } catch (e) {
    fail(e)
    busy.value = ''
  }
}
</script>

<template>
  <AdminLayout>
    <PageHeader :title="tr('plugins.text.t296')" :subtitle="tr('plugins.text.t297')">
      <input v-model="sha" class="cms-input w-64" :placeholder="tr('plugins.text.t298')" :aria-label="tr('plugins.text.t299')" />
      <input ref="picker" type="file" accept=".zip" class="hidden" @change="upload" />
      <button class="cms-btn cms-btn-primary" :disabled="busy === 'install'" @click="picker?.click()">
        {{ busy === 'install' ? 'Memasang…' : tr('plugins.text.t300') }}
      </button>
    </PageHeader>

    <div class="cms-card p-0! sm:p-0!">
      <ul v-if="items.length" class="divide-y divide-gray-100 dark:divide-gray-800">
        <li v-for="p in items" :key="p.name" class="flex flex-wrap items-center gap-4 px-5 py-4">
          <div class="min-w-0 flex-1">
            <p class="font-medium text-gray-800 dark:text-white/90">
              {{ p.title }}
              <span class="ms-1 text-xs font-normal text-gray-500">{{ p.name }} · v{{ p.version }}</span>
            </p>
            <p v-if="p.description" class="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{{ p.description }}</p>
            <p v-if="p.permissions.length" class="mt-1 text-xs text-gray-500">
              {{ tr('plugins.text.t301') }} {{ p.permissions.map((x) => x.code).join(', ') }}
            </p>
            <p v-if="p.public_routes?.length" class="mt-1 text-xs text-gray-500">
              {{ tr('plugins.text.t302') }}{{ p.public_routes.join(', ') }}): <strong>{{ p.public_enabled ? 'dibuka' : 'tertutup' }}</strong>
            </p>
            <p class="mt-1 text-xs text-gray-400">{{ tr('plugins.text.t303') }} {{ fmtDate(p.installed_at, true) }}</p>
          </div>
          <span v-if="p.enabled && p.running" class="badge badge-green">{{ tr('plugins.text.t304') }}</span>
          <span v-else-if="p.enabled" class="badge badge-red">{{ tr('plugins.text.t305') }}</span>
          <span v-else class="badge badge-gray">{{ tr('status_badge.text.t112') }}</span>
          <div class="flex gap-2">
            <button v-if="p.public_routes?.length" class="cms-btn cms-btn-outline cms-btn-sm" :disabled="busy === p.name" @click="togglePublic(p)">
              {{ p.public_enabled ? tr('plugins.text.t306') : tr('plugins.text.t307') }}
            </button>
            <button class="cms-btn cms-btn-outline cms-btn-sm" :disabled="busy === p.name" @click="toggle(p)">
              {{ p.enabled ? 'Nonaktifkan' : 'Aktifkan' }}
            </button>
            <button class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" :disabled="busy === p.name" @click="remove(p)">{{ tr('blocks_editor.text.t1') }}</button>
          </div>
        </li>
      </ul>
      <p v-else-if="loading" class="p-8 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
      <EmptyState v-else :title="tr('plugins.text.t308')" :hint="tr('plugins.text.t309')" />
    </div>
  </AdminLayout>
</template>
