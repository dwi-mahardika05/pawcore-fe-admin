<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Swal from 'sweetalert2'
import { api, ApiError } from '@/lib/api'
import { builtin, loadTexts } from '@/i18n'

interface Lang { code: string; name: string; active: boolean; is_default: boolean }

const { t } = useI18n()
const scope = ref<'admin' | 'landing'>('admin')
const langs = ref<Lang[]>([])
const lang = ref('id')
const menu = ref('')
const section = ref('')
const source = ref<Record<string, string>>({})
const values = ref<Record<string, string>>({})
const changed = new Set<string>()
const busy = ref(false)

const part = (key: string, i: number) => key.split('.')[i] ?? ''
const menus = computed(() => [...new Set(Object.keys(source.value).map((k) => part(k, 0)))].sort())
const sections = computed(() => [...new Set(Object.keys(source.value).filter((k) => part(k, 0) === menu.value).map((k) => (k.split('.').length > 2 ? part(k, 1) : 'general')))])
const keys = computed(() => Object.keys(source.value).filter((k) => part(k, 0) === menu.value && (k.split('.').length > 2 ? part(k, 1) : 'general') === section.value).sort())
const current = computed(() => langs.value.find((l) => l.code === lang.value))
const title = (s: string) => s.replace(/_/g, ' ')
const fail = (e: unknown) => Swal.fire({ icon: 'error', text: (e as Error).message })

async function loadTextsOfScope() {
  const [en, own] = await Promise.all(['en', lang.value].map((c) => api.get<Record<string, string>>(`/translations/${scope.value}/${c}`)))
  source.value = en!
  values.value = { ...own }
  changed.clear()
  if (!menus.value.includes(menu.value)) menu.value = menus.value[0] ?? ''
  if (!sections.value.includes(section.value)) section.value = sections.value[0] ?? ''
}
async function loadLangs() {
  langs.value = await api.get<Lang[]>('/locales')
}
async function run(job: () => Promise<unknown>) {
  busy.value = true
  try {
    await job()
  } catch (e) {
    fail(e)
  } finally {
    busy.value = false
  }
}

const save = () => run(async () => {
  const edited = Object.fromEntries([...changed].map((k) => [k, values.value[k] ?? '']))
  await api.put(`/translations/${scope.value}/${lang.value}`, { values: edited })
  changed.clear()
  await loadTexts(lang.value)
  await Swal.fire({ icon: 'success', text: t('locale.text.saved'), timer: 1200, showConfirmButton: false })
})

// The server translates in batches, so repeat until nothing remains.
async function translate() {
  let left = 1
  while (left > 0) {
    const r = await api.post<{ translated: number; remaining: number }>(`/translations/${scope.value}/${lang.value}/auto?menu=${encodeURIComponent(menu.value)}`)
    left = r.translated ? r.remaining : 0
  }
  await loadTexts(lang.value)
  await loadTextsOfScope()
}

async function add() {
  const names = new Intl.DisplayNames(['id'], { type: 'language' })
  const all = 'ar bn de es fr hi it ja jv ko ms nl pt ru su th tl tr ur vi zh'.split(' ')
  const free = all.filter((c) => !langs.value.some((l) => l.code === c)).map((c) => [c, names.of(c)!] as const)
  const result = await Swal.fire({
    title: t('locale.list.add'),
    html: `<input id="q" class="swal2-input" placeholder="${t('locale.list.search')}"><select id="code" class="swal2-select" size="6">${free.map(([c, n]) => `<option value="${c}">${n}</option>`).join('')}</select><label class="swal2-checkbox" style="display:flex"><input id="auto" type="checkbox"><span class="swal2-label">${t('locale.list.auto')}</span></label>`,
    showCancelButton: true,
    cancelButtonText: t('locale.list.cancel'),
    didOpen: (box) => {
      const q = box.querySelector<HTMLInputElement>('#q')!
      q.oninput = () => box.querySelectorAll('option').forEach((o) => (o.hidden = !o.text.toLowerCase().includes(q.value.toLowerCase())))
    },
    preConfirm: () => {
      const code = Swal.getPopup()!.querySelector<HTMLSelectElement>('#code')!.value
      if (!code) return false
      return { code, auto: Swal.getPopup()!.querySelector<HTMLInputElement>('#auto')!.checked }
    },
  })
  if (!result.value) return
  const { code, auto } = result.value as { code: string; auto: boolean }
  await run(async () => {
    await api.post('/locales', { code, name: names.of(code) })
    await loadLangs()
    lang.value = code
    await loadTextsOfScope()
    if (auto) await translate()
  })
}

