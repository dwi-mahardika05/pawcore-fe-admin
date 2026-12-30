<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, onMounted, ref, watch } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import PondUpload from '@/components/cms/PondUpload.vue'
import FileBrowser from '@/components/cms/FileBrowser.vue'
import { isImage, toEntries, type Entry, type Listing } from '@/lib/files'
import { preview } from '@/lib/viewer'
import { api } from '@/lib/api'
import { confirmDialog } from '@/lib/confirm'
import { fail, ok } from '@/lib/toast'

const buckets = ref<string[]>([])
const bucket = ref('')
const prefix = ref('')
const search = ref('')
const page = ref(1)
const hasNext = ref(false)
const entries = ref<Entry[]>([])
const view = ref(localStorage.getItem('files-view') === 'list' ? 'list' : 'grid')
watch(view, (v) => localStorage.setItem('files-view', v))
const loading = ref(false)
const newFolder = ref('')

const base = computed(() => `/files/buckets/${encodeURIComponent(bucket.value)}`)
const crumbs = computed(() => prefix.value.split('/').filter(Boolean))

async function loadBuckets() {
  const data = await api.get<{ name: string }[]>('/files/buckets')
  buckets.value = (data ?? []).map((b) => b.name)
  bucket.value ||= buckets.value[0] ?? ''
}

let seq = 0
async function load() {
  if (!bucket.value) return
  const mine = ++seq
  loading.value = true
  try {
    const data = await api.get<Listing>(`${base.value}/files`, { prefix: prefix.value, q: search.value, page: page.value, page_size: 50 })
    if (mine !== seq) return
    hasNext.value = page.value < data.total_pages
    entries.value = toEntries(data, prefix.value)
  } catch (e) {
    if (mine === seq) {
      entries.value = []
      fail(e)
    }
  } finally {
    if (mine === seq) loading.value = false
  }
}

function open(p: string) {
  prefix.value = p
  page.value = 1
  search.value = ''
}

watch(bucket, () => open(''))
watch([bucket, prefix, page], load)
onMounted(async () => {
  try {
    await loadBuckets()
  } catch (e) {
    fail(e)
  }
})

async function upload(file: File) {
  const form = new FormData()
  form.append('bucket', bucket.value)
  form.append('prefix', prefix.value)
  form.append('file', file)
  await api.upload('/files/upload', form)
}

async function createFolder() {
  const name = newFolder.value.trim().replace(/^\/+|\/+$/g, '')
  if (!name) return
  try {
    await api.post('/files/folders', { bucket: bucket.value, prefix: `${prefix.value}${name}` })
    newFolder.value = ''
    ok(tr('files.text.t216'))
    open(`${prefix.value}${name}/`)
  } catch (e) {
    fail(e)
  }
}

// A public image opens in the viewer together with its neighbours; a private one needs a signed link.
async function choose(f: Entry) {
  if (!isImage(f.name)) return download(f.key)
  try {
    if (f.publicUrl) {
      const all = entries.value.filter((e) => e.publicUrl && isImage(e.name))
      preview(all.map((e) => ({ url: e.publicUrl, name: e.name })), all.indexOf(f))
    } else {
      const d = await api.get<{ url: string }>(`${base.value}/download-url`, { key: f.key })
      preview([{ url: d.url, name: f.name }])
    }
  } catch (e) {
    fail(e)
  }
}

async function download(key: string) {
  const tab = window.open('', '_blank') // opened now, or the popup blocker stops it
  try {
    const d = await api.get<{ url: string }>(`${base.value}/download-url`, { key })
    if (tab) tab.location.href = d.url
  } catch (e) {
    tab?.close()
    fail(e)
  }
}

async function copy(url: string) {
  try {
    await navigator.clipboard.writeText(url)
    ok('URL publik disalin')
  } catch (e) {
    fail(e)
  }
}

async function remove(key: string) {
  if (!(await confirmDialog({ title: tr('files.text.t217'), text: tr('files.text.t218', { p0: key }), action: tr('blocks_editor.text.t1'), danger: true }))) return
  try {
    await api.del(`${base.value}/object`, { key })
    await load()
  } catch (e) {
    fail(e)
  }
}

</script>

<template>
  <AdminLayout>
    <PageHeader :title="tr('files.text.t219')" :subtitle="tr('files.text.t220')" />

    <p v-if="!buckets.length" class="mb-4 text-sm text-gray-500">{{ tr('files.text.t221') }}</p>
    <div class="mb-4 flex flex-wrap gap-2">
      <select v-model="bucket" class="cms-input w-56" :aria-label="tr('files.text.t222')"><option v-for="b in buckets" :key="b" :value="b">{{ b }}</option></select>
      <input v-model="search" class="cms-input w-48" :placeholder="tr('files.text.t223')" :aria-label="tr('image_picker.text.t48')" @keydown.enter="page === 1 ? load() : (page = 1)" />
      <input v-model="newFolder" class="cms-input w-48" :placeholder="tr('files.text.t224')" :aria-label="tr('files.text.t225')" @keydown.enter="createFolder" />
      <button class="cms-btn cms-btn-outline" :disabled="!bucket || !newFolder.trim()" @click="createFolder">{{ tr('files.text.t226') }}</button>
      <div class="ms-auto flex gap-1" role="group" :aria-label="tr('files.text.t227')">
        <button v-for="v in ['grid', 'list']" :key="v" type="button" :class="['cms-btn cms-btn-sm', view === v ? 'cms-btn-primary' : 'cms-btn-outline']" :aria-pressed="view === v" @click="view = v">{{ v === 'grid' ? 'Grid' : 'List' }}</button>
      </div>
    </div>

    <!-- keyed: a queued file must not end up in another folder -->
    <PondUpload v-if="bucket" :key="`${bucket}/${prefix}`" class="mb-4" multiple max-size="50MB" :upload="upload" @done="load" />

    <div class="cms-card">
      <nav class="mb-3 flex flex-wrap gap-1 text-sm" :aria-label="tr('files.text.t228')">
        <button class="text-brand-600" @click="open('')">{{ bucket || 'bucket' }}</button>
        <template v-for="(c, i) in crumbs" :key="i"><span class="text-gray-400">/</span><button class="text-brand-600" @click="open(crumbs.slice(0, i + 1).join('/') + '/')">{{ c }}</button></template>
      </nav>
      <p v-if="loading" class="py-8 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
      <p v-else-if="!entries.length" class="py-8 text-center text-sm text-gray-500">{{ tr('files.text.t229') }}</p>
      <FileBrowser v-else :entries="entries" :view="view as 'grid' | 'list'" @open="open" @choose="choose">
        <template #actions="{ entry }">
          <button v-if="entry.publicUrl" class="cms-btn cms-btn-ghost cms-btn-sm" @click="copy(entry.publicUrl)">{{ tr('files.text.t230') }}</button>
          <button class="cms-btn cms-btn-ghost cms-btn-sm" @click="download(entry.key)">{{ tr('files.text.t231') }}</button>
          <button class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" @click="remove(entry.key)">{{ tr('blocks_editor.text.t1') }}</button>
        </template>
      </FileBrowser>
      <div v-if="page > 1 || hasNext" class="mt-3 flex justify-end gap-2">
        <button class="cms-btn cms-btn-outline cms-btn-sm" :disabled="page === 1" @click="page--">{{ tr('image_picker.text.t51') }}</button>
        <button class="cms-btn cms-btn-outline cms-btn-sm" :disabled="!hasNext" @click="page++">{{ tr('image_picker.text.t52') }}</button>
      </div>
    </div>
  </AdminLayout>
</template>
