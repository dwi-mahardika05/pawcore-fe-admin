import { tr } from '@/i18n'
import { dialog } from './dialog'

/** await confirmDialog({...}) -> true when the user confirms. */
export async function confirmDialog(o: { title: string; text?: string; action?: string; danger?: boolean }): Promise<boolean> {
  const result = await dialog().fire({
    icon: o.danger ? 'warning' : 'question',
    titleText: o.title,
    text: o.text,
    showCancelButton: true,
    confirmButtonText: o.action ?? tr('common.text.yes'),
    cancelButtonText: tr('common.text.cancel'),
    confirmButtonColor: o.danger ? '#d92d20' : '#465fff',
  })
  return result.isConfirmed
}
