import { useEffect, useRef } from 'react'
import { hexToRgb } from '../lib/theme'
import type { Effect } from '../lib/types'

type Props = { w: number; h: number; seed?: number; effect: Effect; accent: string; bg: string; t?: number }

function mulberry32(a: number) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Painted from the timeline value `t`, never from the wall clock, so the GIF
 * and the preview show the same frames.
 */
export function CardBackdrop({ w, h, seed = 11, effect, accent, bg, t = 1 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const dpr = 2
    cv.width = w * dpr
    cv.height = h * dpr
    const ctx = cv.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const rnd = mulberry32(seed)
    const dots = Array.from({ length: 220 }, () => ({ x: rnd() * w, y: rnd() * h, r: rnd() * 1.5 + 0.4, a: rnd() * 0.3 + 0.05 }))
    const A = hexToRgb(accent)
    const B = hexToRgb(bg)
    const ac = (a: number) => `rgba(${A.r},${A.g},${A.b},${a})`
    const ph = t * Math.PI * 2

    const glow = (x: number, y: number, rad: number, alpha: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
      g.addColorStop(0, ac(alpha))
      g.addColorStop(0.45, ac(alpha * 0.3))
      g.addColorStop(1, ac(0))
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }
    const blob = (x: number, y: number, rad: number, col: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
      g.addColorStop(0, col)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, y, rad, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    if (effect === 'aurora') {
      glow(w * (0.02 + 0.05 * Math.sin(ph)), 0, w * 1.15, 0.24)
      const g2 = ctx.createRadialGradient(w * 1.02, h * 0.95, 0, w * 1.02, h * 0.95, w * 0.85)
      g2.addColorStop(0, 'rgba(86,150,255,0.13)')
      g2.addColorStop(1, 'rgba(86,150,255,0)')
      ctx.fillStyle = g2
      ctx.fillRect(0, 0, w, h)
      for (const d of dots) {
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${d.a * 0.55})`
        ctx.fill()
      }
    }

    if (effect === 'mesh') {
      // real mesh gradient: large soft blobs, blurred together, drifting with t
      ctx.save()
      ctx.filter = `blur(${Math.round(w * 0.06)}px)`
      blob(w * (0.18 + 0.04 * Math.sin(ph)), h * (0.12 + 0.03 * Math.cos(ph)), w * 0.62, ac(0.55))
      blob(w * (0.92 + 0.03 * Math.cos(ph + 1)), h * 0.34, w * 0.55, 'rgba(96,150,255,0.34)')
      blob(w * 0.46, h * (0.92 + 0.03 * Math.sin(ph + 2)), w * 0.7, ac(0.4))
      blob(w * 0.74, h * 0.72, w * 0.36, 'rgba(255,120,180,0.20)')
      blob(w * 0.08, h * 0.78, w * 0.34, 'rgba(120,255,210,0.16)')
      ctx.restore()
      // fine grain over the mesh so it does not band in a GIF palette
      for (const d of dots) {
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r * 0.8, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${d.a * 0.22})`
        ctx.fill()
      }
    }

    if (effect === 'grid') {
      glow(w * 0.2, -h * 0.1, w * 1.0, 0.16)
      ctx.strokeStyle = ac(0.10)
      ctx.lineWidth = 1
      const step = 60
      const off = (t * step) % step
      for (let x = -step; x <= w + step; x += step) {
        ctx.beginPath(); ctx.moveTo(x + off, 0); ctx.lineTo(x + off, h); ctx.stroke()
      }
      for (let y = 0; y <= h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
      }
    }

    if (effect === 'rings') {
      glow(w * 0.5, h * 0.5, w * 0.9, 0.06)
      ctx.save()
      ctx.translate(w * 0.95, h * 0.92)
      for (let i = 0; i < 26; i++) {
        const r = 60 + i * 58 + Math.sin(ph + i * 0.4) * 6
        ctx.beginPath()
        ctx.arc(0, 0, r, 0, Math.PI * 2)
        ctx.strokeStyle = ac(Math.max(0.02, 0.16 - i * 0.005))
        ctx.lineWidth = 1.2
        ctx.stroke()
      }
      ctx.restore()
    }

    if (effect === 'waves') {
      glow(w * 0.5, -h * 0.2, w * 1.2, 0.14)
      for (let i = 0; i < 14; i++) {
        const y0 = (h / 14) * i
        ctx.beginPath()
        for (let x = 0; x <= w; x += 12) {
          const y = y0 + Math.sin(x / 240 + i * 0.7 + ph * 0.6) * (26 + i * 2)
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = ac(Math.max(0.02, 0.10 - i * 0.005))
        ctx.lineWidth = 1.2
        ctx.stroke()
      }
    }

    if (effect === 'contour') {
      // topographic rings: displaced closed curves, drifting slowly
      ctx.lineWidth = 1
      for (let k = 0; k < 26; k++) {
        const rad = 40 + k * 34
        ctx.beginPath()
        for (let a = 0; a <= 360; a += 4) {
          const r = rad * (1 + 0.16 * Math.sin((a * Math.PI) / 180 * 3 + k * 0.35 + ph))
          const x = w * 0.72 + Math.cos((a * Math.PI) / 180) * r * 1.15
          const y = h * 0.38 + Math.sin((a * Math.PI) / 180) * r
          if (a === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.strokeStyle = ac(Math.max(0.02, 0.13 - k * 0.004))
        ctx.stroke()
      }
      glow(w * 0.72, h * 0.38, w * 0.6, 0.10)
    }

    if (effect === 'scan') {
      glow(w * 0.5, h * 0.2, w, 0.10)
      for (let y = 0; y < h; y += 6) {
        ctx.fillStyle = `rgba(255,255,255,${0.022 + 0.012 * Math.sin(y / 90 + ph)})`
        ctx.fillRect(0, y, w, 2)
      }
      // one bright travelling band
      const by = ((t * 1.4) % 1.2) * h - h * 0.1
      const g = ctx.createLinearGradient(0, by - 90, 0, by + 90)
      g.addColorStop(0, ac(0))
      g.addColorStop(0.5, ac(0.16))
      g.addColorStop(1, ac(0))
      ctx.fillStyle = g
      ctx.fillRect(0, by - 90, w, 180)
    }

    if (effect === 'prism') {
      ctx.save()
      ctx.translate(w * 0.5, h * 0.5)
      ctx.rotate(-0.42)
      const bands = ['rgba(255,90,120,0.16)', 'rgba(255,190,90,0.13)', 'rgba(120,255,200,0.12)', 'rgba(110,160,255,0.15)', 'rgba(190,120,255,0.14)']
      for (let i = 0; i < bands.length; i++) {
        const off = ((t * 180 + i * 150) % (w * 1.6)) - w * 0.9
        ctx.fillStyle = bands[i]
        ctx.fillRect(off, -h, w * 0.11, h * 2)
      }
      ctx.restore()
      const vg2 = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.95)
      vg2.addColorStop(0, 'rgba(0,0,0,0)')
      vg2.addColorStop(1, 'rgba(0,0,0,0.55)')
      ctx.fillStyle = vg2
      ctx.fillRect(0, 0, w, h)
    }

    if (effect === 'orbit') {
      glow(w * 0.5, h * 0.45, w * 0.8, 0.08)
      ctx.save()
      ctx.translate(w * 0.5, h * 0.45)
      for (let i = 0; i < 7; i++) {
        const rx = w * (0.20 + i * 0.075)
        const ry = rx * 0.42
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, ry, -0.35 + i * 0.05, 0, Math.PI * 2)
        ctx.strokeStyle = ac(Math.max(0.03, 0.14 - i * 0.014))
        ctx.lineWidth = 1.1
        ctx.stroke()
        const ang = ph + i * 0.9
        const px = Math.cos(ang) * rx
        const py = Math.sin(ang) * ry
        const rot = -0.35 + i * 0.05
        const dx = px * Math.cos(rot) - py * Math.sin(rot)
        const dy = px * Math.sin(rot) + py * Math.cos(rot)
        ctx.beginPath()
        ctx.arc(dx, dy, 2.4, 0, Math.PI * 2)
        ctx.fillStyle = ac(0.85)
        ctx.fill()
      }
      ctx.restore()
    }


    if (effect === 'beam') {
      // one soft light shaft raking across the card
      const cx = w * (0.15 + 0.7 * (0.5 + 0.5 * Math.sin(ph * 0.5)))
      ctx.save()
      ctx.translate(cx, h * 0.45)
      ctx.rotate(-0.38)
      const g = ctx.createLinearGradient(-w * 0.22, 0, w * 0.22, 0)
      g.addColorStop(0, ac(0))
      g.addColorStop(0.45, ac(0.13))
      g.addColorStop(0.5, ac(0.2))
      g.addColorStop(0.55, ac(0.13))
      g.addColorStop(1, ac(0))
      ctx.fillStyle = g
      ctx.fillRect(-w * 0.22, -h, w * 0.44, h * 2)
      ctx.restore()
      glow(w * 0.5, h * 0.1, w * 0.9, 0.08)
    }

    if (effect === 'strata') {
      // sediment bands: thin accent lines with a slow lateral drift
      const n = 22
      for (let i = 0; i < n; i++) {
        const y = ((i + 0.5) / n) * h + Math.sin(ph + i * 0.32) * 10
        const a = 0.09 + 0.16 * Math.pow(Math.abs(Math.sin(i * 0.6 + ph * 0.7)), 2)
        ctx.fillStyle = ac(a)
        ctx.fillRect(0, y, w, 2)
        ctx.fillStyle = ac(0.012)
        ctx.fillRect(0, y + 1.4, w, h / n)
      }
      glow(w * 0.78, h * 0.2, w * 0.7, 0.10)
    }

    if (effect === 'grain') {
      // duotone wash under film grain: the quietest of the set
      glow(w * 0.28, h * 0.22, w * 0.85, 0.13)
      const g2 = ctx.createRadialGradient(w * 0.9, h * 0.88, 0, w * 0.9, h * 0.88, w * 0.7)
      g2.addColorStop(0, 'rgba(90,140,255,0.10)')
      g2.addColorStop(1, 'rgba(90,140,255,0)')
      ctx.fillStyle = g2
      ctx.fillRect(0, 0, w, h)
      const g3 = mulberry32(seed + 7)
      const drift = t * 5
      for (let i = 0; i < 2600; i++) {
        const x = (g3() * w + drift) % w
        const y = (g3() * h + drift * 0.6) % h
        const a = 0.02 + g3() * 0.09
        ctx.fillStyle = g3() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`
        ctx.fillRect(x, y, 1.6, 1.6)
      }
    }

    if (effect === 'halftone') {
      // dot matrix, radius driven by a drifting field, fading down the card
      const step = 34
      const cols = Math.ceil(w / step) + 2
      const rows = Math.ceil(h / step) + 2
      for (let ix = 0; ix < cols; ix++) {
        for (let iy = 0; iy < rows; iy++) {
          const x = ix * step + 10
          const y = iy * step + 10
          const f = 0.5 + 0.5 * Math.sin(x / 210 + ph) * Math.cos(y / 260 - ph * 0.8)
          const fade = 1 - Math.min(1, y / h) * 0.55
          const r = 0.6 + f * 7.4 * fade
          ctx.beginPath()
          ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fillStyle = ac(0.05 + f * 0.16 * fade)
          ctx.fill()
        }
      }
      glow(w * 0.6, h * 0.15, w * 0.8, 0.08)
    }

    if (effect === 'caustics') {
      // overlapping light webs, the look of water on a wall
      glow(w * 0.5, h * 0.35, w, 0.09)
      const sets = [
        { amp: 46, freq: 190, sp: 0.9, a: 0.13 },
        { amp: 30, freq: 260, sp: -0.7, a: 0.10 },
        { amp: 64, freq: 150, sp: 1.3, a: 0.07 },
      ]
      for (let sIdx = 0; sIdx < sets.length; sIdx++) {
        const st = sets[sIdx]
        for (let i = 0; i < 9; i++) {
          ctx.beginPath()
          for (let x = 0; x <= w; x += 10) {
            const y =
              (h / 9) * i +
              Math.sin(x / st.freq + i * 0.6 + ph * st.sp) * st.amp +
              Math.sin(x / (st.freq * 0.45) - ph * st.sp * 1.4) * st.amp * 0.4
            if (x === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.strokeStyle = ac(st.a)
          ctx.lineWidth = 1.3
          ctx.stroke()
        }
      }
    }

    if (effect === 'chroma') {
      // two huge soft blooms drifting apart and back
      ctx.save()
      ctx.filter = `blur(${Math.round(w * 0.09)}px)`
      blob(w * (0.3 + 0.12 * Math.sin(ph)), h * (0.3 + 0.1 * Math.cos(ph)), w * 0.75, ac(0.42))
      blob(w * (0.75 + 0.1 * Math.cos(ph + 1.4)), h * (0.68 + 0.08 * Math.sin(ph + 0.6)), w * 0.8, 'rgba(80,140,255,0.30)')
      blob(w * (0.55 + 0.08 * Math.sin(ph + 2.2)), h * 0.12, w * 0.55, 'rgba(255,150,210,0.14)')
      ctx.restore()
      const g3 = mulberry32(seed + 11)
      for (let i = 0; i < 900; i++) {
        const x = g3() * w
        const y = g3() * h
        ctx.fillStyle = `rgba(255,255,255,${0.01 + g3() * 0.04})`
        ctx.fillRect(x, y, 1.4, 1.4)
      }
    }

    if (effect === 'ribbon') {
      // one thick silk band crossing the card, graded along its width
      glow(w * 0.5, h * 0.5, w * 0.9, 0.07)
      const top = (y: number) => y + Math.sin(y / 150 + ph) * 58
      ctx.beginPath()
      for (let x = -20; x <= w + 20; x += 8) {
        const y = h * 0.30 + Math.sin(x / 300 + ph * 0.8) * 70 - x * 0.10
        if (x <= -20) ctx.moveTo(x, top(y) - 46)
        else ctx.lineTo(x, top(y) - 46)
      }
      for (let x = w + 20; x >= -20; x -= 8) {
        const y = h * 0.30 + Math.sin(x / 300 + ph * 0.8) * 70 - x * 0.10
        ctx.lineTo(x, top(y) + 46)
      }
      ctx.closePath()
      const rg = ctx.createLinearGradient(0, 0, w, h * 0.8)
      rg.addColorStop(0, ac(0.03))
      rg.addColorStop(0.45, ac(0.38))
      rg.addColorStop(0.62, ac(0.82))
      rg.addColorStop(1, ac(0.06))
      ctx.fillStyle = rg
      ctx.fill()
    }

    if (effect === 'eclipse') {
      // dark disc with a thin accent rim: the loudest, most graphic one
      const cx = w * 0.62
      const cy = h * 0.36
      const R = w * 0.42
      glow(cx, cy, w * 0.95, 0.16)
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      const ig = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R)
      ig.addColorStop(0, 'rgba(0,0,0,0.55)')
      ig.addColorStop(1, 'rgba(0,0,0,0.9)')
      ctx.fillStyle = ig
      ctx.fill()
      ctx.restore()
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.strokeStyle = ac(0.55 + 0.2 * Math.sin(ph))
      ctx.lineWidth = 2.2
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx, cy, R + 16 + 4 * Math.sin(ph * 1.5), 0, Math.PI * 2)
      ctx.strokeStyle = ac(0.12)
      ctx.lineWidth = 1
      ctx.stroke()
    }

    if (effect !== 'flat') {
      const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.95)
      vg.addColorStop(0, `rgba(${B.r},${B.g},${B.b},0)`)
      vg.addColorStop(1, 'rgba(0,0,0,0.55)')
      ctx.fillStyle = vg
      ctx.fillRect(0, 0, w, h)
    }
  }, [w, h, seed, effect, accent, bg, t])

  return <canvas ref={ref} className="backdrop" style={{ width: w, height: h }} aria-hidden="true" />
}
