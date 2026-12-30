<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import ChromeEditor from '@/components/cms/ChromeEditor.vue'
import BlocksEditor from '@/components/cms/BlocksEditor.vue'
import ImagePicker from '@/components/cms/ImagePicker.vue'
import { api } from '@/lib/api'
import { findTheme, themes } from '@/lib/themes'
import { familyName, googleFontUrls, headingFonts, textFonts } from '@/lib/fonts'
import { parseJSON, type Background, type Block, type Chrome } from '@/lib/blocks'
import { fail, ok } from '@/lib/toast'
import type { Setting } from '@/lib/types'

const layouts = [
  { id: 'classic', name: 'Klasik', hint: tr('appearance.text.t154') },
  { id: 'centered', name: 'Tengah', hint: tr('appearance.text.t155') },
  { id: 'cover', name: 'Sampul', hint: tr('appearance.text.t156') },
  { id: 'minimal', name: 'Minimal', hint: tr('appearance.text.t157') },
  { id: 'fullcover', name: 'Full cover', hint: tr('appearance.text.t158') },
]

const layout = ref('classic')
const theme = ref('default')
const coverImage = ref('')
const current = computed(() => findTheme(theme.value))
const font = ref('Bricolage Grotesque')
const customFont = ref('')
const fontSearch = ref('')
const allFonts = [...textFonts, ...headingFonts]
const shownFonts = computed(() => allFonts.filter((f) => f.toLowerCase().includes(fontSearch.value.trim().toLowerCase())))
// loaded here only for the preview tiles
function loadFont(name: string) {
  for (const href of googleFontUrls(name)) {
    if (document.querySelector(`link[href="${href}"]`)) continue
    document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href }))
  }
}
function useCustomFont() {
  const name = customFont.value.trim()
  if (!/^[A-Za-z0-9][A-Za-z0-9 ]{0,59}$/.test(name)) return fail(new Error(tr('appearance.text.t159')))
  font.value = name
}
allFonts.forEach(loadFont)
watch(font, loadFont)
const bg = reactive<Background>({ type: 'none', color: '#f3f6f8', color2: '#d7efee', angle: 135, image: '', overlay: 40, light_text: false })
const blocks = ref<Block[]>([])
const loading = ref(true)
const headerStyle = ref<Chrome>({ type: 'theme', opacity: 100 })
const footerStyle = ref<Chrome>({ type: 'theme', opacity: 100 })
const loaded = ref(false)
const saving = ref(false)

onMounted(async () => {
  try {
    const { items } = await api.get<{ items: Setting[] }>('/settings')
    const value = (k: string) => items.find((s) => s.key === k)?.value
    layout.value = value('landing_layout') || 'classic'
    theme.value = findTheme(value('landing_theme')).id
    coverImage.value = value('landing_cover_image') || ''
    font.value = familyName(value('landing_font'))
    Object.assign(bg, parseJSON<Partial<Background>>(value('landing_background'), {}))
    blocks.value = parseJSON<Block[]>(value('landing_blocks'), [])
    headerStyle.value = { ...headerStyle.value, ...parseJSON<Partial<Chrome>>(value('header_style'), {}) }
    footerStyle.value = { ...footerStyle.value, ...parseJSON<Partial<Chrome>>(value('footer_style'), {}) }
    loaded.value = true
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
  }
})

const preview = computed(() => {
  if (bg.type === 'color') return { backgroundColor: bg.color }
  if (bg.type === 'gradient') return { backgroundImage: `linear-gradient(${bg.angle}deg, ${bg.color}, ${bg.color2})` }
  if (bg.type === 'image' && bg.image) {
    const shade = `rgba(0,0,0,${(bg.overlay ?? 0) / 100})`
    return { backgroundImage: `linear-gradient(${shade}, ${shade}), url("${bg.image}")`, backgroundSize: 'cover' }
  }
  return { backgroundColor: current.value.page }
})

