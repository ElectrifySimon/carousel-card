export type Format = '4:5' | '1:1'
export type Anim = 'rise' | 'fade' | 'wipe' | 'blur' | 'none'
export type Slide = { kicker: string; headline: string; sub: string }
export type Effect =
  | 'aurora' | 'mesh' | 'grid' | 'rings' | 'waves' | 'contour' | 'scan' | 'prism' | 'orbit'
  | 'beam' | 'strata' | 'grain' | 'halftone' | 'caustics' | 'chroma' | 'ribbon' | 'eclipse'
  | 'flat'
export type FontId = 'grotesk' | 'playfair' | 'system' | 'mono' | 'inter' | 'bebas' | 'dmserif' | 'archivo' | 'oswald'

export type Content = {
  format: Format
  effect: Effect
  anim: Anim
  slides: Slide[]
  masthead: string
  tagline: string
  font: FontId
  accent: string
  bg: string
  who: string
  where: string
}

export const DIMS: Record<Format, { w: number; h: number }> = {
  '4:5': { w: 1080, h: 1350 },
  '1:1': { w: 1080, h: 1080 },
}

export const EFFECTS: { id: Effect; label: string }[] = [
  { id: 'aurora', label: 'Aurora' },
  { id: 'mesh', label: 'Mesh' },
  { id: 'grid', label: 'Grid' },
  { id: 'rings', label: 'Rings' },
  { id: 'waves', label: 'Waves' },
  { id: 'contour', label: 'Contour' },
  { id: 'scan', label: 'Scanlines' },
  { id: 'prism', label: 'Prism bands' },
  { id: 'orbit', label: 'Orbit' },
  { id: 'beam', label: 'Beam' },
  { id: 'strata', label: 'Strata' },
  { id: 'grain', label: 'Film grain' },
  { id: 'halftone', label: 'Halftone' },
  { id: 'caustics', label: 'Caustics' },
  { id: 'chroma', label: 'Chroma bloom' },
  { id: 'ribbon', label: 'Ribbon' },
  { id: 'eclipse', label: 'Eclipse' },
  { id: 'flat', label: 'Flat' },
]

export const ANIMS: { id: Anim; label: string }[] = [
  { id: 'rise', label: 'Rise and fade' },
  { id: 'fade', label: 'Fade only' },
  { id: 'wipe', label: 'Wipe up' },
  { id: 'blur', label: 'Blur in' },
  { id: 'none', label: 'Static' },
]

export const FONTS: { id: FontId; label: string; stack: string }[] = [
  { id: 'grotesk', label: 'Space Grotesk', stack: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif" },
  { id: 'playfair', label: 'Playfair Display', stack: "'Playfair Display', Georgia, 'Times New Roman', serif" },
  { id: 'system', label: 'System sans', stack: "ui-sans-serif, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" },
  { id: 'mono', label: 'Monospace', stack: "ui-monospace, SFMono-Regular, Menlo, monospace" },
  { id: 'inter', label: 'Inter', stack: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  { id: 'bebas', label: 'Bebas Neue', stack: "'Bebas Neue', 'Archivo', Impact, sans-serif" },
  { id: 'dmserif', label: 'DM Serif Display', stack: "'DM Serif Display', Georgia, serif" },
  { id: 'archivo', label: 'Archivo', stack: "'Archivo', ui-sans-serif, system-ui, sans-serif" },
  { id: 'oswald', label: 'Oswald', stack: "'Oswald', 'Archivo', Impact, sans-serif" },
]

export const PALETTES: { id: string; label: string; accent: string; bg: string }[] = [
  { id: 'electric', label: 'Electric lime', accent: '#cdff4a', bg: '#07080a' },
  { id: 'ice', label: 'Ice cyan', accent: '#5ee8ff', bg: '#060b12' },
  { id: 'ember', label: 'Ember amber', accent: '#ffb45e', bg: '#0d0805' },
  { id: 'orchid', label: 'Orchid violet', accent: '#b48cff', bg: '#0a0712' },
  { id: 'magenta', label: 'Hot magenta', accent: '#ff6fae', bg: '#0d060b' },
  { id: 'graphite', label: 'Graphite on white ink', accent: '#f4f5f3', bg: '#0b0c0e' },
]

export const ACCENTS = ['#cdff4a', '#5ee8ff', '#ffb45e', '#ff6fae', '#b48cff', '#f4f5f3']
export const GROUNDS = ['#07080a', '#101318', '#0a1220', '#140f14', '#0d1410', '#f2f0ea', '#e7ebee']

export const starter: Content = {
  format: '4:5',
  effect: 'aurora',
  anim: 'rise',
  slides: [
    {
      kicker: 'ELECTRIFICATION',
      headline: 'Electrify the use, not the [meter]',
      sub: 'A share of final energy counts fuel burned. A share of useful energy counts the service actually delivered.',
    },
    {
      kicker: 'WHERE THE WASTE SITS',
      headline: 'The same service, for [a fraction of the energy]',
      sub: 'An electric motor or a heat pump delivers the same service with a fraction of the energy that combustion needs.',
    },
    {
      kicker: 'TWO NUMBERS, NOT ONE',
      headline: 'A share alone can flatter a [dirty grid]',
      sub: 'Useful-energy electrification has to be read with the carbon intensity behind it, or a rising share reads as progress while emissions barely move.',
    },
  ],
  masthead: 'THE ENERGY EDIT',
  tagline: 'Electrification · Grids · Planning',
  font: 'grotesk',
  accent: '#cdff4a',
  bg: '#07080a',
  who: 'Simon Benmarraze',
  where: 'IRENA · IITC',
}
