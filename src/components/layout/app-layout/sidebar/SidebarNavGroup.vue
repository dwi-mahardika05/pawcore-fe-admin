<script setup lang="ts">
import { menuLabel } from '@/i18n'
import { computed, ref, watch } from 'vue'
import { SidebarGroup, SidebarGroupLabel, SidebarMenu } from '@/components/ui/sidebar'
import { HorizontalDotsIcon } from '@/icons/layout'
import { cn } from '@/utils/cn'
import SidebarMenuItem from './SidebarMenuItem.vue'
import type { MenuType, NavItem } from './types'

interface SidebarNavGroupProps {
  label: string
  menuType: MenuType
  items: NavItem[]
  openSubmenu: { type: MenuType; index: number } | null
  showContent: boolean
  pathname: string
}

const props = defineProps<SidebarNavGroupProps>()

// The group heading folds its menu; the choice is remembered.
const storageKey = `menu-group-${props.menuType}`
const folded = ref(localStorage.getItem(storageKey) === '1')
watch(folded, (v) => localStorage.setItem(storageKey, v ? '1' : '0'))
const active = computed(() => props.items.some((n) => n.path === props.pathname || n.subItems?.some((s) => s.path === props.pathname)))
watch(() => props.pathname, () => active.value && (folded.value = false))
// with the sidebar reduced to icons there is no heading to open it again
const shown = computed(() => !props.showContent || !folded.value)

const emit = defineEmits<{ (e: 'toggleSubmenu', index: number, menuType: MenuType): void }>()
</script>

<template>
  <SidebarGroup class="p-0">
    <SidebarGroupLabel
      :class="
        cn(
          'mb-4 flex h-auto p-0 text-xs leading-5 text-gray-400 uppercase',
          !showContent ? 'xl:justify-center' : 'justify-start',
        )
      "
    >
      <button v-if="showContent" type="button" class="flex w-full items-center justify-between uppercase" :aria-expanded="!folded" @click="folded = !folded">
        {{ menuLabel(label) }}<span aria-hidden="true">{{ folded ? '▸' : '▾' }}</span>
      </button>
      <HorizontalDotsIcon v-else />
    </SidebarGroupLabel>
    <SidebarMenu v-show="shown" class="gap-1">
      <SidebarMenuItem
        v-for="(nav, index) in items"
        :key="nav.name"
        :nav="nav"
        :is-open="openSubmenu?.type === menuType && openSubmenu?.index === index"
        :show-content="showContent"
        :pathname="pathname"
        @toggle="emit('toggleSubmenu', index, menuType)"
      />
    </SidebarMenu>
  </SidebarGroup>
</template>
