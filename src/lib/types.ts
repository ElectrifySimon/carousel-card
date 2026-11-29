export type Mode = 'bigtext' | 'number' | 'chart'
export type Format = '4:5' | '1:1'
export type Anim = 'type' | 'rise' | 'fade' | 'wipe' | 'blur' | 'none'
export type QrMode = 'off' | 'link' | 'text' | 'image'
export type Slide = { kicker: string; headline: string; sub: string }
export type Effect =
  | 'aurora' | 'mesh' | 'grid' | 'rings' | 'waves' | 'contour' | 'scan' | 'prism' | 'orbit'
  | 'beam' | 'strata' | 'grain' | 'halftone' | 'caustics' | 'chroma' | 'ribbon' | 'eclipse'
  | 'flat'
export type FontId = 'grotesk' | 'playfair' | 'system' | 'mono' | 'inter' | 'bebas' | 'dmserif' | 'archivo' | 'oswald'
export type ChartType = 'line' | 'area' | 'bar'

export type Content = {
  mode: Mode
  format: Format
  effect: Effect
  anim: Anim
  font: FontId
  chartType: ChartType
  qrMode: QrMode
  qrText: string
  qrSrc: string
  accent: string
  bg: string
  kicker: string
  headline: string
  sub: string
  date: string
  who: string
  where: string
  value: number
  unit: string
  takeaway: string
  source: string
  csv: string
  callouts: string
  slides: Slide[]
  masthead: string
  tagline: string
  counter: boolean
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
  { id: 'type', label: 'Type the headline' },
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

export const CHART_TYPES: { id: ChartType; label: string }[] = [
  { id: 'line', label: 'Line' },
  { id: 'area', label: 'Area' },
  { id: 'bar', label: 'Bar' },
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
  mode: 'bigtext',
  format: '4:5',
  effect: 'aurora',
  anim: 'type',
  font: 'grotesk',
  chartType: 'area',
  qrMode: 'off',
  qrText: '',
  qrSrc: '',
  accent: '#cdff4a',
  bg: '#07080a',
  kicker: 'THE NUMBER',
  headline: 'Annual additions',
  sub: 'Concentrated solar, world',
  date: '27 NOV 2026',
  who: 'Simon Benmarraze',
  where: 'IRENA · IITC',
  value: 131,
  unit: 'GW',
  takeaway: 'Concentrated solar capacity added in 2025, a record year',
  source: 'IRENA analysis, 2026',
  csv: '2019,24\n2020,29\n2021,33\n2022,41\n2023,58\n2024,86\n2025,131',
  callouts: '3,Slow start\n6,Record year',
  slides: [
    {
      kicker: 'ELECTRIFICATION',
      headline: 'Electrify the use, not the [meter]',
      sub: 'A share of final energy counts fuel burned. A share of useful energy counts the service actually delivered.',
    },
    {
      kicker: 'THE SAME SERVICE',
      headline: 'One unit of electricity, [three units of heat]',
      sub: 'A heat pump or a motor delivers the same service with a fraction of the input that combustion needs.',
    },
    {
      kicker: 'TWO NUMBERS, NOT ONE',
      headline: 'A share alone can flatter a [dirty grid]',
      sub: 'Useful-energy electrification has to be read with the carbon intensity behind it, or a rising share reads as progress while emissions barely move.',
    },
  ],
  masthead: 'THE ENERGY EDIT',
  tagline: 'Electrification · Grids · Planning',
  counter: true,
}
