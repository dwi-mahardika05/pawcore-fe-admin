<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, RouterLink, useRoute, useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import ImageField from '@/components/cms/ImageField.vue'
import RichEditor from '@/components/cms/RichEditor.vue'
import SeoFields from '@/components/cms/SeoFields.vue'
import BlocksEditor from '@/components/cms/BlocksEditor.vue'
import type { Block } from '@/lib/blocks'
import { api, ApiError } from '@/lib/api'
import { confirmDialog } from '@/lib/confirm'
import { slugify } from '@/lib/format'
import { fail, ok } from '@/lib/toast'
import type { Page } from '@/lib/types'

const route = useRoute()
const router = useRouter()
const id = computed(() => (route.params.id as string | undefined) ?? '')
const isNew = computed(() => !id.value)
const kind = route.path.startsWith('/articles') ? 'article' : 'page'
const base = kind === 'article' ? '/articles' : '/pages'

// The main form is written in the default language; other languages are optional tabs.
interface Translation {
  title: string
  excerpt: string
  content_json: string
  blocks: Block[]
  seo_title: string
  seo_description: string
}
const languages = ref<{ code: string; name: string; is_default: boolean }[]>([])
const translations = reactive<Record<string, Translation>>({})
const lang = ref('')
const current = computed(() => translations[lang.value])
const main = computed(() => languages.value.find((l) => l.is_default))
const unused = computed(() => languages.value.filter((l) => !l.is_default && !translations[l.code]))
const nameOf = (code: string) => languages.value.find((l) => l.code === code)?.name ?? code

function addLanguage(event: Event) {
  const select = event.target as HTMLSelectElement
  const code = select.value
  select.value = ''
  if (!code) return
  // start from the main content, ready to be rewritten
  translations[code] = {
    title: form.title, excerpt: form.excerpt, content_json: form.content_json,
    blocks: JSON.parse(JSON.stringify(blocks.value)) as Block[],
    seo_title: form.seo.title, seo_description: form.seo.description,
  }
  lang.value = code
  touch()
}

async function removeLanguage(code: string) {
  if (!(await confirmDialog({ title: tr('article.text.remove_language'), danger: true }))) return
  delete translations[code]
  lang.value = ''
  touch()
}

const EMPTY_DOC = '{"type":"doc","content":[]}'

const form = reactive({
  title: '', slug: '', content_json: EMPTY_DOC, status: 'draft' as Page['status'],
  excerpt: '', cover: '',
  seo: { title: '', description: '', keywords: '', canonical_url: '', og_image: '', noindex: false },
})
const blocks = ref<Block[]>([])
const slugTouched = ref(false)
const saving = ref(false)
const loading = ref(!isNew.value)
const dirty = ref(false)
const tab = ref<'content' | 'blocks' | 'seo'>('content')

onMounted(async () => {
  try {
    languages.value = await api.get('/public/i18n')
    if (!isNew.value) {
      const p = await api.get<Page & { excerpt: string; cover: string; translations?: Record<string, any> }>(`/pages/${id.value}`)
      for (const [code, t] of Object.entries(p.translations ?? {})) {
        translations[code] = {
          title: t.title ?? '', excerpt: t.excerpt ?? '', blocks: t.blocks ?? [],
          content_json: t.content_json ? JSON.stringify(t.content_json) : EMPTY_DOC,
          seo_title: t.seo_title ?? '', seo_description: t.seo_description ?? '',
        }
      }
      Object.assign(form, { title: p.title, slug: p.slug, content_json: p.content_json ? JSON.stringify(p.content_json) : EMPTY_DOC, status: p.status, excerpt: p.excerpt ?? '', cover: p.cover ?? '', seo: { ...p.seo } })
      blocks.value = p.blocks ?? []
      slugTouched.value = true
    }
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
    setTimeout(() => (dirty.value = false), 0)
  }
})

const touch = () => (dirty.value = true)
watch(blocks, touch, { deep: true })
watch(translations, touch, { deep: true })

async function save() {
  if (!form.title.trim()) return fail(new Error(tr('page_edit.text.t268')))
  saving.value = true
  try {
    // The backend wants the Tiptap document as a JSON object, not as a string.
    const translated = Object.fromEntries(
      Object.entries(translations).map(([code, t]) => [code, { ...t, content_json: JSON.parse(t.content_json) as unknown }]),
    )
    const body = { ...form, kind, translations: translated, blocks: blocks.value, content_json: JSON.parse(form.content_json) as Record<string, unknown> }
    const p = isNew.value ? await api.post<Page>('/pages', body) : await api.put<Page>(`/pages/${id.value}`, body)
    ok(tr('page_edit.text.t269'))
    dirty.value = false
    if (isNew.value) await router.replace(`${base}/${p.id}`)
  } catch (e) {
    if (e instanceof ApiError && e.code === 'slug_taken') fail(new Error(tr('page_edit.text.t270')))
    else fail(e)
  } finally {
    saving.value = false
  }
}

onBeforeRouteLeave(() => (dirty.value ? confirmDialog({ title: tr('page_edit.text.t271'), text: tr('page_edit.text.t272'), action: 'Tinggalkan', danger: true }) : true))
</script>

