<script setup lang="ts">
defineProps<{ title: string; hint?: string }>()
</script>

<template>
  <div class="px-4 py-12 text-center">
    <p class="font-medium text-gray-700 dark:text-gray-300">{{ title }}</p>
    <p v-if="hint" class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ hint }}</p>
    <div class="mt-4"><slot /></div>
  </div>
</template>
