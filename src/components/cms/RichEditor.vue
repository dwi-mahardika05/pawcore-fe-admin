<script setup lang="ts">
import { tr } from '@/i18n'
import { onBeforeUnmount, ref, watch } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import ImagePicker from './ImagePicker.vue'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import TextAlign from '@tiptap/extension-text-align'
import Modal from './Modal.vue'
import { vZoom } from '@/lib/zoom'

// The body is a Tiptap document held here as a JSON string (the page editor converts it to the
// object the backend wants). The backend renders and escapes the HTML from it, so "Pratinjau"
// is close to what visitors get.
const props = defineProps<{ modelValue: string; placeholder?: string }>()
const emit = defineEmits<{ 'update:modelValue': [json: string] }>()

const tab = ref<'write' | 'preview'>('write')
const picking = ref(false)
const imageUrl = ref('')
const imageAlt = ref('')
const linking = ref(false)
const linkUrl = ref('')

const importing = ref(false)
const htmlSource = ref('')

function importHtml() {
  const e = editor.value
  if (!e || !htmlSource.value.trim()) return
  // true = emit update, supaya v-model ikut terisi JSON baru
  e.commands.setContent(htmlSource.value, true)
  htmlSource.value = ''
  importing.value = false
}

function parse(v: string) {
  try {
    return v ? JSON.parse(v) : ''
  } catch {
    return ''
  }
}

const editor = useEditor({
  content: parse(props.modelValue),
  extensions: [
    StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
    Underline,
    Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener noreferrer' } }),
    Image,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Placeholder.configure({ placeholder: props.placeholder ?? 'Mulai menulis…' }),
  ],
  onUpdate: ({ editor }) => emit('update:modelValue', JSON.stringify(editor.getJSON())),
})

// Content replaced from outside (the article finished loading).
watch(
  () => props.modelValue,
  (v) => {
    const e = editor.value
    if (!e) return
    if (JSON.stringify(e.getJSON()) !== v) e.commands.setContent(parse(v), false)
  },
)

onBeforeUnmount(() => editor.value?.destroy())

function openLink() {
  linkUrl.value = (editor.value?.getAttributes('link').href as string | undefined) ?? ''
  linking.value = true
}
function applyLink() {
  const e = editor.value
  if (!e) return
  const url = linkUrl.value.trim()
  if (!url) e.chain().focus().extendMarkRange('link').unsetLink().run()
  else e.chain().focus().extendMarkRange('link').setLink({ href: /^(https?:|mailto:|tel:|\/)/.test(url) ? url : `https://${url}` }).run()
  linking.value = false
}
function openImage() {
  imageUrl.value = ''
  imageAlt.value = ''
  picking.value = true
}
function insertImage() {
  const url = imageUrl.value.trim()
  // The backend drops images whose address is not http(s) or a site path.
  if (!/^(https?:\/\/|\/)/.test(url)) return
  editor.value?.chain().focus().setImage({ src: url, alt: imageAlt.value.trim() }).run()
  picking.value = false
}

const btn = (active: boolean) => [
  'inline-flex size-8 items-center justify-center rounded-md text-sm font-medium transition-colors',
  active ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/20 dark:text-brand-300' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5',
]
</script>

