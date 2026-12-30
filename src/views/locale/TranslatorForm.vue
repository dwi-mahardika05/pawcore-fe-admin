<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import Swal from 'sweetalert2'
import { api } from '@/lib/api'

const { t } = useI18n()
const form = reactive({ url: '', headers: '{}', body: '', response_path: '', api_key: '' })
const hasKey = ref(false)
const fail = (e: unknown) => Swal.fire({ icon: 'error', text: (e as Error).message })

async function load() {
  const d = await api.get<{ config: any; has_api_key: boolean }>('/translator')
  Object.assign(form, d.config, { headers: JSON.stringify(d.config.headers ?? {}, null, 2), api_key: '' })
  hasKey.value = d.has_api_key
}
async function save() {
  try {
    await api.put('/translator', { ...form, headers: JSON.parse(form.headers) })
    await load()
    Swal.fire({ icon: 'success', text: t('locale.text.saved'), timer: 1500, showConfirmButton: false })
  } catch (e) {
    fail(e)
  }
}
onMounted(() => load().catch(fail))
</script>

<template>
  <form class="cms-card grid gap-4 p-5" @submit.prevent="save">
    <label><span class="cms-label">{{ t('locale.api.url') }}</span><input v-model="form.url" type="url" required class="cms-input" /></label>
    <label><span class="cms-label">{{ t('locale.api.key') }}</span>
      <input v-model="form.api_key" type="password" autocomplete="new-password" class="cms-input" :placeholder="hasKey ? t('locale.api.keep') : ''" /></label>
    <label><span class="cms-label">{{ t('locale.api.headers') }}</span><textarea v-model="form.headers" rows="4" class="cms-input h-auto font-mono" /></label>
    <label><span class="cms-label">{{ t('locale.api.body') }}</span><textarea v-model="form.body" rows="4" required class="cms-input h-auto font-mono" /></label>
    <label><span class="cms-label">{{ t('locale.api.path') }}</span><input v-model="form.response_path" required class="cms-input" /></label>
    <p class="cms-hint">{{ t('locale.api.hint') }}</p>
    <button class="cms-btn cms-btn-primary justify-self-start">{{ t('locale.text.save') }}</button>
  </form>
</template>
