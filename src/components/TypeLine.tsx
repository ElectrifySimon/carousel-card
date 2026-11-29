import { useEffect, useState } from 'react'

type Props = { text: string; play: boolean; cps?: number }

export function TypeLine({ text, play, cps = 30 }: Props) {
  const [n, setN] = useState(play ? 0 : text.length)

  useEffect(() => {
    if (!play) { setN(text.length); return }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(text.length); return }
    setN(0)
    let raf = 0
    let start = 0
    const tick = (t: number) => {
      if (!start) start = t
      const count = Math.min(text.length, Math.floor(((t - start) / 1000) * cps))
      setN(count)
      if (count < text.length) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, play, cps])

  return <span>{text.slice(0, n)}<span className="caret" aria-hidden="true" /></span>
}
