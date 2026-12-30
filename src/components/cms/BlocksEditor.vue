<script setup lang="ts">
import { tr } from '@/i18n'
import ImagePicker from './ImagePicker.vue'
import { vZoom } from '@/lib/zoom'
import { computed, defineAsyncComponent } from 'vue'
import { blockTypes, newBlock, type Block, type BlockType } from '@/lib/blocks'
import { confirmDialog } from '@/lib/confirm'

const blocks = defineModel<Block[]>({ required: true })
const props = defineProps<{ allowContent?: boolean }>()
// rich text sections exist only where the server renders them (article plugin)
const types = computed(() => (Object.keys(blockTypes) as BlockType[]).filter((t) => t !== 'content' || props.allowContent))
const RichEditor = defineAsyncComponent(() => import('./RichEditor.vue'))

function move<T>(list: T[], i: number, d: -1 | 1) {
  const j = i + d
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j], list[i]]
}

async function remove(i: number) {
  if (await confirmDialog({ title: tr('blocks_editor.text.t0'), action: tr('blocks_editor.text.t1'), danger: true })) blocks.value.splice(i, 1)
}

const labels = { image: tr('blocks_editor.text.t2'), title: tr('blocks_editor.text.t3'), text: 'Keterangan', url: 'Tautan (opsional)' }
</script>

<template>
  <div class="space-y-4">
    <div v-for="(b, i) in blocks" :key="b.id" class="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <div class="mb-3 flex items-center gap-2">
        <strong class="flex-1 text-sm text-gray-800 dark:text-white/90">{{ blockTypes[b.type].label }}</strong>
        <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="i === 0" :aria-label="tr('blocks_editor.text.t4')" @click="move(blocks, i, -1)">↑</button>
        <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="i === blocks.length - 1" :aria-label="tr('blocks_editor.text.t5')" @click="move(blocks, i, 1)">↓</button>
        <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" @click="remove(i)">{{ tr('blocks_editor.text.t1') }}</button>
      </div>
      <RichEditor v-if="b.type === 'content'" :model-value="b.doc ? JSON.stringify(b.doc) : ''" @update:model-value="b.doc = JSON.parse($event)" />
      <div v-else class="space-y-2">
        <input v-model="b.title" class="cms-input" maxlength="200" :placeholder="tr('blocks_editor.text.t6')" :aria-label="tr('blocks_editor.text.t7')" />
        <textarea v-if="b.type === 'text' || b.type === 'cta'" v-model="b.text" class="cms-input" rows="3" maxlength="5000" :placeholder="tr('blocks_editor.text.t8')" :aria-label="tr('blocks_editor.text.t8')" />
        <div v-if="b.type === 'cta'" class="grid gap-2 sm:grid-cols-2">
          <input v-model="b.button_label" class="cms-input" maxlength="60" :placeholder="tr('blocks_editor.text.t9')" :aria-label="tr('blocks_editor.text.t9')" />
          <input v-model="b.button_url" class="cms-input" maxlength="500" :placeholder="tr('blocks_editor.text.t10')" :aria-label="tr('blocks_editor.text.t11')" />
        </div>
        <label v-if="b.type === 'slider' || b.type === 'carousel'" class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <input v-model="b.autoplay" type="checkbox" /> {{ tr('blocks_editor.text.t12') }}
        </label>
      </div>

      <div v-if="blockTypes[b.type].fields.length" class="mt-3 space-y-3">
        <div v-for="(it, j) in (b.items ??= [])" :key="j" class="flex flex-wrap gap-3 rounded-lg bg-gray-50 p-3 dark:bg-white/[0.03]">
          <img v-if="it.image" v-zoom :src="it.image" alt="" class="h-20 w-28 rounded-md object-cover" />
          <div class="min-w-56 flex-1 space-y-2">
            <template v-for="f in blockTypes[b.type].fields" :key="f">
              <div class="space-y-2">
                <input v-model="it[f]" class="cms-input" :placeholder="labels[f]" :aria-label="labels[f]" />
                <ImagePicker v-if="f === 'image'" @picked="it.image = $event" />
              </div>
            </template>
          </div>
          <div class="flex flex-col">
            <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="j === 0" :aria-label="tr('blocks_editor.text.t4')" @click="move(b.items!, j, -1)">↑</button>
            <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="j === b.items!.length - 1" :aria-label="tr('blocks_editor.text.t5')" @click="move(b.items!, j, 1)">↓</button>
            <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" :aria-label="tr('blocks_editor.text.t13')" @click="b.items!.splice(j, 1)">✕</button>
          </div>
        </div>
        <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm" :disabled="(b.items?.length ?? 0) >= 24" @click="b.items!.push({})">{{ tr('blocks_editor.text.t14') }}</button>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <button v-for="t in types" :key="t" type="button" class="cms-btn cms-btn-outline cms-btn-sm" :title="blockTypes[t].hint" :disabled="blocks.length >= (allowContent ? 40 : 20)" @click="blocks.push(newBlock(t))">
        + {{ blockTypes[t].label }}
      </button>
    </div>
  </div>
</template>
