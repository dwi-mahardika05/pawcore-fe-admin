<script setup lang="ts">
import { tr } from '@/i18n'
import { ref, watch } from 'vue'
import ImagePicker from './ImagePicker.vue'
import { vZoom } from '@/lib/zoom'

// An image is stored as its address: uploaded to the public bucket, or any picture already online.
const props = defineProps<{ modelValue: string; label: string; hint?: string }>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const broken = ref(false)
watch(() => props.modelValue, () => (broken.value = false))

const id = `img-${Math.random().toString(36).slice(2, 8)}`
</script>

<template>
  <div>
    <label class="cms-label" :for="id">{{ label }}</label>
    <div class="space-y-2">
    <input
      :id="id"
      class="cms-input"
      type="url"
      inputmode="url"
      maxlength="2000"
      placeholder="https://…/gambar.jpg"
      :value="modelValue"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value.trim())"
    />
      <ImagePicker @picked="emit('update:modelValue', $event)" />
    </div>
    <p v-if="hint" class="cms-hint">{{ hint }}</p>
    <div v-if="modelValue" class="mt-3 flex items-start gap-4">
      <img
        v-if="!broken"
        v-zoom
        :src="modelValue"
        :alt="label"
        class="h-28 w-44 rounded-lg border border-gray-200 object-cover dark:border-gray-700"
        @error="broken = true"
      />
      <p v-else class="text-sm text-red-600">{{ tr('image_field.text.t44') }}</p>
      <button type="button" class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" @click="emit('update:modelValue', '')">{{ tr('blocks_editor.text.t1') }}</button>
    </div>
  </div>
</template>
