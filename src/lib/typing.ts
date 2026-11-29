/**
 * Typing rhythm. A constant millisecond per character reads as a machine
 * printing, not a person writing: real typing varies per key and stalls at
 * spaces and punctuation. The schedule is derived from the text so the same
 * copy always types the same way, in the preview and in an export.
 */

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Deterministic 0..1 stream, so a headline never re-types differently. */
function rng(seed: number): () => number {
  let a = seed || 1
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Cumulative share of the typing window at which each character lands. */
export function typingSchedule(text: string): number[] {
  const rand = rng(hash(text))
  const weights: number[] = []
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    let w = 0.55 + rand() * 1.0 // per-key variation
    if (ch === ' ') w *= 1.35
    if (ch === ',' || ch === ';' || ch === ':') w *= 1.9
    if (ch === '.' || ch === '!' || ch === '?') w *= 2.8
    if (ch === '\n') w *= 3.2
    // every so often a word stalls while the writer thinks
    if (ch === ' ' && rand() > 0.72) w += 1.6
    weights.push(w)
  }
  const total = weights.reduce((n, w) => n + w, 0) || 1
  let acc = 0
  return weights.map((w) => {
    acc += w
    return acc / total
  })
}

/** How many characters are on screen at progress p, 0..1. */
export function typedCount(schedule: number[], p: number): number {
  let n = 0
  while (n < schedule.length && schedule[n] <= p) n++
  return n
}
