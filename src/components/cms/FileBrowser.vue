<script setup lang="ts">
import { tr } from '@/i18n'
const dateLocale = localStorage.getItem('locale') || 'id'
import { fileSize, isImage, type Entry } from '@/lib/files'

defineProps<{ entries: Entry[]; view: 'grid' | 'list' }>()
// "choose" is a click on a file; folders emit "open".
const emit = defineEmits<{ open: [key: string]; choose: [entry: Entry] }>()
const click = (f: Entry) => (f.folder ? emit('open', f.key) : emit('choose', f))
</script>

<template>
  <ul v-if="view === 'grid'" class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
    <li v-for="f in entries" :key="f.key" class="flex flex-col overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
      <button type="button" class="flex aspect-square items-center justify-center overflow-hidden bg-gray-50 dark:bg-white/[0.03]" :aria-label="f.name" @click="click(f)">
        <img v-if="!f.folder && f.publicUrl && isImage(f.name)" :src="f.publicUrl" alt="" loading="lazy" class="size-full object-cover" />
        <span v-else class="text-4xl" aria-hidden="true">{{ f.folder ? '📁' : isImage(f.name) ? '🖼️' : '📄' }}</span>
      </button>
      <p class="truncate px-2 pt-1.5 text-sm text-gray-800 dark:text-white/90" :title="f.name">{{ f.name }}</p>
      <p class="px-2 pb-1 text-xs text-gray-500">{{ f.folder ? tr('file_browser.text.t43') : fileSize(f.size) }}</p>
      <div v-if="$slots.actions && !f.folder" class="flex flex-wrap gap-1 px-1 pb-1"><slot name="actions" :entry="f" /></div>
    </li>
  </ul>
  <ul v-else class="divide-y divide-gray-100 dark:divide-gray-800">
    <li v-for="f in entries" :key="f.key" class="flex flex-wrap items-center gap-3 py-2">
      <button type="button" class="flex min-w-0 flex-1 items-center gap-3 text-start" @click="click(f)">
        <img v-if="!f.folder && f.publicUrl && isImage(f.name)" :src="f.publicUrl" alt="" loading="lazy" class="size-10 rounded object-cover" />
        <span v-else class="flex size-10 items-center justify-center text-xl" aria-hidden="true">{{ f.folder ? '📁' : isImage(f.name) ? '🖼️' : '📄' }}</span>
        <span class="truncate text-sm text-gray-800 dark:text-white/90">{{ f.name }}</span>
      </button>
      <span class="w-20 text-xs text-gray-500">{{ f.folder ? '' : fileSize(f.size) }}</span>
      <span class="hidden w-40 text-xs text-gray-500 md:block">{{ f.modified ? new Date(f.modified).toLocaleString(dateLocale) : '' }}</span>
      <div v-if="$slots.actions && !f.folder" class="flex gap-1"><slot name="actions" :entry="f" /></div>
    </li>
  </ul>
</template>
