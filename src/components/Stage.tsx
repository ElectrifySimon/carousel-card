import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = { w: number; h: number; children: ReactNode }

export function Stage({ w, h, children }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setScale(Math.min(1, (el.clientWidth - 64) / w))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w])

  return (
    <div className="stage" ref={box}>
      <div className="stage__inner" style={{ width: w * scale, height: h * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: w, height: h }}>
          {children}
        </div>
      </div>
    </div>
  )
}