async function remove(code: string) {
  const ok = await Swal.fire({ icon: 'warning', text: t('locale.list.delete'), showCancelButton: true, cancelButtonText: t('locale.list.cancel') })
  if (!ok.isConfirmed) return
  await run(async () => {
    await api.del(`/locales/${code}`)
    lang.value = 'id'
    await loadLangs()
  })
}

async function toggle(active: boolean, force = false): Promise<void> {
  try {
    await api.patch(`/locales/${lang.value}`, { active, force })
  } catch (e) {
    if (!(e instanceof ApiError) || e.code !== 'untranslated') return void fail(e)
    const missing = (e.data as { missing: { scope: string; menu: string; count: number }[] }).missing
    const ok = await Swal.fire({
      icon: 'warning',
      title: t('locale.list.missing'),
      text: missing.map((m) => `${m.scope} / ${m.menu}: ${m.count}`).join(', '),
      showCancelButton: true,
      confirmButtonText: t('locale.list.force'),
      cancelButtonText: t('locale.list.cancel'),
    })
    if (ok.isConfirmed) return toggle(active, true)
  }
  await loadLangs()
}

watch([scope, lang], () => run(loadTextsOfScope))
watch(menu, () => (section.value = sections.value[0] ?? ''))

onMounted(() => run(async () => {
  // register the built-in texts so they can be edited here; existing ones are kept
  for (const code of ['en', 'id']) await api.put(`/translations/admin/${code}`, { values: builtin[code], only_missing: true })
  await loadLangs()
  await loadTextsOfScope()
}))
</script>

<template>
  <div class="grid gap-4">
    <div class="flex gap-2">
      <button v-for="s in (['admin', 'landing'] as const)" :key="s" class="cms-btn capitalize" :class="scope === s ? 'cms-btn-primary' : 'cms-btn-outline'" @click="scope = s">{{ s }}</button>
    </div>
    <div class="flex flex-col gap-4 lg:h-[calc(100vh-19rem)] lg:min-h-112 lg:flex-row">
      <nav class="cms-card flex max-h-60 shrink-0 flex-col gap-1 overflow-y-auto p-2 lg:max-h-none lg:w-56">
        <button v-for="m in menus" :key="m" class="shrink-0 rounded-lg px-3 py-2 text-left text-sm capitalize hover:bg-brand-500/10" :class="{ 'bg-brand-500/15 font-semibold text-brand-500': menu === m }" @click="menu = m">{{ title(m) }}</button>
      </nav>
      <section class="cms-card flex min-h-0 min-w-0 flex-1 flex-col gap-4 p-5">
        <div class="flex flex-wrap gap-4 border-b border-gray-200 dark:border-gray-800">
          <button v-for="s in sections" :key="s" class="border-b-2 border-transparent py-2 capitalize" :class="{ 'border-brand-500! text-brand-500': section === s }" @click="section = s">{{ title(s) }}</button>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span v-for="l in langs" :key="l.code" class="cms-btn" :class="lang === l.code ? 'cms-btn-primary' : 'cms-btn-outline'">
            <button @click="lang = l.code">{{ l.name }}</button>
            <button v-if="l.code !== 'en' && !l.is_default" :aria-label="t('locale.list.delete')" @click="remove(l.code)">×</button>
          </span>
          <button class="cms-btn cms-btn-outline" @click="add">+ {{ t('locale.list.add') }}</button>
          <label v-if="current && lang !== 'en' && !current.is_default" class="ml-auto flex items-center gap-2">
            <input type="checkbox" :checked="current.active" @click.prevent="toggle(!current.active)" /> {{ t('locale.list.active') }}
          </label>
        </div>
        <div class="min-h-0 flex-1 space-y-4 overflow-y-auto pr-2 max-lg:max-h-[60vh]">
        <p v-if="!keys.length" class="cms-hint">{{ t('locale.text.empty') }}</p>
        <label v-for="k in keys" :key="k" class="block">
          <span class="cms-label">{{ source[k] }} <small class="opacity-60">{{ k }}</small></span>
          <input v-model="values[k]" class="cms-input" @input="changed.add(k)" />
        </label>
        </div>
        <div class="flex gap-2 border-t border-gray-200 pt-4 dark:border-gray-800">
          <button class="cms-btn cms-btn-primary" :disabled="busy" @click="save">{{ t('locale.text.save') }}</button>
          <button v-if="lang !== 'en'" class="cms-btn cms-btn-outline" :disabled="busy || !menu" @click="run(translate)">{{ t('locale.text.translate') }}</button>
        </div>
      </section>
    </div>
  </div>
</template>
