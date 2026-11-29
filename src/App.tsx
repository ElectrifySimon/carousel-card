import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ControlRail } from './components/ControlRail'
import { Stage } from './components/Stage'
import { Carousel } from './modes/Carousel'
import { StatCard } from './modes/StatCard'
import { StoryChart } from './modes/StoryChart'
import { cardBlob, copyPng, downloadBlob } from './lib/export'
import { blobToJpeg, jpegsToPdf, type Jpeg } from './lib/pdf'
import { recordGif } from './lib/gif'
import { recordVideo, recordWebp } from './lib/anim'
import { slug } from './lib/format'
import { loadContent, saveContent } from './lib/store'
import { DURATION } from './lib/timeline'
import { DIMS, type Content } from './lib/types'

export default function App() {
  const [c, setC] = useState<Content>(loadContent)
  const [t, setT] = useState(1)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [slide, setSlide] = useState(0)
  const [animFmt, setAnimFmt] = useState<'gif' | 'webp' | 'mp4'>('gif')
  const [uiTheme, setUiTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('carousel-cards:theme')
    return saved === 'light' ? 'light' : 'dark'
  })
  const card = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const dims = DIMS[c.format]
  const multi = c.mode === 'bigtext'

  useEffect(() => { saveContent(c) }, [c])
  useEffect(() => {
    document.documentElement.dataset.theme = uiTheme
    localStorage.setItem('carousel-cards:theme', uiTheme)
  }, [uiTheme])

  const replay = useCallback(() => {
    cancelAnimationFrame(raf.current)
    if (document.hidden) { setT(1); return }
    const start = performance.now()
    const loop = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION)
      setT(p)
      if (p < 1) raf.current = requestAnimationFrame(loop)
    }
    setT(0)
    raf.current = requestAnimationFrame(loop)
  }, [])

  useEffect(() => { replay() }, [c.format, c.effect, c.mode, c.anim, replay])
  useEffect(() => { replay() }, [slide, replay])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const set = (patch: Partial<Content>) => setC((prev) => ({ ...prev, ...patch }))

  const active = multi ? Math.min(slide, Math.max(0, c.slides.length - 1)) : 0

  const base = useMemo(() => {
    if (c.mode === 'bigtext') {
      const head = c.slides[0]?.headline.replace(/[[\]]/g, '') ?? ''
      return `${new Date().toISOString().slice(0, 10)}-big-text-${slug(head)}`
    }
    if (c.mode === 'number') return `${new Date().toISOString().slice(0, 10)}-number-${slug(c.takeaway || c.headline)}`
    return `${new Date().toISOString().slice(0, 10)}-chart-${slug(c.headline)}`
  }, [c])

  const wait = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))

  async function capture(i: number): Promise<Blob | null> {
    if (!card.current) return null
    if (multi && i !== active) {
      setSlide(i)
      await wait()
    }
    return cardBlob(card.current, c.bg)
  }

  async function onCopy() {
    setBusy(true)
    try {
      const blob = await capture(active)
      if (!blob) return
      const ok = await copyPng(blob)
      if (ok) setToast(`Copied ${dims.w}x${dims.h}`)
      else { downloadBlob(blob, `${base}.png`); setToast('Clipboard blocked, downloaded instead') }
    } finally {
      setBusy(false)
    }
  }

  async function onDownload() {
    setBusy(true)
    setT(1)
    try {
      const blob = await capture(active)
      if (!blob) return
      downloadBlob(blob, multi ? `${base}-${String(active + 1).padStart(2, '0')}.png` : `${base}.png`)
      setToast(`Saved at ${dims.w}x${dims.h}`)
    } finally {
      setBusy(false)
    }
  }

  async function onExportAll() {
    if (!card.current) return
    setBusy(true)
    setT(1)
    try {
      for (let i = 0; i < c.slides.length; i++) {
        const blob = await capture(i)
        if (!blob) continue
        downloadBlob(blob, `${base}-${String(i + 1).padStart(2, '0')}.png`)
        setToast(`Saved slide ${i + 1}/${c.slides.length}`)
        await new Promise((r) => setTimeout(r, 250))
      }
      setToast(`Saved ${c.slides.length} slides at ${dims.w}x${dims.h}`)
    } catch (err) {
      setToast('Export failed: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  async function onExportPdf() {
    if (!card.current) return
    setBusy(true)
    setT(1)
    try {
      const pages: Jpeg[] = []
      const count = multi ? c.slides.length : 1
      for (let i = 0; i < count; i++) {
        const blob = await capture(i)
        if (!blob) continue
        pages.push(await blobToJpeg(blob, dims.w, dims.h))
        setToast(`Building PDF ${i + 1}/${count}`)
      }
      const pdf = jpegsToPdf(pages, dims.w, dims.h)
      downloadBlob(pdf, `${base}.pdf`)
      setToast(`Saved PDF, ${pages.length} pages, ${(pdf.size / 1048576).toFixed(1)} MB`)
    } catch (err) {
      setToast('PDF failed: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }


  async function onExportAnim() {
    if (!card.current) return
    setBusy(true)
    card.current.classList.add('is-exporting')
    try {
      const frames = 96
      const delayMs = 58
      const holdFrames = 48
      const progress = (done: number, total: number) => setToast(`Rendering ${animFmt.toUpperCase()} ${done}/${total}`)
      let blob: Blob
      let name: string
      if (animFmt === 'gif') {
        const out = await recordGif(card.current, setT, frames, delayMs, c.bg, progress, holdFrames * delayMs)
        blob = out.blob
        name = `${base}.gif`
      } else if (animFmt === 'webp') {
        const out = await recordWebp(card.current, setT, frames, delayMs, c.bg, progress, holdFrames)
        blob = out.blob
        name = `${base}.webp`
      } else {
        const out = await recordVideo(card.current, setT, frames, 24, c.bg, progress, holdFrames)
        blob = out.blob
        name = `${base}.${out.ext}`
        if (out.ext === 'webm') setToast('This browser records WebM, not MP4')
      }
      downloadBlob(blob, name)
      setToast(`${name.split('.').pop()?.toUpperCase()} saved, ${(blob.size / 1048576).toFixed(1)} MB`)
    } catch (err) {
      setToast('Animation failed: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      card.current?.classList.remove('is-exporting')
      setT(1)
      setBusy(false)
    }
  }

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>
    w.__exportPng = async () => {
      const blob = await capture(active)
      if (!blob) return null
      const v = new DataView(await blob.arrayBuffer())
      return { bytes: blob.size, w: v.getUint32(16), h: v.getUint32(20) }
    }
    w.__setTimeline = (v: number) => { cancelAnimationFrame(raf.current); setT(v) }
  })

  return (
    <div className="app">
      <ControlRail
        c={c} set={set} busy={busy} toast={toast} theme={uiTheme}
        onToggleTheme={() => setUiTheme((v) => (v === 'dark' ? 'light' : 'dark'))}
        slide={active} onSlide={setSlide}
        onCopy={onCopy} onDownload={onDownload} onExportAll={onExportAll} onExportPdf={onExportPdf} onReplay={replay}
        animFmt={animFmt} onAnimFmt={setAnimFmt} onExportAnim={onExportAnim}
      />
      <Stage w={dims.w} h={dims.h}>
        <div ref={card} className="sheet">
          {c.mode === 'bigtext' && <Carousel c={c} w={dims.w} h={dims.h} t={t} index={active} />}
          {c.mode === 'number' && <StatCard c={c} w={dims.w} h={dims.h} t={t} />}
          {c.mode === 'chart' && <StoryChart c={c} w={dims.w} h={dims.h} t={t} />}
        </div>
      </Stage>
    </div>
  )
}
