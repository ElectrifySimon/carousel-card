import { CardBackdrop } from '../components/CardBackdrop'
import { QrCode } from '../components/QrCode'
import { entrance } from '../lib/timeline'
import { themeVars } from '../lib/theme'
import { typedCount, typingSchedule } from '../lib/typing'
import type { Content } from '../lib/types'

type Props = { c: Content; w: number; h: number; t: number; index: number }

/** [brackets] mark the phrase that takes the accent colour. */
type Part = { text: string; hl: boolean }

function parse(text: string): Part[] {
  return text.split(/\[(.+?)\]/g).map((chunk, i) => ({ text: chunk, hl: i % 2 === 1 }))
}

function Typed({ text, shown }: { text: string; shown: number }) {
  let left = shown
  return (
    <>
      {parse(text).map((part, i) => {
        if (left <= 0) return null
        const slice = part.text.slice(0, left)
        left -= part.text.length
        return part.hl ? <span key={i} className="car-hl">{slice}</span> : <span key={i}>{slice}</span>
      })}
    </>
  )
}

export function Carousel({ c, w, h, t, index }: Props) {
  const slide = c.slides[Math.min(index, Math.max(0, c.slides.length - 1))] ?? { kicker: '', headline: '', sub: '' }
  const anim = c.anim
  const square = h < w * 1.1
  const padX = square ? 72 : 86
  const total = slide.headline.replace(/[[\]]/g, '').length
  const typing = anim === 'type'

  // the headline types from 4% to 72% of the timeline on a human rhythm,
  // then the subline lands and the finished card rests
  const typedShare = typing ? Math.min(1, Math.max(0, (t - 0.04) / 0.66)) : 1
  const schedule = typingSchedule(slide.headline.replace(/[[\]]/g, ''))
  const shown = typing ? typedCount(schedule, typedShare) : total
  const n = total
  const ladder = n > 110 ? 62 : n > 86 ? 74 : n > 66 ? 88 : n > 48 ? 104 : n > 32 ? 120 : 140
  const size = Math.round(ladder * (square ? 0.86 : 1))

  const count = `${String(index + 1).padStart(2, '0')} / ${String(c.slides.length).padStart(2, '0')}`
  const qrValue = c.qrMode === 'link' || c.qrMode === 'text' ? c.qrText : ''
  const lightGround = /^#(f|e)/i.test(c.bg)

  return (
    <div className={'card car' + (square ? ' is-square' : '')} style={{ width: w, height: h, ...themeVars(c) }}>
      <CardBackdrop w={w} h={h} seed={71} effect={c.effect} accent={c.accent} bg={c.bg} t={t} />
      <div className="frame" />

      <header className="car-top" style={{ left: padX, right: padX, ...entrance(anim === 'type' ? 'fade' : anim, t, 0, 0.18, 12) }}>
        <span className="car-masthead">{c.masthead || 'THE ENERGY EDIT'}</span>
        {c.counter && <span className="car-count">{count}</span>}
      </header>

      <div className="car-copy" style={{ left: padX, right: padX }}>
        <div className="car-copy__in">
          <span className="car-kicker" style={entrance(anim === 'type' ? 'fade' : anim, t, 0, 0.14, 10)}>{slide.kicker}</span>
          <h1 className="car-headline" style={{ fontSize: size, ...(typing ? {} : entrance(anim, t, 0.1, 0.56, 24)) }}>
            {typing ? <Typed text={slide.headline} shown={shown} /> : parse(slide.headline).map((p, i) => p.hl ? <span key={i} className="car-hl">{p.text}</span> : <span key={i}>{p.text}</span>)}
            {typing && typedShare < 1 ? <span className="car-caret" aria-hidden="true" /> : null}
          </h1>
          <p className="car-sub" style={entrance(anim === 'type' ? 'rise' : anim, t, typing ? 0.74 : 0.3, typing ? 0.88 : 0.94, 16)}>{slide.sub}</p>
        </div>
      </div>

      <div className="car-rule" style={{ left: padX, ...entrance(anim === 'type' ? 'fade' : anim, t, typing ? 0.87 : 0.78, 0.97, 8) }} />

      <footer className="car-foot" style={{ left: padX, right: padX }}>
        <div className="byline">
          <div className="car-tagline">{c.tagline}</div>
          <div className="who">{c.who}</div>
          <div className="where">{c.where}</div>
        </div>
        {c.qrMode === 'image' && c.qrSrc ? (
          <div className="car-qr car-qr--image"><img src={c.qrSrc} alt="" /></div>
        ) : qrValue ? (
          <QrCode value={qrValue} size={square ? 104 : 124} light={lightGround} />
        ) : null}
      </footer>
    </div>
  )
}
