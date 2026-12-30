// Landing colour themes, named after palettes on figma.com/resource-library/website-color-schemes.
// The article shows them as pictures only, so the hex values here are our own reading of them.
// Order: id, name, page, card, line, text, soft text, link, link hover, tint, accent, button, button text, footer, footer text
const rows = [
  ['default', 'Bawaan', '#f3f6f8', '#ffffff', '#dde4ea', '#0e1b2b', '#3a4a5c', '#0b6e6e', '#085454', '#d7efee', '#ffc857', '#0e1b2b', '#ffffff', '#0e1b2b', '#ffffff'],
  ['ink-wash', 'Ink Wash', '#f4f4f4', '#ffffff', '#d9d9d9', '#1f1f1f', '#4a4a4a', '#333333', '#000000', '#e8e8e8', '#b5b5b5', '#2b2b2b', '#ffffff', '#1f1f1f', '#f4f4f4'],
  ['neutral-elegance', 'Neutral Elegance', '#f5f1eb', '#fffdf9', '#e2d9cc', '#3b302a', '#5f5148', '#7a5c43', '#59422f', '#ece3d6', '#c8ad8d', '#5c4535', '#ffffff', '#3b302a', '#f5f1eb'],
  ['jade-pebble', 'Jade Pebble', '#eef4f1', '#ffffff', '#d3e2db', '#17332d', '#3f5a53', '#1f6f5c', '#145042', '#d6ebe3', '#9fd3c0', '#1f5f50', '#ffffff', '#17332d', '#eef4f1'],
  ['woodland', 'Woodland', '#f4f1e8', '#fffdf6', '#e0d9c6', '#33291f', '#594c3d', '#5d6b1f', '#444e16', '#e9ecc9', '#c5d94a', '#4a3a2a', '#ffffff', '#33291f', '#f4f1e8'],
  ['vichy', 'Vichy', '#f2f4f5', '#ffffff', '#dbe1e3', '#22303a', '#4a5a65', '#0f766e', '#0b5a54', '#d5f0ed', '#2dd4bf', '#0f766e', '#ffffff', '#22303a', '#f2f4f5'],
  ['amber-walnut', 'Amber Walnut', '#f8f1e7', '#fffaf3', '#ead9c3', '#3a2414', '#64442c', '#9a4f12', '#743a0b', '#f6e2c8', '#e0a13c', '#8a4513', '#ffffff', '#3a2414', '#f8f1e7'],
  ['rose-quartz', 'Rose Quartz', '#fbf0f2', '#ffffff', '#f0d6dc', '#43121f', '#6b3442', '#9d1c43', '#741431', '#f8dde4', '#f2a7b8', '#8b1a3b', '#ffffff', '#43121f', '#fbf0f2'],
  ['freshly-squeezed', 'Freshly Squeezed', '#fff8ea', '#ffffff', '#f6e2b8', '#3d2a08', '#66501f', '#b04a00', '#883900', '#ffe9c2', '#ffc531', '#b04a00', '#ffffff', '#3d2a08', '#fff8ea'],
  ['arctic', 'Arctic Reflection', '#eef4f8', '#ffffff', '#d5e2ec', '#10283c', '#3b566d', '#1e5b8a', '#154366', '#d9e9f5', '#8cbcdc', '#1e4e76', '#ffffff', '#10283c', '#eef4f8'],
  ['sapphire', 'Sapphire Nightfall', '#0b1730', '#132443', '#253c66', '#eaf1ff', '#b8c8e6', '#8ab4ff', '#b3cdff', '#1b3360', '#5b8def', '#8ab4ff', '#0b1730', '#070f21', '#dbe6fb'],
  ['lapis-velvet', 'Lapis Velvet', '#17142b', '#221d3d', '#3a325f', '#f1ecfa', '#c9c0e2', '#d3b8ff', '#e6d6ff', '#332a57', '#d9c7a7', '#d9c7a7', '#17142b', '#100e1f', '#e8e0f5'],
  ['inked', 'Inked', '#101214', '#1a1d20', '#30353a', '#f2f4f5', '#c2c9cf', '#2dd4bf', '#5eead4', '#12332f', '#2dd4bf', '#2dd4bf', '#06201c', '#08090a', '#e4e8ea'],
  ['urban-nocturne', 'Urban Nocturne', '#141414', '#1f1f1f', '#383838', '#f5f5f5', '#c7c7c7', '#b7ee3c', '#d0ff6b', '#2b3511', '#b7ee3c', '#b7ee3c', '#161a08', '#0a0a0a', '#e8e8e8'],
] as const

const keys = ['id', 'name', 'page', 'card', 'line', 'ink', 'soft', 'brand', 'brandDark', 'brandLight', 'mark', 'btn', 'btnFg', 'foot', 'footFg'] as const
export type Theme = Record<(typeof keys)[number], string>
export const themes: Theme[] = rows.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i]])) as Theme)
export const findTheme = (id: string | undefined) => themes.find((t) => t.id === id) ?? themes[0]!
