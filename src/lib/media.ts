import { tr } from '@/i18n'
import { api } from './api'

/** Uploads an image to the public bucket and returns its permanent address (no presigned URL). */
export async function uploadImage(file: File): Promise<string> {
  if (file.size > 10 * 1024 * 1024) throw new Error(tr('media.text.t140'))
  const form = new FormData()
  form.append('file', file)
  return (await api.upload<{ url: string }>('/media', form)).url
}
