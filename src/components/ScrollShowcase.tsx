import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { colours, FEATURED, FEATURED_ID, showcase } from '../data/products'
import { enquiry, useEnquiry } from '../lib/enquiry'
import { BEATS, COLOUR_STOPS, reducedMotion, scrollToY, stageY } from '../lib/scroll'
import '../styles/showcase.css'

// ---- maths ------------------------------------------------------------------
type Rect = { x: number; y: number; w: number; h: number }
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const range = (v: number, [a, b]: readonly number[]) => clamp((v - a) / (b - a))
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const eout = (t: number) => 1 - (1 - t) ** 3
const lr = (a: Rect, b: Rect, t: number): Rect => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
})

// ---- the card in 3D: [progress, rotateX, rotateY, rotateZ, scale] ------------
// 0.00–0.035  first scroll: the card tips back until it is almost edge-on
// 0.035–0.07  it swings up again to a resting tilt while the products reveal
// after that  it sways a little with every shift, and lies flat again at the end
const TILT = [
  [0, 0, 0, 0, 1],
  [0.02, 24, 2, -2, 0.97],
  [0.05, 74, 4, -5, 0.9],
  [0.08, 26, -8, -3, 0.9],
  [0.115, 8, -10, -1.5, 0.9],
  [0.16, 6, 2, 1.5, 0.9],
  [0.23, 6, 7, 2.5, 0.9],
  [0.31, 7, -4, -1, 0.9],
  [0.4, 6, -8, -2.5, 0.9],
  [0.49, 5, 3, 1, 0.9],
  [0.58, 3, 5, 1.5, 0.92],
  [0.71, 4, -5, -1.5, 0.92],
  [0.85, 4, 5, 1.5, 0.92],
  [0.965, 0, 0, 0, 0.94],
  [1, 0, 0, 0, 0.94],
]

// Hermite spline through the keys, so the card never stops dead between them
function tiltAt(p: number) {
  const n = TILT.length
  let i = 0
  while (i < n - 2 && p > TILT[i + 1][0]) i++
  const a = TILT[i]
  const b = TILT[i + 1]
  const h = b[0] - a[0]
  const t = clamp((p - a[0]) / h)
  const t2 = t * t
  const t3 = t2 * t
  const slope = (j: number, k: number) =>
    j <= 0 || j >= n - 1 ? 0 : (TILT[j + 1][k] - TILT[j - 1][k]) / (TILT[j + 1][0] - TILT[j - 1][0])
  return a.map((v, k) =>
    k
      ? (2 * t3 - 3 * t2 + 1) * v +
        (t3 - 2 * t2 + t) * h * slope(i, k) +
        (-2 * t3 + 3 * t2) * b[k] +
        (t3 - t2) * h * slope(i + 1, k)
      : p,
  )
}

// products hide as the card tips away, and clip back in after it swings up
const HIDE = [0.043, 0.053]
const SHOW = [0.07, 0.125]

