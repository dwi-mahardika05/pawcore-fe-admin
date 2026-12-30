import Viewer from 'viewerjs'
import 'viewerjs/dist/viewer.css'

/** Full-screen preview with zoom, rotate and previous/next. */
export function preview(images: { url: string; name: string }[], index = 0) {
  const box = document.createElement('div')
  for (const i of images) {
    const img = document.createElement('img')
    img.src = i.url
    img.alt = i.name
    box.appendChild(img)
  }
  const viewer = new Viewer(box, { zIndex: 100010, hidden: () => viewer.destroy() })
  viewer.view(index)
}
