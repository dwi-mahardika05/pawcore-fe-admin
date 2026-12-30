import { tr } from '@/i18n'
// Components of the landing page. The server validates the same shape (go-pawcore core/blocks).
export type BlockType = 'content' | 'slider' | 'carousel' | 'gallery' | 'features' | 'cta' | 'text'

export interface BlockItem {
  image?: string
  title?: string
  text?: string
  url?: string
}

export interface Block {
  id: string
  type: BlockType
  title?: string
  text?: string
  button_label?: string
  button_url?: string
  autoplay?: boolean
  items?: BlockItem[]
  doc?: object // type 'content': a Tiptap document
}

export interface Background {
  type: 'none' | 'color' | 'gradient' | 'image'
  color?: string
  color2?: string
  angle?: number
  image?: string
  overlay?: number
  light_text?: boolean
}

export interface Chrome {
  type: 'theme' | 'color' | 'gradient'
  color?: string
  color2?: string
  angle?: number
  opacity: number
  text?: string
  active?: string
  font?: string
  overlay?: boolean
}

export const blockTypes: Record<BlockType, { label: string; hint: string; fields: (keyof BlockItem)[] }> = {
  content: { label: tr('blocks.text.t133'), hint: tr('blocks.text.t134'), fields: [] },
  slider: { label: 'Slider', hint: tr('blocks.text.t135'), fields: ['image', 'title', 'text', 'url'] },
  carousel: { label: 'Carousel', hint: tr('blocks.text.t136'), fields: ['image', 'title', 'text', 'url'] },
  gallery: { label: 'Galeri', hint: 'Grid foto', fields: ['image', 'title'] },
  features: { label: 'Fitur', hint: 'Kartu keunggulan', fields: ['image', 'title', 'text', 'url'] },
  cta: { label: 'Ajakan (CTA)', hint: tr('blocks.text.t137'), fields: [] },
  text: { label: 'Teks', hint: tr('blocks.text.t138'), fields: [] },
}

export const newBlock = (type: BlockType): Block => ({
  id: Math.random().toString(36).slice(2, 10),
  type,
  title: '',
  items: blockTypes[type].fields.length ? [{}] : [],
})

export function parseJSON<T>(raw: string | undefined, fallback: T): T {
  try {
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
