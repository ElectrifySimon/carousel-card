import { CardBackdrop } from '../components/CardBackdrop'
import { CountUp } from '../components/CountUp'
import { Spark } from '../components/Spark'
import { QrCode } from '../components/QrCode'
import { parseSeries } from '../lib/format'
import { rise } from '../lib/timeline'
import { themeVars } from '../lib/theme'
import type { Content } from '../lib/types'

export function StatCard({ c, w, h, t }: { c: Content; w: number; h: number; t: number }) {
  const decimals = Number.isInteger(c.value) ? 0 : 1
  const pts = parseSeries(c.csv)
  const first = pts[0]?.value ?? 0
  const raw = first ? ((c.value - first) / Math.abs(first)) * 100 : 0
  const deltaText = Math.abs(raw) >= 100
    ? Math.round(raw).toLocaleString('en-GB')
    : raw.toFixed(1).replace(/\.0$/, '')
  const delta = raw === 0 ? 0 : raw
  // the hero value has to fit 936px of content width at every digit count
  const chars = c.value.toLocaleString('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).length + (c.unit ? c.unit.length * 0.6 : 0)
  const qrValue = c.qrMode === 'link' || c.qrMode === 'text' ? c.qrText : ''
  const lightGround = /^#(f|e)/i.test(c.bg)
  const takeSize = c.takeaway.length <= 55 ? 68 : c.takeaway.length <= 80 ? 60 : c.takeaway.length <= 115 ? 52 : 44
  const valueSize = chars <= 4 ? 252 : chars <= 5 ? 220 : chars <= 6 ? 190 : chars <= 7 ? 164
    : chars <= 8 ? 142 : chars <= 9 ? 124 : chars <= 11 ? 108 : 92
  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h, ...themeVars(c) }}>
      <CardBackdrop w={w} h={h} seed={31} effect={c.effect} accent={c.accent} bg={c.bg} t={t} />
      <div className="frame" />
      <div className="card__top" style={rise(t, 0, 0.18)}>
        <div className="kicker">{c.kicker || 'THE NUMBER'}</div>
        <div className="date-pill">{c.source}</div>
      </div>

      <div className="stat__value" style={{ fontSize: valueSize, ...rise(t, 0.06, 0.4, 22) }}>
        <CountUp value={c.value} decimals={decimals} t={t} />
        {c.unit ? <span className="stat__unit">{" " + c.unit}</span> : null}
      </div>

      <p className="take" style={{ fontSize: takeSize, ...rise(t, 0.34, 0.62) }}>{c.takeaway}</p>

      {delta !== 0 && (
        <div className="delta" style={rise(t, 0.80, 0.88, 8)}>
          <span className="delta__arrow">{delta > 0 ? '▲' : '▼'}</span>
          {deltaText.replace('-', '')}% since {pts[0]?.label}
        </div>
      )}

      <div className="spark" style={rise(t, 0.40, 0.52, 10)}>
        <Spark csv={c.csv} w={w - 144} h={h < w * 1.1 ? 116 : 140} accent={c.accent} t={t} />
      </div>

      <div className="card__foot" style={rise(t, 0.62, 0.84)}>
        <div className="byline">
          <div className="who">{c.who}</div>
          <div className="where">{c.where}</div>
        </div>
        {c.qrMode === 'image' && c.qrSrc ? (
          <div className="car-qr car-qr--image"><img src={c.qrSrc} alt="" /></div>
        ) : qrValue ? (
          <QrCode value={qrValue} size={h < w * 1.1 ? 104 : 124} light={lightGround} />
        ) : null}
      </div>
      <div className="grain" />
    </div>
  )
}
