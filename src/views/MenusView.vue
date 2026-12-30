<script setup lang="ts">
import { tr } from '@/i18n'
import { onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import { api } from '@/lib/api'
import { fail, ok } from '@/lib/toast'
import type { Menu, MenuItem } from '@/lib/types'

interface MenuList {
  items: Menu[]
}

const menus = ref<Menu[]>([])
const active = ref<'header' | 'footer'>('header')
const saving = ref(false)
const loading = ref(true)

const blank = (): MenuItem => ({ label: '', url: '/', open_new_tab: false, is_active: true, children: [] })
const current = () => menus.value.find((m) => m.location === active.value) ?? { location: active.value, items: [] as MenuItem[] }

onMounted(async () => {
  try {
    menus.value = (await api.get<MenuList>('/menus')).items
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
  }
})

function move(list: MenuItem[], i: number, d: -1 | 1) {
  const j = i + d
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j], list[i]]
}

async function save() {
  saving.value = true
  try {
    const m = await api.put<Menu>(`/menus/${active.value}`, { items: current().items })
    menus.value = menus.value.map((x) => (x.location === m.location ? m : x))
    ok(tr('menus.text.t236'))
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AdminLayout>
    <div class="pb-24">
    <PageHeader floating :title="tr('index.text.t148')" :subtitle="tr('menus.text.t237')">
      <button class="cms-btn cms-btn-primary" :disabled="saving || loading" @click="save">{{ tr('menus.text.t238') }}</button>
    </PageHeader>
    <div class="mb-4 flex gap-1 border-b border-gray-200 dark:border-gray-800">
      <button v-for="l in (['header', 'footer'] as const)" :key="l" :class="['border-b-2 px-4 py-2 text-sm font-medium', active === l ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500']" @click="active = l">{{ l === 'header' ? 'Atas (header)' : 'Bawah (footer)' }}</button>
    </div>

    <div v-if="!loading" class="cms-card space-y-3">
      <p v-if="!current().items.length" class="py-6 text-center text-sm text-gray-500">{{ tr('menus.text.t239') }}</p>
      <template v-for="(it, i) in current().items" :key="i">
        <div class="rounded-xl border border-gray-200 p-3 dark:border-gray-800">
          <div class="flex flex-wrap items-center gap-2">
            <input v-model="it.label" class="cms-input w-full sm:w-48 sm:flex-1" :placeholder="tr('menus.text.t240')" :aria-label="tr('menus.text.t240')" />
            <input v-model="it.url" class="cms-input w-full sm:w-56 sm:flex-1" :placeholder="tr('menus.text.t241')" :aria-label="tr('menus.text.t242')" />
            <label class="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400"><input v-model="it.open_new_tab" type="checkbox" /> {{ tr('menus.text.t243') }}</label>
            <label class="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400"><input v-model="it.is_active" type="checkbox" /> {{ tr('menus.text.t244') }}</label>
            <button class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="i === 0" :aria-label="tr('blocks_editor.text.t4')" @click="move(current().items, i, -1)">↑</button>
            <button class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="i === current().items.length - 1" :aria-label="tr('blocks_editor.text.t5')" @click="move(current().items, i, 1)">↓</button>
            <button class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" @click="current().items.splice(i, 1)">{{ tr('blocks_editor.text.t1') }}</button>
          </div>
          <div class="mt-3 space-y-2 ps-6">
            <div v-for="(ch, j) in it.children" :key="j" class="flex flex-wrap items-center gap-2">
              <input v-model="ch.label" class="cms-input w-full sm:w-44 sm:flex-1" :placeholder="tr('menus.text.t245')" :aria-label="tr('menus.text.t246')" />
              <input v-model="ch.url" class="cms-input w-full sm:w-52 sm:flex-1" placeholder="/alamat" :aria-label="tr('menus.text.t247')" />
              <label class="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400"><input v-model="ch.open_new_tab" type="checkbox" /> {{ tr('menus.text.t243') }}</label>
              <label class="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400"><input v-model="ch.is_active" type="checkbox" /> {{ tr('menus.text.t244') }}</label>
              <button class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="j === 0" :aria-label="tr('blocks_editor.text.t4')" @click="move(it.children, j, -1)">↑</button>
              <button class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="j === it.children.length - 1" :aria-label="tr('blocks_editor.text.t5')" @click="move(it.children, j, 1)">↓</button>
              <button class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" @click="it.children.splice(j, 1)">{{ tr('blocks_editor.text.t1') }}</button>
            </div>
            <button class="cms-btn cms-btn-ghost cms-btn-sm" @click="it.children.push(blank())">{{ tr('menus.text.t248') }}</button>
          </div>
        </div>
      </template>
      <button class="cms-btn cms-btn-outline" @click="current().items.push(blank())">{{ tr('menus.text.t249') }}</button>
    </div>
    </div>
  </AdminLayout>
</template>
