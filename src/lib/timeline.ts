import type { CSSProperties } from 'react'
import type { Anim } from './types'

export const DURATION = 1500

export function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

export function easeOut(v: number) {
  return 1 - Math.pow(1 - clamp01(v), 3)
}

/** Progress of a window [a,b] inside the 0..1 timeline, eased. */
export function step(t: number, a: number, b: number) {
  return easeOut((t - a) / Math.max(0.0001, b - a))
}

/** Fade and rise. `dist` in px, `scale` grows from 1-scale to 1. */
export function rise(t: number, a: number, b: number, dist = 18, scale = 0) {
  const e = step(t, a, b)
  const s = scale ? 1 - scale + scale * e : 1
  return {
    opacity: e,
    transform: `translateY(${(1 - e) * dist}px)${scale ? ` scale(${s})` : ''}`,
  }
}

/** One element's entrance, chosen by the animation preset. */
export function entrance(anim: Anim, t: number, a: number, b: number, dist = 18): CSSProperties {
  const e = step(t, a, b)
  switch (anim) {
    case 'none':
      return {}
    case 'fade':
      return { opacity: e }
    case 'blur':
      return { opacity: e, filter: `blur(${((1 - e) * 12).toFixed(2)}px)` }
    case 'wipe':
      // the element is painted from its bottom edge upward, so the copy rises out of the ground
      return { clipPath: `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0)`, opacity: e > 0 ? 1 : 0 }
    case 'rise':
    default:
      return rise(t, a, b, dist)
  }
}
