<script setup lang="ts">
import { tr } from '@/i18n'
import { computed } from 'vue'
import ImageField from './ImageField.vue'
import type { Seo } from '@/lib/types'

const props = defineProps<{ modelValue: Seo; fallbackTitle: string; fallbackDescription: string; path: string }>()
const emit = defineEmits<{ 'update:modelValue': [v: Seo] }>()

const seo = computed({ get: () => props.modelValue, set: (v) => emit('update:modelValue', v) })
const set = <K extends keyof Seo>(k: K, v: Seo[K]) => emit('update:modelValue', { ...props.modelValue, [k]: v })

const shownTitle = computed(() => props.modelValue.title || props.fallbackTitle || tr('seo_fields.text.t93'))
const shownDesc = computed(() => props.modelValue.description || props.fallbackDescription || tr('seo_fields.text.t94'))
</script>

<template>
  <div class="space-y-4">
    <div class="rounded-lg border border-gray-200 p-4 dark:border-gray-800">
      <p class="mb-2 text-xs text-gray-500">{{ tr('seo_fields.text.t95') }}</p>
      <p class="truncate text-lg text-blue-700 dark:text-blue-400">{{ shownTitle }}</p>
      <p class="truncate text-sm text-green-700 dark:text-green-500">{{ path }}</p>
      <p class="line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{{ shownDesc }}</p>
    </div>
    <div>
      <label class="cms-label" for="seo-title">{{ tr('seo_fields.text.t96') }}</label>
      <input id="seo-title" class="cms-input" maxlength="255" :value="seo.title" :placeholder="tr('seo_fields.text.t97')" @input="set('title', ($event.target as HTMLInputElement).value)" />
      <p class="cms-hint">{{ seo.title.length }}{{ tr('seo_fields.text.t98') }}</p>
    </div>
    <div>
      <label class="cms-label" for="seo-desc">{{ tr('seo_fields.text.t99') }}</label>
      <textarea id="seo-desc" class="cms-input" rows="3" maxlength="320" :value="seo.description" :placeholder="tr('seo_fields.text.t100')" @input="set('description', ($event.target as HTMLTextAreaElement).value)" />
      <p class="cms-hint">{{ seo.description.length }}{{ tr('seo_fields.text.t101') }}</p>
    </div>
    <div>
      <label class="cms-label" for="seo-kw">{{ tr('seo_fields.text.t102') }}</label>
      <input id="seo-kw" class="cms-input" maxlength="500" :value="seo.keywords" :placeholder="tr('seo_fields.text.t103')" @input="set('keywords', ($event.target as HTMLInputElement).value)" />
    </div>
    <div>
      <label class="cms-label" for="seo-canon">{{ tr('seo_fields.text.t104') }}</label>
      <input id="seo-canon" class="cms-input" maxlength="500" :value="seo.canonical_url" :placeholder="tr('seo_fields.text.t105')" @input="set('canonical_url', ($event.target as HTMLInputElement).value)" />
    </div>
    <ImageField :model-value="seo.og_image" :label="tr('seo_fields.text.t106')" :hint="tr('seo_fields.text.t107')" @update:model-value="set('og_image', $event)" />
    <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
      <input type="checkbox" :checked="seo.noindex" class="size-4 rounded border-gray-300" @change="set('noindex', ($event.target as HTMLInputElement).checked)" />
      {{ tr('seo_fields.text.t108') }}
    </label>
  </div>
</template>
