import { useEffect, useRef } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent, MarkPointComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { parseCallouts, parseSeries } from '../lib/format'
import { rgba } from '../lib/theme'
import { FONTS, type Content } from '../lib/types'

echarts.use([LineChart, BarChart, GridComponent, MarkPointComponent, CanvasRenderer])

export type Anchor = { x: number; y: number; title: string; up: boolean }
type Props = { c: Content; w: number; h: number; t?: number; showCallouts?: boolean }

/** Where the series starts growing and where it lands, on the card timeline. */
export const DRAW_FROM = 0.36
export const DRAW_TO = 0.82

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/**
 * The chart is drawn from the card's own timeline, not from ECharts' clock, so
 * a still frame, the preview and every export agree. Bars grow one after the
 * other; line and area draw left to right with the leading point interpolated.
 */
function revealData(values: number[], t: number, kind: Content['chartType']): (number | null)[] {
  const n = values.length
  const r = clamp((t - DRAW_FROM) / (DRAW_TO - DRAW_FROM))
  if (r >= 1) return values
  if (n <= 1) return values.map((v) => (r > 0 ? v : null))
  if (kind === 'bar') {
    return values.map((v, i) => {
      const grow = clamp((r - i / n) * n)
      return grow <= 0 ? null : v * grow
    })
  }
  const k = r * (n - 1)
  const idx = Math.floor(k)
  const frac = k - idx
  return values.map((v, i) => {
    if (i <= idx) return v
    if (i === idx + 1) return values[idx] + (v - values[idx]) * frac
    return null
  })
}

export function EChart({ c, w, h, t = 1, showCallouts = false }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  useEffect(() => {
    if (!host.current) return
    chart.current = echarts.init(host.current, undefined, { renderer: 'canvas', devicePixelRatio: 2 })
    const ro = new ResizeObserver(() => chart.current?.resize())
    ro.observe(host.current)
    // the card is laid out after fonts and the rail settle, so size again
    const timers = [0, 250, 900].map((ms) => window.setTimeout(() => chart.current?.resize(), ms))
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      ro.disconnect()
      chart.current?.dispose()
      chart.current = null
    }
  }, [])

  useEffect(() => {
    const ch = chart.current
    if (!ch) return
    const pts = parseSeries(c.csv)
    const calls = parseCallouts(c.callouts)
    const family = FONTS.find((f) => f.id === c.font)?.stack ?? FONTS[0].stack
    const ac = c.accent
    const labels = pts.map((p) => p.label)
    const values = pts.map((p) => p.value)
    const isBar = c.chartType === 'bar'
    const isArea = c.chartType === 'area'
    const yMax = Math.ceil(Math.max(...values, 1) * 1.1)

    ch.setOption(
      {
        animation: false,
        backgroundColor: 'transparent',
        textStyle: { fontFamily: family, color: '#f2f3f5' },
        grid: { left: 6, right: 6, top: 28, bottom: 8, containLabel: true },
        xAxis: {
          type: 'category',
          data: labels,
          boundaryGap: false,
          axisLine: { lineStyle: { color: 'rgba(255,255,255,.14)' } },
          axisTick: { show: false },
          axisLabel: { color: '#767c85', fontSize: 17, fontFamily: 'ui-monospace, monospace' },
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: yMax,
          splitLine: { lineStyle: { color: 'rgba(255,255,255,.08)' } },
          axisLabel: { color: '#767c85', fontSize: 17, fontFamily: 'ui-monospace, monospace' },
        },
        series: [
          {
            type: isBar ? 'bar' : 'line',
            data: revealData(values, t, c.chartType),
            smooth: !isBar,
            symbol: 'circle',
            symbolSize: 9,
            showSymbol: false,
            lineStyle: { color: ac, width: 4, shadowColor: rgba(ac, 0.5), shadowBlur: 18 },
            itemStyle: {
              color: ac,
              borderRadius: isBar ? [6, 6, 0, 0] : 0,
              shadowColor: rgba(ac, 0.35),
              shadowBlur: isBar ? 16 : 0,
            },
            areaStyle: isArea
              ? {
                  color: {
                    type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                      { offset: 0, color: rgba(ac, 0.34) },
                      { offset: 1, color: rgba(ac, 0) },
                    ],
                  },
                }
              : undefined,
            barMaxWidth: 62,
            barCategoryGap: '10%',
            markPoint: showCallouts && calls.length
              ? {
                  silent: true,
                  animation: false,
                  symbol: 'circle',
                  symbolSize: 9,
                  itemStyle: { color: ac, shadowColor: rgba(ac, 0.6), shadowBlur: 14 },
                  data: calls
                    .filter((call) => values[call.index] !== undefined)
                    .map((call) => {
                      const isTop = values[call.index] >= Math.max(...values) - 0.001
                      return {
                        coord: [labels[call.index], values[call.index]],
                        label: {
                          show: true,
                          position: isTop ? 'bottom' : 'top',
                          distance: 22,
                          formatter: call.title.toUpperCase(),
                          color: c.bg,
                          backgroundColor: c.bg === '#ffffff' ? '#11161d' : '#f4f5f3',
                          padding: [6, 9],
                          borderRadius: 5,
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                          fontSize: 15,
                          fontWeight: 600,
                        },
                      }
                    }),
                }
              : undefined,
          },
        ],
      },
      true,
    )
    ch.resize()
  }, [c, t, showCallouts])

  return <div ref={host} style={{ width: '100%', height: h }} />
}
