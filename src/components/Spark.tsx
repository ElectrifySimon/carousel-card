import { parseSeries, scaleLinear } from '../lib/format'
import { rgba } from '../lib/theme'

type Props = { csv: string; w: number; h: number; accent: string; t?: number }

/** Where the sparkline draws, on the card timeline. */
export const SPARK_FROM = 0.44
export const SPARK_TO = 0.8

export function Spark({ csv, w, h, accent, t = 1 }: Props) {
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

  // the line is drawn by dashing the path with its own length, and the dot rides
  // the tip of the drawn segment so it always sits on the line
  const p = Math.max(0, Math.min(1, (t - SPARK_FROM) / (SPARK_TO - SPARK_FROM)))
  const k = p * (pts.length - 1)
  const i0 = Math.floor(k)
  const i1 = Math.min(pts.length - 1, i0 + 1)
  const f = k - i0
  const tipX = x(i0) + (x(i1) - x(i0)) * f
  const tipY = y(vals[i0]) + (y(vals[i1]) - y(vals[i0])) * f
  const tipR = p >= 1 ? 7 : 6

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
        <clipPath id="sparkClip">
          <rect x="0" y="0" width={pad + p * (w - 2 * pad)} height={h} />
        </clipPath>
      </defs>
      <path d={area} fill="url(#sparkFill)" mask="url(#sparkMask)" clipPath="url(#sparkClip)" />
      <path
        d={line}
        fill="none"
        stroke={accent}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - p}
      />
      {p > 0 && (
        <>
          <circle cx={tipX} cy={tipY} r={tipR} fill={accent} />
          <circle cx={tipX} cy={tipY} r={tipR + 9} fill={rgba(accent, 0.18)} />
        </>
      )}
    </svg>
  )
}
