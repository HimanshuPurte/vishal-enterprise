import type Lenis from 'lenis'

// One Lenis instance for the whole app, created by the root layout.
let lenis: Lenis | null = null
export const setLenis = (l: Lenis | null) => {
  lenis = l
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function scrollToY(y: number, { duration = 1.6, immediate = false } = {}) {
  if (lenis) lenis.scrollTo(y, { duration, immediate, force: true })
  else window.scrollTo({ top: y, behavior: immediate || reducedMotion() ? 'auto' : 'smooth' })
}

// ---- beats: points (0–1) through the pinned showcase stage ---------------------
// 0.00–0.05  hold: first grid
// s1, s2     shifts: top pair leaves, bottom pair shrinks into the corners, next pair rises
// det        detail: the decorative panel's frame grows into the left panel
// c1, c2     colour wipes
export const BEATS = {
  s1: [0.16, 0.29],
  s2: [0.34, 0.47],
  det: [0.53, 0.68],
  c1: [0.74, 0.82],
  c2: [0.87, 0.95],
} satisfies Record<string, [number, number]>

/** Where each colour of the detail view is fully showing. */
export const COLOUR_STOPS = [(BEATS.det[1] + BEATS.c1[0]) / 2, (BEATS.c1[1] + BEATS.c2[0]) / 2, 0.97]

/** Page y for a point through the stage. */
export function stageY(f: number) {
  const stage = document.getElementById('stage')
  if (!stage) return 0
  return stage.offsetTop + f * (stage.offsetHeight - window.innerHeight)
}

export type Section = 'top' | 'products' | 'featured' | 'colours' | 'contact'

/** Y position of a named home section, or null if it is not on the page. */
export function sectionY(key: Section): number | null {
  if (key === 'top') return 0
  if (key === 'contact') return document.getElementById('contact')?.offsetTop ?? null
  const stage = document.getElementById('stage')
  if (!stage) return null
  if (key === 'products') return stage.offsetTop
  return stageY(key === 'featured' ? COLOUR_STOPS[0] : COLOUR_STOPS[1])
}

export function goToSection(key: Section, opts?: { immediate?: boolean }) {
  const y = sectionY(key)
  if (y !== null) scrollToY(y, opts)
  return y !== null
}
