import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

type Props = { value: string; size: number; light?: boolean }

/** Dark modules on white: the generator's own output, for a light ground. */
export function QrCode({ value, size, light }: Props) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    let dead = false
    if (!value) { setSrc(''); return }
    QRCode.toDataURL(value, { margin: 1, width: 512, color: { dark: '#000000', light: '#ffffff' } })
      .then((url) => { if (!dead) setSrc(url) })
      .catch(() => { if (!dead) setSrc('') })
    return () => { dead = true }
  }, [value])
  if (!src) return null
  return (
    <div className={'qr' + (light ? ' qr--light' : '')} style={{ width: size, height: size }}>
      <img src={src} alt="" style={{ width: size, height: size }} />
    </div>
  )
}
