import { ACCENTS, ANIMS, EFFECTS, FONTS, GROUNDS, PALETTES, type Anim, type Content, type Effect, type FontId, type Format, type Slide } from '../lib/types'

type Props = {
  c: Content
  set: (patch: Partial<Content>) => void
  onCopy: () => void
  onDownload: () => void
  onExportAll: () => void
  onExportPdf: () => void
  onReplay: () => void
  busy: boolean
  toast: string
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  slide: number
  onSlide: (i: number) => void
}

const FORMATS: { id: Format; label: string }[] = [
  { id: '4:5', label: '4:5' },
  { id: '1:1', label: '1:1' },
]

function Field(props: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      {props.rows ? (
        <textarea rows={props.rows} value={props.value} onChange={(e) => props.onChange(e.target.value)} />
      ) : (
        <input value={props.value} onChange={(e) => props.onChange(e.target.value)} />
      )}
    </label>
  )
}

function Swatches(props: { values: string[]; current: string; onPick: (v: string) => void }) {
  return (
    <div className="swatches">
      {props.values.map((v) => (
        <button
          key={v}
          className={'swatch' + (v.toLowerCase() === props.current.toLowerCase() ? ' on' : '')}
          style={{ background: v }}
          onClick={() => props.onPick(v)}
          aria-label={v}
        />
      ))}
    </div>
  )
}

export function ControlRail({ c, set, onCopy, onDownload, onExportAll, onExportPdf, onReplay, busy, toast, theme, onToggleTheme, slide, onSlide }: Props) {
  const current: Slide = c.slides[Math.min(slide, c.slides.length - 1)] ?? { kicker: '', headline: '', sub: '' }

  const updateSlide = (patch: Partial<Slide>) =>
    set({ slides: c.slides.map((s, i) => (i === slide ? { ...s, ...patch } : s)) })

  const addSlide = () => {
    set({ slides: [...c.slides, { kicker: 'NEW SLIDE', headline: 'One sentence that carries the [slide]', sub: '' }] })
    onSlide(c.slides.length)
  }

  const duplicateSlide = () => {
    const next = [...c.slides]
    next.splice(slide + 1, 0, { ...current })
    set({ slides: next })
    onSlide(slide + 1)
  }

  const deleteSlide = () => {
    if (c.slides.length < 2) return
    set({ slides: c.slides.filter((_, i) => i !== slide) })
    onSlide(Math.max(0, slide - 1))
  }

  return (
    <aside className="rail">
      <div className="brandrow">
        <div className="brand">
          Carousel cards
          <small>One sentence per slide, exported as a numbered set or a LinkedIn PDF.</small>
        </div>
        <button
          className="ui-toggle"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch the interface to light' : 'Switch the interface to dark'}
          title={theme === 'dark' ? 'Light interface' : 'Dark interface'}
        >
          {theme === 'dark' ? '\u2600' : '\u263E'}
        </button>
      </div>

      <div className="seg">
        {FORMATS.map((f) => (
          <button key={f.id} aria-pressed={c.format === f.id} onClick={() => set({ format: f.id })}>{f.label}</button>
        ))}
      </div>

      <div className="slides">
        <button className="slides__btn" onClick={() => onSlide(Math.max(0, slide - 1))} disabled={slide === 0} aria-label="Previous slide">{'\u2039'}</button>
        <span className="slides__count">SLIDE {slide + 1} / {c.slides.length}</span>
        <button className="slides__btn" onClick={() => onSlide(Math.min(c.slides.length - 1, slide + 1))} disabled={slide >= c.slides.length - 1} aria-label="Next slide">{'\u203A'}</button>
      </div>
      <div className="slides__row">
        <button className="btn" onClick={addSlide}>Add slide</button>
        <button className="btn" onClick={duplicateSlide}>Duplicate</button>
        <button className="btn" onClick={deleteSlide} disabled={c.slides.length < 2}>Delete</button>
      </div>

      <div className="group">
        <h2>This slide</h2>
        <Field label="Kicker" value={current.kicker} onChange={(v) => updateSlide({ kicker: v })} />
        <Field label="Headline" value={current.headline} rows={3} onChange={(v) => updateSlide({ headline: v })} />
        <Field label="Subline" value={current.sub} rows={3} onChange={(v) => updateSlide({ sub: v })} />
        <div className="hint">Brackets in the headline, [like this], put that phrase in the accent colour.</div>
      </div>

      <div className="group">
        <h2>Look</h2>
        <label className="field">
          <span>Palette</span>
          <select
            value={PALETTES.find((p) => p.accent.toLowerCase() === c.accent.toLowerCase())?.id ?? 'custom'}
            onChange={(e) => {
              const p = PALETTES.find((x) => x.id === e.target.value)
              if (p) set({ accent: p.accent, bg: p.bg })
            }}
          >
            {PALETTES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            <option value="custom">Custom</option>
          </select>
        </label>

        <label className="field">
          <span>Typeface</span>
          <select value={c.font} onChange={(e) => set({ font: e.target.value as FontId })}>
            {FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </label>

        <label className="field">
          <span>Animation</span>
          <select value={c.anim} onChange={(e) => set({ anim: e.target.value as Anim })}>
            {ANIMS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </label>

        <label className="field">
          <span>Background effect</span>
          <select value={c.effect} onChange={(e) => set({ effect: e.target.value as Effect })}>
            {EFFECTS.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
        </label>

        <div className="field">
          <span>Accent</span>
          <div className="picker">
            <input type="color" value={c.accent} onChange={(e) => set({ accent: e.target.value })} />
            <Swatches values={ACCENTS} current={c.accent} onPick={(v) => set({ accent: v })} />
          </div>
        </div>

        <div className="field">
          <span>Background</span>
          <div className="picker">
            <input type="color" value={c.bg} onChange={(e) => set({ bg: e.target.value })} />
            <Swatches values={GROUNDS} current={c.bg} onPick={(v) => set({ bg: v })} />
          </div>
        </div>
        <div className="hint">Dark and light grounds both work: the type and the line colours switch automatically.</div>
      </div>

      <div className="group">
        <h2>The set</h2>
        <Field label="Masthead" value={c.masthead} onChange={(v) => set({ masthead: v })} />
        <Field label="Footer line" value={c.tagline} onChange={(v) => set({ tagline: v })} />
        <Field label="Name" value={c.who} onChange={(v) => set({ who: v })} />
        <Field label="Affiliation" value={c.where} onChange={(v) => set({ where: v })} />
      </div>

      <div className="actions">
        <button className="btn primary" onClick={onDownload} disabled={busy}>Download slide</button>
        <button className="btn" onClick={onCopy} disabled={busy}>Copy PNG</button>
        <button className="btn ghost" onClick={onReplay} disabled={busy}>Replay</button>
      </div>
      <div className="actions">
        <button className="btn" onClick={onExportAll} disabled={busy}>All slides, PNG</button>
        <button className="btn" onClick={onExportPdf} disabled={busy}>PDF for LinkedIn</button>
      </div>
      <div className="toast">{toast}</div>
      <div className="hint">The PNG set and the PDF export every slide in order, at the size chosen above.</div>
    </aside>
  )
}
