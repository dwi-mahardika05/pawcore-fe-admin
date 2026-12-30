<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import FileBrowser from './FileBrowser.vue'
import PondUpload from './PondUpload.vue'
import { api } from '@/lib/api'
import { isImage, toEntries, type Entry, type Listing } from '@/lib/files'
import { uploadImage } from '@/lib/media'
import { fail } from '@/lib/toast'

const emit = defineEmits<{ picked: [url: string] }>()
const shown = ref(false)
const folder = ref('') // inside public/
const search = ref('')
const page = ref(1)
const pages = ref(1)
const entries = ref<Entry[]>([])
const loading = ref(false)
const crumbs = computed(() => folder.value.split('/').filter(Boolean))

let seq = 0
async function load() {
  const mine = ++seq
  loading.value = true
  try {
    const data = await api.get<Listing>('/media', { folder: folder.value, q: search.value, page: page.value })
    if (mine !== seq) return
    pages.value = data.total_pages
    const list = toEntries(data, `public/${folder.value}`).filter((e) => e.folder || isImage(e.name))
    // folders first, then the newest pictures
    entries.value = list.sort((a, b) => Number(b.folder) - Number(a.folder) || b.modified.localeCompare(a.modified))
  } catch (e) {
    if (mine === seq) {
      entries.value = []
      fail(e)
    }
  } finally {
    if (mine === seq) loading.value = false
  }
}

function go(to: string) {
  folder.value = to
  search.value = ''
  page.value = 1
  void load()
}

function choose(url: string) {
  emit('picked', url)
  shown.value = false
}

async function upload(file: File) {
  choose(await uploadImage(file))
}

// Escape closes only the picker, not a modal underneath it.
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  e.stopImmediatePropagation()
  shown.value = false
}
const unlisten = () => window.removeEventListener('keydown', onKey, true)
watch(shown, (v) => {
  if (!v) return unlisten()
  window.addEventListener('keydown', onKey, true)
  go('landing/')
})
onBeforeUnmount(unlisten)
</script>

<template>
  <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" @click="shown = true">{{ tr('image_picker.text.t45') }}</button>
  <Teleport to="body">
    <div v-if="shown" class="fixed inset-0 flex items-center justify-center bg-black/50 p-4" style="z-index: 100000" @mousedown.self="shown = false">
      <div role="dialog" aria-modal="true" :aria-label="tr('image_picker.text.t45')" class="flex max-h-[90vh] w-full max-w-4xl flex-col gap-4 rounded-2xl bg-white p-5 dark:bg-gray-900">
        <div class="flex items-center justify-between">
          <h2 class="font-semibold text-gray-800 dark:text-white/90">{{ tr('image_picker.text.t45') }}</h2>
          <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm" :aria-label="tr('image_picker.text.t46')" @click="shown = false">✕</button>
        </div>
        <PondUpload :upload="upload" accept="image/jpeg,image/png,image/gif,image/webp,image/x-icon" max-size="10MB" />
        <div class="flex min-h-0 flex-col gap-3">
          <div class="flex flex-wrap items-center gap-2 text-sm">
            <button type="button" class="text-brand-600" @click="go('')">public</button>
            <template v-for="(c, i) in crumbs" :key="i"><span class="text-gray-400">/</span><button type="button" class="text-brand-600" @click="go(crumbs.slice(0, i + 1).join('/') + '/')">{{ c }}</button></template>
            <input v-model="search" class="cms-input ms-auto w-56" :placeholder="tr('image_picker.text.t47')" :aria-label="tr('image_picker.text.t48')" @keydown.enter.prevent="page = 1; load()" />
          </div>
          <div class="min-h-40 overflow-y-auto">
            <p v-if="loading" class="py-8 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
            <p v-else-if="!entries.length" class="py-8 text-center text-sm text-gray-500">{{ tr('image_picker.text.t50') }}</p>
            <FileBrowser v-else view="grid" :entries="entries" @open="go($event.slice('public/'.length))" @choose="choose($event.publicUrl)" />
          </div>
          <div v-if="pages > 1" class="flex justify-end gap-2">
            <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" :disabled="page === 1" @click="page--; load()">{{ tr('image_picker.text.t51') }}</button>
            <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" :disabled="page >= pages" @click="page++; load()">{{ tr('image_picker.text.t52') }}</button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
