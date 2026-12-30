<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Sidebar, SidebarContent, useSidebar } from '@/components/ui/sidebar'
import { useAuth } from '@/lib/auth'
import { pluginSections } from '@/lib/pluginState'
import { sections } from './data'
import { arrange } from './arrange'
import ArrangeMenu from './ArrangeMenu.vue'
import AppSidebarHeader from './SidebarHeader.vue'
import SidebarNavGroup from './SidebarNavGroup.vue'
import type { MenuType, NavItem } from './types'

const { canAny } = useAuth()
const visible = (n: NavItem) => !n.perm || canAny(...n.perm)
const allSections = computed(() =>
  arrange([...sections, ...pluginSections.value].map((s) => ({ ...s, items: s.items.filter(visible) }))),
)
const menuSections = computed(() => allSections.value.filter((s) => s.items.length > 0))

const findMatchingSubmenu = (path: string) => {
  for (const section of menuSections.value) {
    for (let index = 0; index < section.items.length; index++) {
      const nav = section.items[index]
      if (nav.subItems?.some((subItem) => subItem.path === path)) {
        return { type: section.type, index }
      }
    }
  }
  return null
}

const route = useRoute()
const { open, isMobile, isHovered } = useSidebar()

const pathname = computed(() => route.path)

const showContent = computed(() => open.value || isHovered.value || isMobile.value)

const openSubmenu = ref<{ type: MenuType; index: number } | null>(
  findMatchingSubmenu(pathname.value),
)

watch(pathname, (path) => {
  openSubmenu.value = findMatchingSubmenu(path)
})

const handleSubmenuToggle = (index: number, menuType: MenuType) => {
  const prevOpenSubmenu = openSubmenu.value
  if (prevOpenSubmenu && prevOpenSubmenu.type === menuType && prevOpenSubmenu.index === index) {
    openSubmenu.value = null
    return
  }
  openSubmenu.value = { type: menuType, index }
}
</script>

<template>
  <Sidebar side="left" collapsible="icon">
    <AppSidebarHeader :show-content="showContent" />

    <SidebarContent class="overflow-y-auto px-5 duration-300 ease-linear">
      <nav class="mb-6">
        <div class="flex flex-col gap-4">
          <SidebarNavGroup
            v-for="section in menuSections"
            :key="section.type"
            :label="section.label"
            :menu-type="section.type"
            :items="section.items"
            :open-submenu="openSubmenu"
            :show-content="showContent"
            :pathname="pathname"
            @toggle-submenu="handleSubmenuToggle"
          />
        </div>
      </nav>
      <ArrangeMenu v-if="showContent" :sections="allSections" />
    </SidebarContent>
  </Sidebar>
</template>
