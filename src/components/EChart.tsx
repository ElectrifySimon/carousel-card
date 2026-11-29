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
type Props = { c: Content; w: number; h: number; t?: number }

/** Where the series starts growing and where it lands, on the card timeline. */
export const DRAW_FROM = 0.36
export const DRAW_TO = 0.82

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

function barReveal(values: number[], t: number): (number | null)[] {
  const n = values.length
  const r = clamp((t - DRAW_FROM) / (DRAW_TO - DRAW_FROM))
  if (r >= 1) return values
  return values.map((v, i) => {
    const grow = clamp((r - i / n) * n)
    return grow <= 0 ? null : v * grow
  })
}

/** Layout of the plot inside the chart box, shared with the DOM callouts. */
export function plotBox(w: number, h: number, yMax: number, isBar: boolean, n: number) {
  const left = 14 + String(yMax).length * 10.5
  const right = 8
  const top = 26
  const bottom = 34
  return {
    grid: { left, right, top, bottom },
    x: (i: number) => left + ((isBar ? (i + 0.5) / n : i / Math.max(n - 1, 1)) * (w - left - right)),
    y: (v: number) => top + (1 - v / yMax) * (h - top - bottom),
  }
}

/** Card time at which the draw reaches a given data point. */
export function calloutAt(index: number, n: number, kind: Content['chartType']): number {
  const share = n <= 1 ? 1 : kind === 'bar' ? (index + 1) / n : index / (n - 1)
  return DRAW_FROM + clamp(share) * (DRAW_TO - DRAW_FROM)
}

/**
 * Three canvases. The base one holds the axes, the grid and the labels and never
 * changes. The top one holds only the series and is masked left to right, so a
 * line or an area grows continuously instead of being refitted every frame
 * (slicing the data made the spline swing like a lasso).
 */
export function EChart({ c, w, h, t = 1 }: Props) {
  const baseHost = useRef<HTMLDivElement>(null)
  const overHost = useRef<HTMLDivElement>(null)
  const base = useRef<echarts.ECharts | null>(null)
  const over = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!baseHost.current || !overHost.current) return
    // React StrictMode mounts, unmounts and mounts again; clear any instance
    // left on the node before initialising, or the second mount renders nothing
    for (const node of [baseHost.current, overHost.current]) {
      echarts.getInstanceByDom(node)?.dispose()
    }
    base.current = echarts.init(baseHost.current, undefined, { renderer: 'canvas', devicePixelRatio: 2 })
    over.current = echarts.init(overHost.current, undefined, { renderer: 'canvas', devicePixelRatio: 2 })
    try {
        } catch (e) {
      console.log('[init-fail]', String(e))
    }
    const ro = new ResizeObserver(() => {
      base.current?.resize()
      over.current?.resize()
    })
    ro.observe(baseHost.current)
    const timers = [0, 250, 900].map((ms) =>
      window.setTimeout(() => {
        base.current?.resize()
        over.current?.resize()
        }, ms),
    )
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      ro.disconnect()
      base.current?.dispose()
      over.current?.dispose()
      base.current = null
      over.current = null
    }
  }, [])

  const pts = parseSeries(c.csv)
  const labels = pts.map((p) => p.label)
  const values = pts.map((p) => p.value)
  const isBar = c.chartType === 'bar'
  const isArea = c.chartType === 'area'
  const yMax = Math.ceil(Math.max(...values, 1) * 1.1)
  const family = FONTS.find((f) => f.id === c.font)?.stack ?? FONTS[0].stack
  const ac = c.accent
  const calls = parseCallouts(c.callouts)

  // explicit grid, identical on both layers, so the overlay lines up exactly
  const left = 14 + String(yMax).length * 10.5
  const grid = { left, right: 8, top: 26, bottom: 34 }
  const n = values.length

  useEffect(() => {
    const b = base.current
    const o = over.current
    if (!b || !o) return
    const axes = {
      grid,
      xAxis: {
        type: 'category' as const,
        data: labels,
        boundaryGap: isBar,
        axisLine: { lineStyle: { color: 'rgba(255,255,255,.14)' } },
        axisTick: { show: false },
        axisLabel: { color: '#767c85', fontSize: 17, fontFamily: 'ui-monospace, monospace' },
      },
      yAxis: {
        type: 'value' as const,
        min: 0,
        max: yMax,
        splitLine: { lineStyle: { color: 'rgba(255,255,255,.08)' } },
        axisLabel: { color: '#767c85', fontSize: 17, fontFamily: 'ui-monospace, monospace' },
      },
    }

    b.setOption(
      {
        animation: false,
        backgroundColor: 'transparent',
        textStyle: { fontFamily: family, color: '#f2f3f5' },
        ...axes,
        series: [
          {
            type: 'line',
            data: [],
            silent: true,
            markPoint: {
              silent: true,
              animation: false,
              symbol: 'circle',
              symbolSize: 9,
              itemStyle: { color: ac, shadowColor: rgba(ac, 0.6), shadowBlur: 14 },
              data: calls
                .filter((call) => values[call.index] !== undefined)
                .map((call) => {
                  const cue = calloutAt(call.index, values.length, c.chartType)
                  const alpha = Math.max(0, Math.min(1, (t - cue) / 0.05))
                  const isTop = values[call.index] >= Math.max(...values) - 0.001
                  const pill = c.bg === '#ffffff' ? '#11161d' : '#f4f5f3'
                  return {
                    coord: [labels[call.index], values[call.index]],
                    symbolSize: alpha > 0 ? 9 : 0,
                    itemStyle: { opacity: alpha },
                    label: {
                      show: alpha > 0,
                      position: isTop ? 'bottom' : 'top',
                      distance: 22,
                      formatter: call.title.toUpperCase(),
                      color: rgba(c.bg, alpha),
                      backgroundColor: rgba(pill, 0.92 * alpha),
                      padding: [6, 9],
                      borderRadius: 5,
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      fontSize: 15,
                      fontWeight: 600,
                    },
                  }
                }),
            },
          },
        ],
      },
      true,
    )

    o.setOption(
      {
        animation: false,
        backgroundColor: 'transparent',
        textStyle: { fontFamily: family, color: '#f2f3f5' },
        ...axes,
        xAxis: { ...axes.xAxis, axisLine: { show: false }, axisLabel: { show: false } },
        yAxis: { ...axes.yAxis, splitLine: { show: false }, axisLabel: { show: false }, axisLine: { show: false } },
        series: [
          {
            type: isBar ? 'bar' : 'line',
            data: isBar ? barReveal(values, t) : values,
            smooth: isBar ? false : 0.3,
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
          },
        ],
      },
      true,
    )
    b.resize()
    o.resize()
  }, [c, t])

  // the plot starts after the y-axis labels, so the mask must not eat them
  const p = isBar ? 1 : (t - DRAW_FROM) / (DRAW_TO - DRAW_FROM)
  const frac = clamp(p)
  const plotFrom = (left / Math.max(w, 1)) * 100
  const clip =
    frac >= 1 ? 'none' : `inset(0 ${(1 - (plotFrom + frac * (100 - plotFrom - 1)) / 100) * 100}% 0 0)`

  return (
    <div className="chart-layer" style={{ position: 'relative', width: '100%', height: h }}>
      <div ref={baseHost} style={{ position: 'absolute', inset: 0 }} />
      <div
        ref={overHost}
        style={{ position: 'absolute', inset: 0, clipPath: clip, WebkitClipPath: clip }}
      />
    </div>
  )
}
