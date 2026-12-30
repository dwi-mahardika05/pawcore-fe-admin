<script setup lang="ts">
// floating: the actions (Save) stay in the bottom corner while the page scrolls.
defineProps<{ title: string; subtitle?: string; floating?: boolean }>()
</script>

<template>
  <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 class="text-title-sm font-semibold text-gray-800 dark:text-white/90">{{ title }}</h1>
      <p v-if="subtitle" class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ subtitle }}</p>
    </div>
    <div :class="['flex flex-wrap items-center gap-3', floating && 'fixed end-4 bottom-4 z-40 rounded-xl border border-gray-200 bg-white/95 p-2 shadow-lg md:end-6 md:bottom-6 dark:border-gray-800 dark:bg-gray-900/95']"><slot /></div>
  </div>
</template>
