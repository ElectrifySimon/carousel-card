import { CardBackdrop } from '../components/CardBackdrop'
import { entrance } from '../lib/timeline'
import { themeVars } from '../lib/theme'
import type { Content } from '../lib/types'

type Props = { c: Content; w: number; h: number; t: number; index: number }

/** [brackets] mark the phrase that takes the accent colour. */
function highlight(text: string) {
  return text.split(/\[(.+?)\]/g).map((part, i) =>
    i % 2 ? <span key={i} className="car-hl">{part}</span> : part
  )
}

/**
 * One slide of a carousel. The type ladder is driven by the headline length and
 * by the frame it actually gets, the same rule the event card uses, so a long
 * line steps down instead of colliding with the footer.
 */
export function Carousel({ c, w, h, t, index }: Props) {
  const slide = c.slides[Math.min(index, c.slides.length - 1)] ?? c.slides[0]
  const square = h < w * 1.1
  const n = slide.headline.length
  const ladder = n > 96 ? 46 : n > 78 ? 54 : n > 60 ? 64 : n > 44 ? 74 : n > 30 ? 86 : 96
  const size = Math.round(ladder * (square ? 0.9 : 1))
  const padX = square ? 72 : 86
  const anim = c.anim
  const count = `${String(index + 1).padStart(2, '0')} / ${String(c.slides.length).padStart(2, '0')}`

  return (
    <div
      className={'card car' + (square ? ' is-square' : '')}
      style={{ width: w, height: h, ...themeVars(c) } as React.CSSProperties}
    >
      <CardBackdrop w={w} h={h} effect={c.effect} accent={c.accent} bg={c.bg} t={t} />

      <header className="car-top" style={{ left: padX, right: padX, ...entrance(anim, t, 0, 0.18, 12) }}>
        <span className="car-masthead">{c.masthead || 'THE ENERGY EDIT'}</span>
        <span className="car-count">{count}</span>
      </header>

      <div className="car-copy" style={{ left: padX, right: padX }}>
        <div className="car-copy__in" style={entrance(anim, t, 0.06, 0.5, 26)}>
          <span className="car-kicker">{slide.kicker || 'CAROUSEL'}</span>
          <h1 className="car-headline" style={{ fontSize: size }}>{highlight(slide.headline)}</h1>
          <p className="car-sub" style={entrance(anim, t, 0.24, 0.72, 18)}>{slide.sub}</p>
        </div>
      </div>

      <div className="car-rule" style={{ left: padX, ...entrance(anim, t, 0.5, 0.72, 10) }} />

      <footer className="car-foot" style={{ left: padX, right: padX, ...entrance(anim, t, 0.58, 0.85, 14) }}>
        <div className="byline">
          <div className="car-tagline">{c.tagline}</div>
          <div className="who">{c.who}</div>
          <div className="where">{c.where}</div>
        </div>
      </footer>

      <div className="grain" />
    </div>
  )
}
