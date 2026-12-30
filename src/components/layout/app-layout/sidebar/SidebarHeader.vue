<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { brand, loadBrand } from '@/lib/brand'
import { SidebarHeader } from '@/components/ui/sidebar'

interface AppSidebarHeaderProps {
  showContent: boolean
}

defineProps<AppSidebarHeaderProps>()
onMounted(loadBrand)
</script>

<template>
  <SidebarHeader class="px-5 py-8">
    <RouterLink to="/" class="flex items-center gap-2" :title="brand.name">
      <img v-if="showContent && brand.logo" :src="brand.logo" :alt="brand.name" class="max-h-10 max-w-full object-contain" />
      <template v-else>
        <img v-if="brand.favicon" :src="brand.favicon" alt="" class="size-8 rounded object-contain" />
        <span v-else class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-500 font-bold text-white">{{ brand.name.charAt(0) }}</span>
        <strong v-if="showContent" class="truncate text-lg text-gray-800 dark:text-white/90">{{ brand.name }}</strong>
      </template>
    </RouterLink>
  </SidebarHeader>
</template>