<template>
  <AdminLayout>
    <div class="pb-24">
    <PageHeader floating :title="kind === 'article' ? tr(isNew ? 'article.text.new' : 'article.text.edit') : tr(isNew ? 'index.text.t146' : 'index.text.t147')">
      <RouterLink :to="base" class="cms-btn cms-btn-outline">{{ tr('page_edit.text.t273') }}</RouterLink>
      <button class="cms-btn cms-btn-primary" :disabled="saving || loading" @click="save">{{ tr('rich_editor.text.t88') }}</button>
    </PageHeader>
    <p v-if="loading" class="py-12 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
    <div v-else class="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <div class="min-w-0 space-y-6">
        <div v-if="languages.length > 1" class="flex flex-wrap items-center gap-2">
          <button class="cms-btn" :class="!current ? 'cms-btn-primary' : 'cms-btn-outline'" @click="lang = ''">{{ main?.name }}</button>
          <span v-for="(_, code) in translations" :key="code" class="cms-btn" :class="lang === code ? 'cms-btn-primary' : 'cms-btn-outline'">
            <button @click="lang = String(code)">{{ nameOf(String(code)) }}</button>
            <button :aria-label="tr('article.text.remove_language')" @click="removeLanguage(String(code))">×</button>
          </span>
          <select v-if="unused.length" class="cms-input w-52" @change="addLanguage">
            <option value="">+ {{ tr('locale.list.add') }}</option>
            <option v-for="l in unused" :key="l.code" :value="l.code">{{ l.name }}</option>
          </select>
        </div>
        <div v-if="current" :key="lang" class="space-y-5">
          <label class="block"><span class="cms-label">{{ tr('blocks_editor.text.t3') }}</span><input v-model="current.title" class="cms-input" maxlength="255" /></label>
          <label v-if="kind === 'article'" class="block"><span class="cms-label">{{ tr('article.text.excerpt') }}</span><textarea v-model="current.excerpt" class="cms-input h-auto" rows="3" maxlength="500" /></label>
          <div><span class="cms-label">{{ tr('page_edit.text.t278') }}</span><RichEditor v-model="current.content_json" /></div>
          <div class="cms-card"><BlocksEditor v-model="current.blocks" /></div>
          <label class="block"><span class="cms-label">{{ tr('seo_fields.text.t96') }}</span><input v-model="current.seo_title" class="cms-input" maxlength="255" /></label>
          <label class="block"><span class="cms-label">{{ tr('seo_fields.text.t99') }}</span><textarea v-model="current.seo_description" class="cms-input h-auto" rows="2" maxlength="320" /></label>
        </div>
        <div v-show="!current" class="space-y-6">
        <div class="flex gap-1 border-b border-gray-200 dark:border-gray-800" role="tablist">
          <button :class="['border-b-2 px-4 py-2 text-sm font-medium', tab === 'content' ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500']" @click="tab = 'content'">{{ tr('page_edit.text.t274') }}</button>
          <button :class="['border-b-2 px-4 py-2 text-sm font-medium', tab === 'blocks' ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500']" @click="tab = 'blocks'">{{ tr('page_edit.text.t275') }}</button>
          <button :class="['border-b-2 px-4 py-2 text-sm font-medium', tab === 'seo' ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500']" @click="tab = 'seo'">SEO</button>
        </div>
        <div v-show="tab === 'content'" class="space-y-5">
          <div><label class="cms-label" for="pt">{{ tr('blocks_editor.text.t3') }}</label><input id="pt" v-model="form.title" class="cms-input h-12 text-lg font-medium" maxlength="255" @input="(isNew && !slugTouched && (form.slug = slugify(form.title))), touch()" /></div>
          <div>
            <label class="cms-label" for="ps">{{ tr('page_edit.text.t276') }}</label>
            <div class="flex items-center gap-2"><span class="text-sm text-gray-500">/</span><input id="ps" v-model="form.slug" class="cms-input" maxlength="160" :placeholder="tr('page_edit.text.t277')" @input="(slugTouched = true), touch()" /></div>
          </div>
          <div><span class="cms-label">{{ tr('page_edit.text.t278') }}</span><RichEditor v-model="form.content_json" @update:model-value="touch" /></div>
        </div>
        <div v-show="tab === 'blocks'" class="cms-card"><BlocksEditor v-model="blocks" /></div>
        <div v-show="tab === 'seo'" class="cms-card"><SeoFields v-model="form.seo" :fallback-title="form.title" fallback-description="" :path="`${kind === 'article' ? '/artikel' : ''}/${form.slug || '…'}`" @update:model-value="touch" /></div>
        </div>
      </div>
      <aside class="cms-card h-fit space-y-4">
        <h2 class="font-semibold text-gray-800 dark:text-white/90">{{ tr('page_edit.text.t279') }}</h2>
        <div>
          <label class="cms-label" for="pst">{{ tr('page_edit.text.t280') }}</label>
          <select id="pst" v-model="form.status" class="cms-input" @change="touch"><option value="draft">{{ tr('status_badge.text.t110') }}</option><option value="published">{{ tr('status_badge.text.t109') }}</option></select>
        </div>
        <template v-if="kind === 'article'">
          <ImageField v-model="form.cover" :label="tr('article.text.cover')" @update:model-value="touch" />
          <label class="block"><span class="cms-label">{{ tr('article.text.excerpt') }}</span><textarea v-model="form.excerpt" class="cms-input h-auto" rows="4" maxlength="500" @input="touch" /></label>
        </template>
      </aside>
    </div>
    </div>
  </AdminLayout>
</template>
