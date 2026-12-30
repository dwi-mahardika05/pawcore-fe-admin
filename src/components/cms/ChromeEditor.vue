<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, watch } from 'vue'
import type { Chrome } from '@/lib/blocks'
import { googleFontUrls, headingFonts, textFonts } from '@/lib/fonts'

const props = defineProps<{ title: string; header?: boolean }>()
const style = defineModel<Chrome>({ required: true })
const fonts = [...textFonts, ...headingFonts]
const defaults = computed(() => (props.header ? { bg: '#ffffff', text: '#0e1b2b' } : { bg: '#0e1b2b', text: '#ffffff' }))

function rgba(hex: string, percent: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${percent / 100})`
}
const preview = computed(() => {
  const s = style.value
  const a = rgba(s.color || defaults.value.bg, s.type === 'theme' ? 100 : s.opacity)
  const b = s.type === 'gradient' ? rgba(s.color2 || defaults.value.bg, s.opacity) : a
  return {
    backgroundImage: `linear-gradient(${s.angle ?? 90}deg, ${a}, ${b})`,
    color: s.text || defaults.value.text,
    fontFamily: s.font ? `'${s.font}'` : undefined,
  }
})

watch(
  () => style.value.font,
  (name) => {
    if (!name || !fonts.includes(name)) return
    for (const href of googleFontUrls(name)) {
      if (!document.querySelector(`link[href="${href}"]`)) document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href }))
    }
  },
  { immediate: true },
)

const colors = computed(() => [
  { key: 'text' as const, label: tr('chrome_editor.text.t15'), fallback: defaults.value.text },
  { key: 'active' as const, label: props.header ? tr('chrome_editor.text.t16') : tr('chrome_editor.text.t17'), fallback: '#ffc857' },
])
</script>

<template>
  <section class="cms-card space-y-3">
    <h2 class="font-semibold text-gray-800 dark:text-white/90">{{ title }}</h2>
    <div class="rounded-xl p-4" style="background: repeating-conic-gradient(#d1d5db 0 25%, #fff 0 50%) 0 0 / 16px 16px">
      <div v-if="header" class="flex items-center gap-6 rounded-lg px-4 py-3" :style="preview">
        <strong>{{ tr('chrome_editor.text.t18') }}</strong>
        <span class="underline decoration-2 underline-offset-8" :style="{ textDecorationColor: style.active || '#ffc857' }">{{ tr('chrome_editor.text.t19') }}</span>
        <span>{{ tr('chrome_editor.text.t20') }}</span><span>{{ tr('chrome_editor.text.t21') }}</span>
      </div>
      <!-- same three columns and copyright line as the landing footer -->
      <div v-else class="rounded-lg px-4 pt-4 pb-2 text-sm" :style="preview">
        <div class="grid grid-cols-3 gap-4">
          <div><strong class="text-base">{{ tr('chrome_editor.text.t22') }}</strong><p>{{ tr('chrome_editor.text.t23') }}</p><p class="mt-2 opacity-80">{{ tr('chrome_editor.text.t24') }}</p></div>
          <div><strong>{{ tr('chrome_editor.text.t25') }}</strong><p><span class="underline decoration-2 underline-offset-4" :style="{ textDecorationColor: style.active || '#ffc857' }">{{ tr('chrome_editor.text.t19') }}</span></p><p>{{ tr('chrome_editor.text.t20') }}</p><p>{{ tr('chrome_editor.text.t21') }}</p></div>
          <div><strong>{{ tr('chrome_editor.text.t26') }}</strong><p>{{ tr('chrome_editor.text.t27') }}</p><p>0812-0000-0000</p><p>{{ tr('chrome_editor.text.t28') }}</p></div>
        </div>
        <p class="mt-3 border-t border-current/20 pt-2 text-xs opacity-70">{{ tr('chrome_editor.text.t29') }}</p>
      </div>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      <label class="cms-label">{{ tr('chrome_editor.text.t30') }}
        <select v-model="style.type" class="cms-input"><option value="theme">{{ tr('chrome_editor.text.t31') }}</option><option value="color">{{ tr('chrome_editor.text.t32') }}</option><option value="gradient">{{ tr('chrome_editor.text.t33') }}</option></select>
      </label>
      <label class="cms-label">{{ tr('chrome_editor.text.t34') }}
        <input v-model.trim="style.font" class="cms-input" :list="`fonts-${title}`" :placeholder="tr('chrome_editor.text.t35')" />
        <datalist :id="`fonts-${title}`"><option v-for="f in fonts" :key="f" :value="f" /></datalist>
      </label>
    </div>
    <div v-if="style.type !== 'theme'" class="flex flex-wrap items-center gap-4 text-sm text-gray-500">
      <input type="color" :value="style.color || defaults.bg" :aria-label="tr('chrome_editor.text.t36')" class="h-10 w-16" @input="style.color = ($event.target as HTMLInputElement).value" />
      <template v-if="style.type === 'gradient'">
        <input type="color" :value="style.color2 || defaults.bg" :aria-label="tr('chrome_editor.text.t37')" class="h-10 w-16" @input="style.color2 = ($event.target as HTMLInputElement).value" />
        <label>{{ tr('chrome_editor.text.t38') }} {{ style.angle ?? 90 }}° <input type="range" min="0" max="360" :value="style.angle ?? 90" @input="style.angle = Number(($event.target as HTMLInputElement).value)" /></label>
      </template>
      <label>{{ tr('chrome_editor.text.t39') }} {{ style.opacity }}% <input v-model.number="style.opacity" type="range" min="0" max="100" /></label>
    </div>
    <div class="flex flex-wrap gap-5">
      <div v-for="c in colors" :key="c.key" class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
        <input type="color" :value="style[c.key] || c.fallback" :aria-label="c.label" class="h-9 w-12" @input="style[c.key] = ($event.target as HTMLInputElement).value" />
        {{ c.label }}
        <button v-if="style[c.key]" type="button" class="cms-btn cms-btn-ghost cms-btn-sm" @click="style[c.key] = ''">{{ tr('chrome_editor.text.t40') }}</button>
      </div>
    </div>
    <label v-if="header" class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
      <input v-model="style.overlay" type="checkbox" /> {{ tr('chrome_editor.text.t41') }}
    </label>
  </section>
</template>
