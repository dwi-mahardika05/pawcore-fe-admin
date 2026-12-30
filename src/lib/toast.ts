import { dialog } from './dialog'

export type ToastKind = 'success' | 'error' | 'info'

export function toast(kind: ToastKind, text: string, ms = 4000) {
  dialog().fire({ toast: true, position: 'top-end', icon: kind, titleText: text, timer: ms, timerProgressBar: true, showConfirmButton: false })
}

export const ok = (text: string) => toast('success', text)
export const fail = (e: unknown) => toast('error', e instanceof Error ? e.message : String(e), 6000)
