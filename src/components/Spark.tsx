import { parseSeries, scaleLinear } from '../lib/format'
import { rgba } from '../lib/theme'

type Props = { csv: string; w: number; h: number; accent: string }

export function Spark({ csv, w, h, accent }: Props) {
  const pts = parseSeries(csv)
  if (pts.length < 2) return null
  const vals = pts.map((p) => p.value)
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const pad = 18
  const x = scaleLinear(0, pts.length - 1, pad, w - pad)
  const y = scaleLinear(min, max, h - 6, 6)
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `M${pad},${h} ` + pts.map((p, i) => `L${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ') + ` L${w - pad},${h} Z`
  const last = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sparkFade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="12%" stopColor="#fff" stopOpacity="1" />
          <stop offset="88%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="sparkMask">
          <rect x="0" y="0" width={w} height={h} fill="url(#sparkFade)" />
        </mask>
      </defs>
      <path d={area} fill="url(#sparkFill)" mask="url(#sparkMask)" />
      <path d={line} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(pts.length - 1)} cy={y(last.value)} r="7" fill={accent} />
      <circle cx={x(pts.length - 1)} cy={y(last.value)} r="16" fill={rgba(accent, 0.18)} />
    </svg>
  )
}
