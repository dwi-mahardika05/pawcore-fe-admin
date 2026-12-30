<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import { setLocale } from '@/i18n'
import TranslatorForm from './TranslatorForm.vue'
import Translations from './Translations.vue'

const { t, locale } = useI18n()
const tab = ref<'translations' | 'api'>('translations')
</script>

<template>
  <AdminLayout>
  <PageHeader :title="t('locale.page.title')" />
  <div class="grid gap-4">
    <div class="flex flex-wrap items-center gap-2">
      <button v-for="k in (['translations', 'api'] as const)" :key="k" class="cms-btn" :class="tab === k ? 'cms-btn-primary' : 'cms-btn-outline'" @click="tab = k">{{ t(`locale.page.${k}`) }}</button>
      <label class="ml-auto flex items-center gap-2">{{ t('locale.page.panel') }}
        <select class="cms-input w-48" :value="locale" @change="setLocale(($event.target as HTMLSelectElement).value)">
          <option value="id">Bahasa Indonesia</option>
          <option value="en">English</option>
        </select>
      </label>
    </div>
    <Translations v-if="tab === 'translations'" />
    <TranslatorForm v-else />
  </div>
  </AdminLayout>
</template>
