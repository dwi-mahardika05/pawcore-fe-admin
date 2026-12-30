// Google Fonts offered in the panel. Any other family name can be typed in.
export const textFonts = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Nunito', 'Raleway', 'Work Sans', 'DM Sans',
  'Plus Jakarta Sans', 'Outfit', 'Manrope', 'Rubik', 'Quicksand', 'Karla', 'Figtree', 'Lexend', 'Space Grotesk',
  'Bricolage Grotesque', 'Josefin Sans', 'Comfortaa', 'Fredoka',
  'Lora', 'Merriweather', 'Libre Baskerville', 'EB Garamond', 'Source Serif 4', 'Crimson Text', 'Fraunces',
]
// Decorative fonts are hard to read in long text, so they are used for headings only.
export const headingFonts = ['Playfair Display', 'Cormorant Garamond', 'Oswald', 'Bebas Neue', 'Caveat', 'Pacifico']

// values saved before fonts were picked by family name
const legacy: Record<string, string> = { bricolage: 'Bricolage Grotesque', inter: 'Inter', jakarta: 'Plus Jakarta Sans', nunito: 'Nunito', lora: 'Lora', playfair: 'Playfair Display' }

export const familyName = (value: string | undefined) => {
  const v = (value ?? '').trim()
  const name = legacy[v] ?? v
  return /^[A-Za-z0-9][A-Za-z0-9 ]{0,59}$/.test(name) ? name : 'Bricolage Grotesque'
}

// Two requests: the plain one always works, the weighted one fails for families lacking a weight.
export const googleFontUrls = (name: string) => {
  const family = encodeURIComponent(name).replace(/%20/g, '+')
  return ['', ':wght@400;600;700'].map((w) => `https://fonts.googleapis.com/css2?family=${family}${w}&display=swap`)
}
