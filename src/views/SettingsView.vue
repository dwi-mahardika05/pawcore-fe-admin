<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, onMounted, reactive, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import ImageField from '@/components/cms/ImageField.vue'
import LocationPicker from '@/components/cms/LocationPicker.vue'
import { loadBrand } from '@/lib/brand'
import { api } from '@/lib/api'
import { fail, ok } from '@/lib/toast'
import type { Setting } from '@/lib/types'

const settings = ref<Setting[]>([])
const values = reactive<Record<string, string>>({})
const loading = ref(true)
const saving = ref(false)
const tab = ref('general')

const titles: Record<string, string> = { general: 'Umum', seo: 'SEO', contact: 'Kontak', social: 'Media sosial', landing: tr('chrome_editor.text.t19') }
// 'appearance' has its own editor (AppearanceView).
const groups = computed(() => [...new Set(settings.value.map((s) => s.group))].filter((g) => g !== 'appearance'))
const inGroup = (g: string) => settings.value.filter((s) => s.group === g)

function apply(list: Setting[]) {
  settings.value = list
  for (const s of list) values[s.key] = s.value
}

onMounted(async () => {
  try {
    apply((await api.get<{ items: Setting[] }>('/settings')).items)
    tab.value = groups.value[0] ?? 'general'
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
  }
})

async function save() {
  saving.value = true
  try {
    apply((await api.put<{ items: Setting[] }>('/settings', {
      values: Object.fromEntries(settings.value.filter((s) => s.group !== 'appearance').map((s) => [s.key, values[s.key]])),
    })).items)
    ok(tr('settings.text.t322'))
    void loadBrand()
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
    <PageHeader floating :title="tr('settings.text.t323')" :subtitle="tr('settings.text.t324')">
      <button class="cms-btn cms-btn-primary" :disabled="saving || loading" @click="save">{{ tr('settings.text.t325') }}</button>
    </PageHeader>
    <p v-if="loading" class="py-12 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
    <template v-else>
      <div class="mb-4 flex flex-wrap gap-1 border-b border-gray-200 dark:border-gray-800">
        <button v-for="g in groups" :key="g" :class="['border-b-2 px-4 py-2 text-sm font-medium', tab === g ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500']" @click="tab = g">{{ titles[g] ?? g }}</button>
      </div>
      <div class="cms-card max-w-3xl space-y-5">
        <template v-for="s in inGroup(tab)" :key="s.key">
          <ImageField v-if="s.input_type === 'image'" v-model="values[s.key]" :label="s.label" />
          <label v-else-if="s.input_type === 'toggle'" class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" :checked="values[s.key] === 'true'" @change="values[s.key] = String(($event.target as HTMLInputElement).checked)" /> {{ s.label }}
          </label>
          <div v-else-if="s.input_type === 'location'">
            <span class="cms-label">{{ s.label }}</span>
            <LocationPicker v-model="values[s.key]" />
          </div>
          <div v-else>
            <label class="cms-label" :for="`set-${s.key}`">{{ s.label }}</label>
            <textarea v-if="s.input_type === 'textarea'" :id="`set-${s.key}`" v-model="values[s.key]" class="cms-input" rows="3" maxlength="2000" />
            <input v-else :id="`set-${s.key}`" v-model="values[s.key]" class="cms-input" :type="s.input_type === 'email' ? 'email' : s.input_type === 'url' ? 'url' : 'text'" maxlength="2000" />
          </div>
        </template>
      </div>
    </template>
    </div>
  </AdminLayout>
</template>