export function ScrollShowcase() {
  const list = useEnquiry()
  const [colour, setColour] = useState(0)
  const [added, setAdded] = useState(false)

  const stageRef = useRef<HTMLElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const cutRef = useRef<HTMLImageElement>(null)
  const heroesRef = useRef<HTMLDivElement>(null)
  const galRef = useRef<HTMLDivElement>(null)
  const infoRef = useRef<HTMLDivElement>(null)
  const swRef = useRef<HTMLDivElement>(null)
  const vtRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current!
    const page = pageRef.current!
    const sheet = sheetRef.current!
    const title = titleRef.current!
    const panel = panelRef.current!
    const cut = cutRef.current!
    const heroes = heroesRef.current!
    const gal = galRef.current!
    const info = infoRef.current!
    const sw = swRef.current!
    const vt = vtRef.current!
    const vtH = vt.querySelector('h2')!
    const vtSmall = vt.querySelector('small')!
    const heroImgs = [...heroes.querySelectorAll('img')]
    const titleBs = [...title.querySelectorAll('b')]
    const titleP = title.querySelector('p')!
    const cards = [...cardsRef.current!.querySelectorAll<HTMLElement>('.card')].map((el) => ({
      el,
      img: el.querySelector('img')!,
      cap: el.querySelector<HTMLElement>('.cap')!,
      ph: el.querySelector<HTMLElement>('.ph')!,
    }))
    const reduced = reducedMotion()
    const mobile = window.matchMedia('(max-width:760px)')

    // ---- layout: read slot rects from CSS ----
    let L = { tl: {} as Rect, tr: {} as Rect, bl: {} as Rect, br: {} as Rect, panel: {} as Rect, H: 0, W: 0 }
    let last = -1
    const rectOf = (sel: string): Rect => {
      const el = sheet.querySelector<HTMLElement>(sel)!
      return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }
    }
    function measure() {
      L = {
        tl: rectOf('.s-tl'),
        tr: rectOf('.s-tr'),
        bl: rectOf('.s-bl'),
        br: rectOf('.s-br'),
        panel: rectOf('.s-panel'),
        H: sheet.clientHeight,
        W: sheet.clientWidth,
      }
      last = -1
    }

    // slot for position q (-1 gone above, 0 top, 1 bottom, 2 below) and side
    function slot(q: number, side: number): Rect {
      const top = side ? L.tr : L.tl
      const bot = side ? L.br : L.bl
      if (q <= -1) return { ...top, y: top.y - L.H * 0.55 }
      if (q === 0) return top
      if (q === 1) return bot
      return { ...bot, y: bot.y + L.H * 0.62 }
    }
    function cardRect(i: number, S: number) {
      const q = Math.floor(i / 2) - S
      const side = i % 2
      const a = Math.floor(q)
      const t = q - a
      return lr(slot(clamp(a, -1, 2), side), slot(clamp(a + 1, -1, 2), side), t)
    }
    const sizes = new WeakMap<HTMLElement, { w: number; h: number }>()
    function place(el: HTMLElement, r: Rect) {
      el.style.transform = `translate3d(${r.x}px,${r.y}px,0)`
      const w = Math.round(r.w * 2) / 2
      const h = Math.round(r.h * 2) / 2
      const prev = sizes.get(el)
      if (prev?.w !== w) el.style.width = w + 'px'
      if (prev?.h !== h) el.style.height = h + 'px'
      sizes.set(el, { w, h })
    }

    function reveal(p: number) {
      const h = range(p, HIDE)
      cards.forEach((c, i) => {
        const s = eout(range(p, [SHOW[0] + i * 0.006, SHOW[1] + i * 0.006]))
        const k = h * (1 - s)
        c.img.style.clipPath = `inset(${k * 100}% 0 0 0)`
        c.cap.style.opacity = String(1 - k)
      })
      const k = h * (1 - eout(range(p, SHOW)))
      titleBs.forEach((b) => (b.style.transform = `translateY(${k * 105}%)`))
      titleP.style.opacity = String(1 - k)
    }

    let shownColour = 0
    // ---- one frame ----
    function render(p: number) {
      if (!reduced) {
        const [, rx, ry, rz, sc] = tiltAt(p)
        const m = mobile.matches ? 0.55 : 1
        page.style.transform = `rotateX(${rx * (rx > 20 ? 1 : m)}deg) rotateY(${ry * m}deg) rotateZ(${rz * m}deg) scale(${sc})`
        reveal(p)
      }
      const S = eio(range(p, BEATS.s1)) + eio(range(p, BEATS.s2))
      const D = eio(range(p, BEATS.det))

      // grid cards
      cards.forEach((c, i) => {
        let r = cardRect(i, S)
        const q = Math.floor(i / 2) - S
        let o = clamp(1 + q * 1.4)
        if (i === FEATURED) {
          o = D > 0 ? 1 - clamp(D * 12) : o
        } else if (D > 0) {
          // everything else clears out of the way
          const side = i % 2
          if (q < 0.5) r = { ...r, y: r.y - L.H * 0.6 * D }
          else r = { ...r, x: r.x + (side ? L.W * 0.5 : -L.W * 0.5) * D }
          o *= 1 - clamp(D * 1.6)
        }
        place(c.el, r)
        c.el.style.opacity = String(o)
        c.el.style.visibility = r.y > L.H || r.y + r.h < 0 || o <= 0 ? 'hidden' : 'visible'
      })

      // title lifts away as the detail opens
      title.style.transform = `translate(-50%,${-D * 40}vh)`
      title.style.opacity = String(1 - clamp(D * 1.8))

      // panel grows from the featured card's picture frame
      if (D > 0) {
        const from = cardRect(FEATURED, S)
        const ph = cards[FEATURED].ph
        const start = { x: from.x + ph.offsetLeft, y: from.y + ph.offsetTop, w: ph.offsetWidth, h: ph.offsetHeight }
        place(panel, lr(start, L.panel, D))
        panel.style.opacity = String(clamp(D * 12))
        const h = eio(range(D, [0.5, 0.9]))
        heroes.style.opacity = String(h)
        cut.style.opacity = String(1 - h)
        panel.style.visibility = 'visible'
      } else {
        panel.style.opacity = '0'
        panel.style.visibility = 'hidden'
      }

      const g = eout(range(D, [0.7, 1]))
      gal.style.opacity = String(g)
      gal.style.transform = `translateY(${(1 - g) * 20}px)`
      const inf = eout(range(D, [0.6, 1]))
      info.style.opacity = String(inf)
      info.style.transform = `translateY(${(1 - inf) * 24}px)`
      const s = eout(range(D, [0.72, 1]))
      sw.style.opacity = String(s)
      sw.style.transform = `translateY(${(1 - s) * 24}px)`
      info.style.pointerEvents = sw.style.pointerEvents = D > 0.9 ? 'auto' : 'none'
      const v = eio(range(D, [0.35, 0.95]))
      vtH.style.clipPath = `inset(0 0 ${(1 - v) * 100}% 0)`
      vtSmall.style.opacity = String(eout(range(D, [0.7, 1])))
      vt.style.borderLeftColor = `rgba(217,217,217,${v})`

      // colour wipes, bottom to top
      const w1 = eio(range(p, BEATS.c1))
      const w2 = eio(range(p, BEATS.c2))
      heroImgs[1].style.clipPath = `inset(${(1 - w1) * 100}% 0 0 0)`
      heroImgs[2].style.clipPath = `inset(${(1 - w2) * 100}% 0 0 0)`
      const ci = w2 > 0.5 ? 2 : w1 > 0.5 ? 1 : 0
      if (ci !== shownColour) {
        shownColour = ci
        setColour(ci)
      }
    }

    // ---- loop: follow the scrollbar with a little inertia, so wheel steps
    // and touch flicks turn into one continuous move ----
    const progress = () => {
      const r = stage.getBoundingClientRect()
      return clamp(-r.top / Math.max(1, r.height - window.innerHeight))
    }
    let sm: number | null = null
    let prevT = 0
    let raf = 0
    function loop(t: number) {
      const target = progress()
      const dt = Math.min(64, t - prevT || 16)
      prevT = t
      if (sm === null || reduced) sm = target
      else {
        sm += (target - sm) * (1 - Math.exp(-dt / 150))
        if (Math.abs(target - sm) < 0.00003) sm = target
      }
      if (Math.abs(sm - last) > 0.00002) {
        last = sm
        render(sm)
      }
      raf = requestAnimationFrame(loop)
    }

    measure()
    render(progress())
    raf = requestAnimationFrame(loop)
    const ro = new ResizeObserver(measure)
    ro.observe(sheet)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!added) return
    const t = setTimeout(() => setAdded(false), 1600)
    return () => clearTimeout(t)
  }, [added])

  const c = colours[colour]

  return (
    <section className="stage" id="stage" ref={stageRef} aria-label="Collections">
      <div className="pin">
        <div className="page" ref={pageRef}>
          <div className="rail">
            <Link to="/products" aria-label={`Enquiry list, ${list.length} items`}>
              <span aria-hidden="true">✱</span>Enquiry list{' '}
              <span className={list.length ? 'count on' : 'count'}>{list.length}</span>
            </Link>
            <i />
          </div>
          <div className="sheet" ref={sheetRef}>
            <div className="slot s-tl" />
            <div className="slot s-tr" />
            <div className="slot s-bl" />
            <div className="slot s-br" />
            <div className="slot s-panel" />

            <div className="title" ref={titleRef}>
              <h1>
                <span>
                  <b>VISHAL</b>
                </span>
                <span>
                  <b>ENTERPRISE</b>
                </span>
              </h1>
              <p>The interior finish you deserve: laminates, veneers and boards engineered from a single sheet, never a shortcut.</p>
            </div>

            <div ref={cardsRef}>
              {showcase.map((p) => (
                <div className="card" key={p.tag}>
                  <div className="ph">
                    <img src={p.img} alt={p.name.join(', ')} loading="lazy" decoding="async" />
                  </div>
                  <div className="cap">
                    <span>{p.tag}</span>
                    <span className="nm">
                      {p.name[0]}
                      <br />
                      {p.name[1]}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="panel" ref={panelRef}>
              <img className="cut" ref={cutRef} src={showcase[FEATURED].img} alt="" />
              <div className="hero" ref={heroesRef}>
                {colours.map((col, i) => (
                  <img
                    key={col.label}
                    src={col.hero}
                    alt={`Estella Decor decorative panel, ${col.label.toLowerCase()}`}
                    style={i ? { clipPath: 'inset(100% 0 0 0)' } : undefined}
                    loading="lazy"
                  />
                ))}
              </div>
              <div className="gal" ref={galRef} aria-hidden="true">
                <span className="ar">‹</span>
                {['50% 12%', '50% 50%', '50% 88%'].map((o) => (
                  <span className="th" key={o}>
                    <img src={c.hero} alt="" style={{ objectPosition: o }} />
                  </span>
                ))}
                <span className="ar dk">›</span>
              </div>
            </div>

            <div className="info t-info" ref={infoRef}>
              <div className="pr">Decorative Panels · 4 products</div>
              <div className="nm">{c.name}</div>
              <div className="mt">Wall panels in marble, wood and glitter finishes</div>
              <button
                type="button"
                className="add"
                onClick={() => {
                  enquiry.add(FEATURED_ID)
                  setAdded(true)
                }}
              >
                {added ? 'Added to enquiry list' : 'Add to enquiry list'}
              </button>
            </div>
            <div className="sw t-sw" ref={swRef} role="group" aria-label="Colour">
              {colours.map((col, i) => (
                <button
                  type="button"
                  key={col.label}
                  aria-pressed={i === colour}
                  onClick={() => scrollToY(stageY(COLOUR_STOPS[i]), { duration: 1.4 })}
                >
                  <span className="bx">
                    <img src={col.hero} alt="" />
                  </span>
                  {col.label}
                </button>
              ))}
            </div>
            <div className="vt t-vt" ref={vtRef}>
              <small>interior design materials</small>
              <h2>VISHAL ENTERPRISE</h2>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
