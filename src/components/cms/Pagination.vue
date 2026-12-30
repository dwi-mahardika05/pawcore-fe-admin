<script setup lang="ts">
import { tr } from '@/i18n'
import { computed } from 'vue'

const props = defineProps<{ page: number; limit: number; total: number }>()
const emit = defineEmits<{ change: [page: number] }>()
const pages = computed(() => Math.max(1, Math.ceil(props.total / props.limit)))
</script>

<template>
  <div v-if="total > limit" class="flex items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 text-sm dark:border-gray-800">
    <span class="text-gray-500 dark:text-gray-400">{{ tr('pagination.text.t55') }} {{ page }} dari {{ pages }} · {{ total }} data</span>
    <div class="flex gap-2">
      <button class="cms-btn cms-btn-outline cms-btn-sm" :disabled="page <= 1" @click="emit('change', page - 1)">{{ tr('image_picker.text.t51') }}</button>
      <button class="cms-btn cms-btn-outline cms-btn-sm" :disabled="page >= pages" @click="emit('change', page + 1)">{{ tr('image_picker.text.t52') }}</button>
    </div>
  </div>
</template>