async function save() {
  if (layout.value === 'fullcover' && !coverImage.value) return fail(new Error(tr('appearance.text.t160')))
  saving.value = true
  try {
    const values = {
      landing_layout: layout.value,
      landing_theme: theme.value,
      landing_cover_image: coverImage.value,
      landing_font: font.value,
      landing_background: JSON.stringify({ ...bg, angle: Number(bg.angle), overlay: Number(bg.overlay) }),
      landing_blocks: JSON.stringify(blocks.value),
      header_style: JSON.stringify(headerStyle.value),
      footer_style: JSON.stringify(footerStyle.value),
    }
    await api.put('/settings', { values })
    ok(tr('appearance.text.t161'))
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
    <PageHeader floating :title="tr('appearance.text.t162')" :subtitle="tr('appearance.text.t163')">
      <button class="cms-btn cms-btn-primary" :disabled="saving || !loaded" @click="save">{{ tr('appearance.text.t164') }}</button>
    </PageHeader>
    <p v-if="loading" class="py-12 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
    <div v-else-if="loaded" class="max-w-4xl space-y-6">
      <section class="cms-card space-y-3">
        <h2 class="font-semibold text-gray-800 dark:text-white/90">{{ tr('appearance.text.t165') }}</h2>
        <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
          <button v-for="t in themes" :key="t.id" type="button" :aria-pressed="theme === t.id" :class="['overflow-hidden rounded-xl border-2 text-start', theme === t.id ? 'border-brand-500' : 'border-gray-200 dark:border-gray-800']" @click="theme = t.id">
            <span class="block p-2" :style="{ background: t.page, color: t.ink }">
              <span class="block rounded px-2 py-1 text-xs" :style="{ background: t.card }"><b>{{ tr('blocks_editor.text.t3') }}</b> <u :style="{ color: t.brand }">tautan</u></span>
              <span class="mt-1.5 inline-block rounded px-2 py-0.5 text-[10px]" :style="{ background: t.btn, color: t.btnFg }">{{ tr('appearance.text.t166') }}</span>
              <i class="ms-1 inline-block size-3 rounded-full" :style="{ background: t.mark }" />
            </span>
            <span class="block px-2 py-1 text-[10px]" :style="{ background: t.foot, color: t.footFg }">{{ tr('appearance.text.t167') }}</span>
            <span class="block px-2 py-1.5 text-sm text-gray-800 dark:text-white/90">{{ t.name }}</span>
          </button>
        </div>
        <p class="cms-hint">{{ tr('appearance.text.t168') }}</p>
      </section>

      <section class="cms-card">
        <h2 class="mb-3 font-semibold text-gray-800 dark:text-white/90">{{ tr('appearance.text.t169') }}</h2>
        <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
          <button v-for="l in layouts" :key="l.id" type="button" :aria-pressed="layout === l.id" :class="['rounded-xl border-2 p-3 text-start', layout === l.id ? 'border-brand-500' : 'border-gray-200 dark:border-gray-800']" @click="layout = l.id">
            <span class="flex h-20 gap-2 rounded-lg p-2" :style="preview">
              <span :class="['flex flex-1 flex-col justify-center gap-1', ['centered', 'cover', 'fullcover'].includes(l.id) && 'items-center', (l.id === 'cover' || l.id === 'fullcover') && 'rounded bg-gray-700']">
                <i class="h-2 w-3/4 rounded bg-gray-400" /><i class="h-1.5 w-1/2 rounded bg-gray-300" />
              </span>
              <i v-if="l.id === 'classic'" class="w-2/5 rounded bg-gray-400" />
            </span>
            <span class="mt-2 block text-sm font-medium text-gray-800 dark:text-white/90">{{ l.name }}</span>
            <span class="block text-xs text-gray-500">{{ l.hint }}</span>
          </button>
        </div>
        <div v-if="layout === 'fullcover'" class="mt-4 space-y-2">
          <span class="cms-label">{{ tr('appearance.text.t170') }}</span>
          <img v-if="coverImage" :src="coverImage" alt="" class="h-40 w-full rounded-xl object-cover" />
          <p v-else class="text-sm text-red-600">{{ tr('appearance.text.t171') }}</p>
          <ImagePicker @picked="coverImage = $event" />
        </div>
        <p class="cms-hint">{{ tr('appearance.text.t172') }}</p>
      </section>

      <section class="cms-card space-y-3">
        <h2 class="font-semibold text-gray-800 dark:text-white/90">{{ tr('appearance.text.t173') }}</h2>
        <div class="rounded-xl bg-gray-50 p-4 dark:bg-white/[0.03]" :style="{ fontFamily: `'${font}'` }">
          <p class="text-3xl font-bold text-gray-900 dark:text-white">{{ tr('appearance.text.t174') }}</p>
          <p class="text-gray-600 dark:text-gray-400">{{ tr('appearance.text.t175') }} {{ font }}. {{ headingFonts.includes(font) ? tr('appearance.text.t176') : tr('appearance.text.t177') }}</p>
        </div>
        <input v-model="fontSearch" class="cms-input" :placeholder="tr('appearance.text.t178')" :aria-label="tr('appearance.text.t179')" />
        <div class="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto md:grid-cols-4">
          <button v-for="f in shownFonts" :key="f" type="button" :aria-pressed="font === f" :class="['rounded-lg border-2 p-2 text-start text-gray-800 dark:text-white/90', font === f ? 'border-brand-500' : 'border-gray-200 dark:border-gray-800']" @click="font = f">
            <span class="block truncate text-lg" :style="{ fontFamily: `'${f}'` }">{{ f }}</span>
          </button>
        </div>
        <div class="flex flex-wrap gap-2">
          <input v-model="customFont" class="cms-input w-64" :placeholder="tr('appearance.text.t180')" :aria-label="tr('appearance.text.t181')" @keydown.enter.prevent="useCustomFont" />
          <button type="button" class="cms-btn cms-btn-outline" @click="useCustomFont">{{ tr('appearance.text.t182') }}</button>
          <a href="https://fonts.google.com" target="_blank" rel="noopener noreferrer" class="self-center text-sm text-brand-600">{{ tr('appearance.text.t183') }}</a>
        </div>
      </section>

      <section class="cms-card space-y-3">
        <h2 class="font-semibold text-gray-800 dark:text-white/90">{{ tr('appearance.text.t184') }}</h2>
        <select v-model="bg.type" class="cms-input" :aria-label="tr('appearance.text.t185')">
          <option value="none">{{ tr('appearance.text.t186') }}</option><option value="color">{{ tr('chrome_editor.text.t32') }}</option><option value="gradient">{{ tr('chrome_editor.text.t33') }}</option><option value="image">{{ tr('appearance.text.t187') }}</option>
        </select>
        <div v-if="bg.type === 'color' || bg.type === 'gradient'" class="flex flex-wrap items-center gap-3">
          <input v-model="bg.color" type="color" :aria-label="tr('appearance.text.t188')" class="h-10 w-16" />
          <template v-if="bg.type === 'gradient'">
            <input v-model="bg.color2" type="color" :aria-label="tr('appearance.text.t189')" class="h-10 w-16" />
            <label class="text-sm text-gray-500">{{ tr('chrome_editor.text.t38') }} {{ bg.angle }}° <input v-model.number="bg.angle" type="range" min="0" max="360" /></label>
          </template>
        </div>
        <template v-if="bg.type === 'image'">
          <div class="space-y-2"><input v-model="bg.image" class="cms-input" :placeholder="tr('blocks_editor.text.t2')" :aria-label="tr('appearance.text.t190')" /><ImagePicker @picked="bg.image = $event" /></div>
          <label class="block text-sm text-gray-500">{{ tr('appearance.text.t191') }} {{ bg.overlay }}% <input v-model.number="bg.overlay" type="range" min="0" max="90" /></label>
        </template>
        <label v-if="bg.type !== 'none'" class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"><input v-model="bg.light_text" type="checkbox" /> {{ tr('appearance.text.t192') }}</label>
        <div class="rounded-xl p-8 text-center" :style="preview">
          <p class="text-2xl font-bold" :class="bg.light_text && bg.type !== 'none' ? 'text-white' : 'text-gray-900'">{{ tr('appearance.text.t193') }}</p>
        </div>
      </section>

      <ChromeEditor v-model="headerStyle" :title="tr('appearance.text.t194')" header />
      <ChromeEditor v-model="footerStyle" :title="tr('appearance.text.t167')" />

      <section class="cms-card">
        <h2 class="mb-3 font-semibold text-gray-800 dark:text-white/90">{{ tr('appearance.text.t195') }}</h2>
        <BlocksEditor v-model="blocks" />
      </section>
    </div>
    </div>
  </AdminLayout>
</template>
