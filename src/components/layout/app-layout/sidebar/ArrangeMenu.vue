<script setup lang="ts">
import { tr } from '@/i18n'
import { ref } from 'vue'
import Modal from '@/components/cms/Modal.vue'
import { arrangement, itemId } from './arrange'
import type { NavSection } from './data'

const props = defineProps<{ sections: NavSection[] }>()
const shown = ref(false)

/** Writes down the current place of every item, after one of them changed. */
function store(lists: { type: string; ids: string[] }[]) {
  for (const l of lists) l.ids.forEach((id, order) => (arrangement.items[id] = { section: l.type, order }))
}
const snapshot = () => props.sections.map((s) => ({ type: s.type, ids: s.items.map(itemId) }))

function move(section: number, i: number, d: -1 | 1) {
  const lists = snapshot()
  const ids = lists[section].ids
  if (i + d < 0 || i + d >= ids.length) return
  ;[ids[i], ids[i + d]] = [ids[i + d], ids[i]]
  store(lists)
}

function regroup(section: number, i: number, to: string) {
  const lists = snapshot()
  const [id] = lists[section].ids.splice(i, 1)
  lists.find((l) => l.type === to)!.ids.push(id)
  store(lists)
}

const reset = () => (arrangement.items = {})
</script>

<template>
  <button type="button" class="mb-6 text-start text-xs text-gray-400 hover:text-brand-600" @click="shown = true">{{ tr('arrange_menu.text.t117') }}</button>
  <Modal v-if="shown" :title="tr('arrange_menu.text.t118')" @close="shown = false">
    <p class="mb-3 text-sm text-gray-500">{{ tr('arrange_menu.text.t119') }}</p>
    <div v-for="(s, i) in sections" :key="s.type" class="mb-4">
      <p class="mb-1 text-xs font-semibold text-gray-400 uppercase">{{ s.label }}</p>
      <div v-for="(n, j) in s.items" :key="itemId(n)" class="flex items-center gap-2 py-1">
        <span class="flex-1 text-sm text-gray-800 dark:text-white/90">{{ n.name }}</span>
        <select class="cms-input w-36" :value="s.type" :aria-label="tr('arrange_menu.text.t120', { p0: n.name })" @change="regroup(i, j, ($event.target as HTMLSelectElement).value)">
          <option v-for="o in sections" :key="o.type" :value="o.type">{{ o.label }}</option>
        </select>
        <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="j === 0" :aria-label="tr('blocks_editor.text.t4')" @click="move(i, j, -1)">↑</button>
        <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="j === s.items.length - 1" :aria-label="tr('blocks_editor.text.t5')" @click="move(i, j, 1)">↓</button>
      </div>
    </div>
    <button type="button" class="cms-btn cms-btn-outline cms-btn-sm" @click="reset">{{ tr('arrange_menu.text.t121') }}</button>
  </Modal>
</template>
