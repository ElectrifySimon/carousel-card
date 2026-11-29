import type { CSSProperties } from 'react'
import { FONTS, type Content } from './types'

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '')
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(v.slice(0, 6), 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r},${g},${b},${alpha})`
}

/** WCAG relative luminance, 0 = black, 1 = white. */
export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex)
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

export function contrast(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  const hi = Math.max(la, lb)
  const lo = Math.min(la, lb)
  return (hi + 0.05) / (lo + 0.05)
}

/** Text colours that hold on the chosen ground, light or dark. */
export function inkSet(bg: string) {
  const light = luminance(bg) > 0.42
  return light
    ? { ink: '#101310', ink2: '#3f4640', line: 'rgba(0,0,0,0.18)', scrim: 'rgba(255,255,255,0.55)' }
    : { ink: '#f7f8f6', ink2: '#a8aeb6', line: 'rgba(255,255,255,0.16)', scrim: 'rgba(0,0,0,0.35)' }
}

/** Black or white, whichever reads on the accent fill. */
export function onAccent(accent: string): string {
  return contrast(accent, '#0a0c0e') >= contrast(accent, '#ffffff') ? '#0a0c0e' : '#ffffff'
}

export function themeVars(c: Pick<Content, 'accent' | 'bg' | 'font'>): CSSProperties {
  const stack = FONTS.find((f) => f.id === c.font)?.stack ?? FONTS[0].stack
  const ink = inkSet(c.bg)
  // the accent is a fill colour; as text it needs 3:1 against the ground
  const accentText = contrast(c.accent, c.bg) >= 3 ? c.accent : ink.ink
  const vars: Record<string, string> = {
    '--font-display': stack,
    '--accent': c.accent,
    '--bg': c.bg,
    '--ink': ink.ink,
    '--ink-2': ink.ink2,
    '--line-2': ink.line,
    '--on-accent': onAccent(c.accent),
    '--accent-text': accentText,
    '--accent-06': rgba(c.accent, 0.06),
    '--accent-07': rgba(c.accent, 0.07),
    '--accent-18': rgba(c.accent, 0.18),
    '--accent-28': rgba(c.accent, 0.28),
    '--accent-35': rgba(c.accent, 0.35),
    '--accent-45': rgba(c.accent, 0.45),
    '--accent-50': rgba(c.accent, 0.5),
  }
  return vars as CSSProperties
}
