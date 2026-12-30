<script setup lang="ts">
import { tr } from '@/i18n'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const model = defineModel<string>({ default: '' }) // "lat,lng"
const el = ref<HTMLElement | null>(null)
let map: L.Map | undefined
let marker: L.CircleMarker | undefined

const parse = (v: string): [number, number] | null => {
  const [a, b] = v.split(',').map(Number)
  return v.includes(',') && Number.isFinite(a) && Number.isFinite(b) ? [a, b] : null
}

function draw() {
  marker?.remove()
  const at = parse(model.value)
  if (at && map) marker = L.circleMarker(at, { radius: 9 }).addTo(map)
}

onMounted(() => {
  const at = parse(model.value)
  map = L.map(el.value!).setView(at ?? [-2.5, 118], at ? 15 : 4)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap', referrerPolicy: 'strict-origin-when-cross-origin' }).addTo(map)
  map.on('click', (e) => {
    const p = e.latlng.wrap()
    model.value = `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`
  })
  draw()
})
watch(model, draw)
onBeforeUnmount(() => map?.remove())
</script>

<template>
  <div>
    <div ref="el" class="isolate h-72 rounded-xl" />
    <input v-model.trim="model" class="cms-input mt-2" :placeholder="tr('location_picker.text.t53')" :aria-label="tr('location_picker.text.t54')" />
  </div>
</template>
