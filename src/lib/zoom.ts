import mediumZoom from 'medium-zoom'
import type { Directive } from 'vue'

// v-zoom on an <img> makes it zoomable on click; v-zoom on a container zooms every <img> inside
// it (use this for rich text, where images come and go).
const zooms = new WeakMap<HTMLElement, ReturnType<typeof mediumZoom>>()

function attach(el: HTMLElement) {
  zooms.get(el)?.detach()
  const zoom = mediumZoom({ background: 'rgba(12,17,29,.92)', margin: 24 })
  const imgs = el.tagName === 'IMG' ? [el as HTMLImageElement] : Array.from(el.querySelectorAll('img'))
  zoom.attach(...imgs)
  zooms.set(el, zoom)
}

export const vZoom: Directive<HTMLElement> = {
  mounted(el) {
    attach(el)
  },
  updated(el) {
    attach(el)
  },
  unmounted(el) {
    zooms.get(el)?.detach()
    zooms.get(el)?.close()
    zooms.delete(el)
  },
}
