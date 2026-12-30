<script setup lang="ts">
import { tr } from '@/i18n'
defineProps<{ status: string }>()
const map: Record<string, [string, string]> = {
  published: ['badge-green', tr('status_badge.text.t109')],
  draft: ['badge-amber', tr('status_badge.text.t110')],
  archived: ['badge-gray', 'Diarsipkan'],
  active: ['badge-green', tr('status_badge.text.t111')],
  disabled: ['badge-red', tr('status_badge.text.t112')],
}
</script>

<template>
  <span :class="['badge', (map[status] ?? ['badge-gray', status])[0]]">{{ (map[status] ?? ['', status])[1] }}</span>
</template>
