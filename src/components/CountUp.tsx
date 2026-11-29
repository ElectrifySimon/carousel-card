import { step } from '../lib/timeline'

type Props = { value: number; decimals?: number; t: number; from?: number }

export function CountUp({ value, decimals = 0, t, from = 0 }: Props) {
  const p = step(t, 0.12, 0.82)
  const v = from + (value - from) * p
  return <>{v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</>
}
