import { useState } from 'react'
import { CardBackdrop } from '../components/CardBackdrop'
import { EChart, calloutAt, type Anchor } from '../components/EChart'
import { parseCallouts, parseSeries } from '../lib/format'
import { rise } from '../lib/timeline'
import { themeVars } from '../lib/theme'
import type { Content } from '../lib/types'

const CHART_H = 540

export function StoryChart({ c, w, h, t }: { c: Content; w: number; h: number; t: number }) {
  const [anchors, setAnchors] = useState<Anchor[]>([])
  const values = parseSeries(c.csv).map((p) => p.value)
  const calls = parseCallouts(c.callouts)
  const cue = (index: number) => calloutAt(index, values.length, c.chartType)

  return (
    <div className={'card' + (h < w * 1.1 ? ' is-square' : '')} style={{ width: w, height: h, ...themeVars(c) }}>
      <CardBackdrop w={w} h={h} seed={53} effect={c.effect} accent={c.accent} bg={c.bg}  t={t} />
      <div className="frame" />
      <div className="card__top" style={rise(t, 0, 0.18)}>
        <div className="kicker">{c.kicker || 'THE CHART'}</div>
        <div className="date-pill">{c.date}</div>
      </div>

      <h1 className="chart-head" style={rise(t, 0.06, 0.4)}>{c.headline}</h1>
      <div className="chart-sub" style={rise(t, 0.24, 0.5)}>{c.sub}</div>

      <div className="chart-body" style={rise(t, 0.3, 0.62, 22)}>
        <div className="chart-wrap">
          <EChart c={c} w={w - 144} h={CHART_H} t={t} onAnchors={setAnchors} />
          {calls.map((call, i) => {
            const a = anchors[i]
            if (!a || !Number.isFinite(a.y) || t < cue(call.index)) return null
            const alpha = Math.min(1, (t - cue(call.index)) / 0.05)
            return (
              <div
                key={i}
                className={'anno' + (a.up ? ' up' : ' down')}
                style={{ left: a.x, top: a.y, opacity: alpha }}
              >
                <span className="anno__dot" />
                <span className="anno__line" />
                <span className="anno__text">{a.title}</span>
              </div>
            )
          })}
        </div>
        <div className="source">{c.source}</div>
        <div className="card__foot">
          <div className="byline">
            <div className="who">{c.who}</div>
            <div className="where">{c.where}</div>
          </div>
        </div>
      </div>
      <div className="grain" />
    </div>
  )
}