<template>
  <div class="overflow-hidden rounded-[10px] border border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-900">
    <div
      class="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-1.5 dark:border-gray-800 dark:bg-white/3">
      <template v-if="editor && tab === 'write'">
        <button type="button" :title="tr('rich_editor.text.t57')" :class="btn(editor.isActive('bold'))"
          @click="editor.chain().focus().toggleBold().run()"><b>B</b></button>
        <button type="button" :title="tr('rich_editor.text.t58')" :class="btn(editor.isActive('italic'))"
          @click="editor.chain().focus().toggleItalic().run()"><i>I</i></button>
        <button type="button" :title="tr('rich_editor.text.t59')" :class="btn(editor.isActive('underline'))"
          @click="editor.chain().focus().toggleUnderline().run()"><u>U</u></button>
        <button type="button" :title="tr('rich_editor.text.t60')" :class="btn(editor.isActive('strike'))"
          @click="editor.chain().focus().toggleStrike().run()"><s>S</s></button>
        <button type="button" :title="tr('rich_editor.text.t61')" :class="btn(editor.isActive('code'))"
          @click="editor.chain().focus().toggleCode().run()">&lt;/&gt;</button>
        <span class="mx-1 h-5 w-px bg-gray-300 dark:bg-gray-700" />
        <button type="button" :title="tr('rich_editor.text.t62')" :class="btn(editor.isActive('heading', { level: 2 }))"
          @click="editor.chain().focus().toggleHeading({ level: 2 }).run()">H2</button>
        <button type="button" :title="tr('rich_editor.text.t63')" :class="btn(editor.isActive('heading', { level: 3 }))"
          @click="editor.chain().focus().toggleHeading({ level: 3 }).run()">H3</button>
        <button type="button" :title="tr('rich_editor.text.t64')" :class="btn(editor.isActive('heading', { level: 4 }))"
          @click="editor.chain().focus().toggleHeading({ level: 4 }).run()">H4</button>
        <span class="mx-1 h-5 w-px bg-gray-300 dark:bg-gray-700" />
        <button type="button" :title="tr('rich_editor.text.t65')" :class="btn(editor.isActive('bulletList'))"
          @click="editor.chain().focus().toggleBulletList().run()">•</button>
        <button type="button" :title="tr('rich_editor.text.t66')" :class="btn(editor.isActive('orderedList'))"
          @click="editor.chain().focus().toggleOrderedList().run()">1.</button>
        <button type="button" :title="tr('rich_editor.text.t67')" :class="btn(editor.isActive('blockquote'))"
          @click="editor.chain().focus().toggleBlockquote().run()">❝</button>
        <button type="button" :title="tr('rich_editor.text.t68')" :class="btn(editor.isActive('codeBlock'))"
          @click="editor.chain().focus().toggleCodeBlock().run()">{ }</button>
        <button type="button" :title="tr('rich_editor.text.t69')" :class="btn(false)"
          @click="editor.chain().focus().setHorizontalRule().run()">—</button>
        <span class="mx-1 h-5 w-px bg-gray-300 dark:bg-gray-700" />
        <button type="button" :title="tr('rich_editor.text.t70')" :class="btn(editor.isActive({ textAlign: 'left' }))"
          @click="editor.chain().focus().setTextAlign('left').run()">⇤</button>
        <button type="button" :title="tr('rich_editor.text.t71')" :class="btn(editor.isActive({ textAlign: 'center' }))"
          @click="editor.chain().focus().setTextAlign('center').run()">↔</button>
        <button type="button" :title="tr('rich_editor.text.t72')" :class="btn(editor.isActive({ textAlign: 'right' }))"
          @click="editor.chain().focus().setTextAlign('right').run()">⇥</button>
        <span class="mx-1 h-5 w-px bg-gray-300 dark:bg-gray-700" />
        <button type="button" :title="tr('rich_editor.text.t73')" :class="btn(editor.isActive('link'))" @click="openLink">🔗</button>
        <button type="button" :title="tr('rich_editor.text.t74')" :class="btn(false)" @click="openImage">🖼</button>
        <span class="mx-1 h-5 w-px bg-gray-300 dark:bg-gray-700" />
        <button type="button" :title="tr('rich_editor.text.t75')" :class="btn(false)" :disabled="!editor.can().undo()"
          @click="editor.chain().focus().undo().run()">↶</button>
        <button type="button" :title="tr('rich_editor.text.t76')" :class="btn(false)" :disabled="!editor.can().redo()"
          @click="editor.chain().focus().redo().run()">↷</button>
      </template>
      <div class="ms-auto flex gap-1 text-xs">
        <button type="button"
          :class="['rounded-md px-3 py-1.5 font-medium', tab === 'write' ? 'bg-white shadow-theme-xs dark:bg-gray-800' : 'text-gray-500']"
          @click="tab = 'write'">{{ tr('rich_editor.text.t77') }}</button>
        <button type="button"
          :class="['rounded-md px-3 py-1.5 font-medium', tab === 'preview' ? 'bg-white shadow-theme-xs dark:bg-gray-800' : 'text-gray-500']"
          @click="tab = 'preview'">{{ tr('rich_editor.text.t78') }}</button>
        <button type="button" :title="tr('rich_editor.text.t79')" :class="btn(false)" @click="importing = true">&lt;html&gt;</button>
      </div>
    </div>

    <EditorContent v-show="tab === 'write'" :editor="editor" />
    <div v-if="tab === 'preview'" v-zoom class="preview-body tiptap min-h-80" v-html="editor?.getHTML()" />

    <Modal v-if="picking" :title="tr('rich_editor.text.t74')" @close="picking = false">
      <div class="space-y-4">
        <div>
          <label class="cms-label" for="rte-img">{{ tr('rich_editor.text.t81') }}</label>
          <input id="rte-img" v-model="imageUrl" class="cms-input" type="url" placeholder="https://contoh.com/gambar.jpg" @keydown.enter.prevent="insertImage" />
          <div class="mt-2"><ImagePicker @picked="imageUrl = $event" /></div>
        </div>
        <div>
          <label class="cms-label" for="rte-alt">{{ tr('rich_editor.text.t82') }}</label>
          <input id="rte-alt" v-model="imageAlt" class="cms-input" maxlength="200" :placeholder="tr('rich_editor.text.t83')" @keydown.enter.prevent="insertImage" />
          <p class="cms-hint">{{ tr('rich_editor.text.t84') }}</p>
        </div>
      </div>
      <template #footer>
        <button class="cms-btn cms-btn-outline" @click="picking = false">{{ tr('confirm_host.text.t42') }}</button>
        <button class="cms-btn cms-btn-primary" :disabled="!/^(https?:\/\/|\/)/.test(imageUrl.trim())" @click="insertImage">{{ tr('rich_editor.text.t85') }}</button>
      </template>
    </Modal>
    <Modal v-if="linking" :title="tr('rich_editor.text.t73')" @close="linking = false">
      <label class="cms-label" for="rte-link">{{ tr('rich_editor.text.t86') }}</label>
      <input id="rte-link" v-model="linkUrl" class="cms-input" placeholder="https://contoh.com"
        @keydown.enter.prevent="applyLink" />
      <p class="cms-hint">{{ tr('rich_editor.text.t87') }}</p>
      <template #footer>
        <button class="cms-btn cms-btn-outline" @click="linking = false">{{ tr('confirm_host.text.t42') }}</button>
        <button class="cms-btn cms-btn-primary" @click="applyLink">{{ tr('rich_editor.text.t88') }}</button>
      </template>
    </Modal>
    <Modal v-if="importing" :title="tr('rich_editor.text.t79')" @close="importing = false">
      <label class="cms-label" for="rte-html">{{ tr('rich_editor.text.t89') }}</label>
      <textarea id="rte-html" v-model="htmlSource" rows="12" class="cms-input font-mono text-xs"
        :placeholder="tr('rich_editor.text.t90')" />
      <p class="cms-hint">{{ tr('rich_editor.text.t91') }}</p>
      <template #footer>
        <button class="cms-btn cms-btn-outline" @click="importing = false">{{ tr('confirm_host.text.t42') }}</button>
        <button class="cms-btn cms-btn-primary" @click="importHtml">{{ tr('rich_editor.text.t92') }}</button>
      </template>
    </Modal>
  </div>
</template>
