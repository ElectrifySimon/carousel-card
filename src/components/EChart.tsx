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
type Props = { c: Content; w: number; h: number; onAnchors?: (a: Anchor[]) => void }

export function EChart({ c, w, h, onAnchors }: Props) {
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

    ch.setOption({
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
        max: (v: { max: number }) => Math.ceil(v.max * 1.10),
        splitLine: { lineStyle: { color: 'rgba(255,255,255,.08)' } },
        axisLabel: { color: '#767c85', fontSize: 17, fontFamily: 'ui-monospace, monospace' },
      },
      series: [
        {
          type: isBar ? 'bar' : 'line',
          data: values,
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
        },
      ],
    }, true)
    ch.resize()
    requestAnimationFrame(() => {
      const vals = values
      const anchors = calls
        .filter((call) => labels[call.index] !== undefined)
        .map((call) => {
          const px = ch.convertToPixel({ gridIndex: 0 }, [labels[call.index], vals[call.index]]) as number[]
          const isTop = vals[call.index] >= Math.max(...vals) - 0.001
          return { x: px[0], y: px[1], title: call.title, up: !isTop }
        })
      onAnchors?.(anchors)
    })
  }, [c])

  return <div ref={host} style={{ width: '100%', height: h }} />
}
