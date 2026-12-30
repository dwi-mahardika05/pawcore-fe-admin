<script setup lang="ts">
import { tr } from '@/i18n'
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
    <h1 class="text-title-md font-semibold text-gray-800 dark:text-white/90">{{ tr('not_found.text.t265') }}</h1>
    <p class="text-sm text-gray-500">{{ tr('not_found.text.t266') }}</p>
    <RouterLink to="/" class="cms-btn cms-btn-primary">{{ tr('not_found.text.t267') }}</RouterLink>
  </div>
</template>
