export interface Entry {
  key: string
  name: string
  folder: boolean
  size: number
  modified: string
  publicUrl: string
}

export interface Listing {
  items: { key: string; size: number; is_prefix?: boolean; last_modified: string; public_url?: string }[]
  total_pages: number
}

export const isImage = (name: string) => /\.(jpe?g|png|gif|webp|ico|svg|avif)$/i.test(name)

export const toEntries = (data: Listing, prefix: string): Entry[] =>
  data.items
    .filter((r) => !r.key.endsWith('/.keep'))
    .map((r) => ({
      key: r.key,
      folder: Boolean(r.is_prefix),
      name: r.key.slice(prefix.length).replace(/\/$/, ''),
      size: r.size,
      modified: r.is_prefix ? '' : r.last_modified, // folders have no date
      publicUrl: r.public_url ?? '',
    }))

export const fileSize = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`)
