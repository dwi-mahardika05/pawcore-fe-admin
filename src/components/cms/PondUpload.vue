<script setup lang="ts">
import { tr } from '@/i18n'
import vueFilePond from 'vue-filepond'
import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type'
import FilePondPluginFileValidateSize from 'filepond-plugin-file-validate-size'
import FilePondPluginImagePreview from 'filepond-plugin-image-preview'
import 'filepond/dist/filepond.min.css'
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.min.css'
import { ref } from 'vue'
import { fail } from '@/lib/toast'

const FilePond = vueFilePond(FilePondPluginFileValidateType, FilePondPluginFileValidateSize, FilePondPluginImagePreview)

const props = defineProps<{
  upload: (file: File) => Promise<unknown>
  multiple?: boolean
  accept?: string
  maxSize: string
}>()
const emit = defineEmits<{ done: [] }>()
const pond = ref<{ removeFile: (id: string) => void } | null>(null)

const server = {
  process: (
    _field: string,
    file: unknown,
    _meta: unknown,
    load: (id: string) => void,
    error: (message: string) => void,
    progress: (computable: boolean, loaded: number, total: number) => void,
    abort: () => void,
  ) => {
    progress(false, 0, 0) // fetch reports no upload progress
    props.upload(file as File).then(
      () => load((file as File).name),
      (e) => {
        fail(e)
        error(tr('pond_upload.text.t56'))
      },
    )
    // The request itself cannot be cancelled; this only clears the item.
    return { abort }
  },
}

// Successful files leave the list so the next ones can be dropped; failed ones stay for a retry.
function processed(err: unknown, item: { id: string }) {
  if (err) return
  setTimeout(() => pond.value?.removeFile(item.id), 1500)
  emit('done')
}
</script>

<template>
  <FilePond
    ref="pond"
    :server="server"
    :allow-multiple="multiple"
    :max-parallel-uploads="1"
    :allow-revert="false"
    :accepted-file-types="accept"
    :max-file-size="maxSize"
    :credits="false"
    :label-idle="tr('upload.text.u0')"
    label-file-processing="Mengunggah"
    label-file-processing-complete="Selesai"
    label-file-processing-error="Gagal"
    :label-tap-to-retry="tr('upload.text.u1')"
    :label-tap-to-cancel="tr('upload.text.u2')"
    label-max-file-size-exceeded="File terlalu besar"
    label-max-file-size="Maksimal {filesize}"
    :label-file-type-not-allowed="tr('upload.text.u3')"
    @processfile="processed"
  />
</template>
