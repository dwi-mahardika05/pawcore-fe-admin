<script setup lang="ts">
import { tr } from '@/i18n'
import { onBeforeUnmount, onMounted } from 'vue'

const props = withDefaults(defineProps<{ title: string; wide?: boolean; open?: boolean }>(), { open: true })
const emit = defineEmits<{ close: [] }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) emit('close')
}
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-99999 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
      <div class="fixed inset-0 bg-gray-900/50 backdrop-blur-[2px]" @click="emit('close')" />
      <div
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        :class="['relative my-auto w-full rounded-2xl bg-white shadow-theme-xl dark:bg-gray-900', wide ? 'max-w-5xl' : 'max-w-lg']"
      >
        <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ title }}</h3>
          <button class="cms-btn cms-btn-ghost cms-btn-sm" :aria-label="tr('image_picker.text.t46')" @click="emit('close')">✕</button>
        </div>
        <div class="p-5"><slot /></div>
        <div v-if="$slots.footer" class="flex justify-end gap-3 border-t border-gray-200 px-5 py-4 dark:border-gray-800">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
