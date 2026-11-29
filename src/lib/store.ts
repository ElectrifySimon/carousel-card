import { Content, starter } from './types'

const KEY = 'carousel-cards:v1'

export function loadContent(): Content {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return starter
    const saved = { ...starter, ...(JSON.parse(raw) as Partial<Content>) }
    // content saved before the carousel existed carries no slides or animation
    if (!Array.isArray(saved.slides) || saved.slides.length === 0) saved.slides = starter.slides
    if (!saved.anim) saved.anim = starter.anim
    return saved
  } catch {
    return starter
  }
}

export function saveContent(c: Content) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    /* quota is not worth interrupting the user for */
  }
}
