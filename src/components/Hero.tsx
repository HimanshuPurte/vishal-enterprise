import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { heroPhotos } from '../data/products'
import { goToSection, reducedMotion } from '../lib/scroll'
import '../styles/hero.css'

const HEADLINE = 'Vishal Enterprise'

// Split the headline into words of letters, each letter with its own start time
const words = (() => {
  let k = 0
  return HEADLINE.split(' ').map((w) => [...w].map((c) => ({ c, d: `${(0.55 + k++ * 0.055).toFixed(3)}s` })))
})()

// The intro plays once per visit, on the first load of the home page
let introPlayed = false

const Arrow = () => (
  <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M3 11 11 3M5 3h6v6" />
  </svg>
)

const pad = (n: number) => String(n).padStart(2, '0')

export function Hero() {
  const [cur, setCur] = useState(0)
  const cardRef = useRef<HTMLDivElement>(null)
  const picsRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)

  // ---- intro: hide everything before first paint, then play it in ----
  useLayoutEffect(() => {
    if (introPlayed) return
    introPlayed = true
    if (reducedMotion() || window.scrollY >= window.innerHeight * 0.5) return
    const b = document.body
    b.classList.add('hx-js')
    let r2 = 0
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => b.classList.add('hx-go'))
    })
    let done = false
    const t = setTimeout(() => {
      done = true
      b.classList.remove('hx-js', 'hx-go')
    }, 3200)
    return () => {
      if (!done) introPlayed = false
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
      clearTimeout(t)
      b.classList.remove('hx-js', 'hx-go')
    }
  }, [])

  // ---- fit the headline to the card's width ----
  useLayoutEffect(() => {
    const h = headRef.current
    const card = cardRef.current
    if (!h || !card) return
    const fit = () => {
      const W = card.clientWidth * 0.92
      const narrow = window.innerWidth < 700
      const ws = [...h.querySelectorAll<HTMLElement>('.w')]
      h.style.fontSize = '100px'
      const need = narrow
        ? Math.max(...ws.map((w) => w.offsetWidth))
        : ws.reduce((s, w) => s + w.offsetWidth, 0) + ws.length * 28
      h.style.fontSize = Math.min((W / need) * 100, narrow ? 150 : 260).toFixed(1) + 'px'
    }
    fit()
    window.addEventListener('resize', fit)
    document.fonts?.ready.then(fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  // ---- parallax as the hero scrolls away ----
  useEffect(() => {
    if (reducedMotion()) return
    const card = cardRef.current
    const pics = picsRef.current
    const h = headRef.current
    if (!card || !pics || !h) return
    let tick = 0
    const run = () => {
      tick = 0
      const r = card.getBoundingClientRect()
      const p = Math.min(Math.max(-r.top / r.height, 0), 1)
      pics.style.transform = `translateY(${(p * 12).toFixed(2)}%) scale(${(1 + p * 0.06).toFixed(4)})`
      h.style.transform = `translateY(${(-p * 90).toFixed(1)}px)`
      h.style.opacity = (1 - p * 1.4).toFixed(3)
    }
    const onScroll = () => {
      if (!tick) tick = requestAnimationFrame(run)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(tick)
    }
  }, [])

  const next = (cur + 1) % heroPhotos.length

  return (
    <section id="hx" aria-label="Welcome">
      <div className="hx-card" ref={cardRef}>
        <div className="hx-pics" ref={picsRef}>
          {heroPhotos.map((p, i) => (
            <img
              key={p.src}
              src={p.src}
              alt={p.alt}
              className={i === cur ? 'on' : undefined}
              fetchPriority={i === 0 ? 'high' : undefined}
              decoding="async"
            />
          ))}
        </div>
        <div className="hx-shade" />
        <h2 className="hx-h" ref={headRef} aria-label={HEADLINE}>
          {words.map((w, wi) => (
            <Fragment key={wi}>
              {wi > 0 && ' '}
              <span className="w" aria-hidden="true">
                {w.map(({ c, d }, ci) => (
                  <span key={ci} className="c" style={{ '--d': d } as CSSProperties}>
                    {c}
                  </span>
                ))}
              </span>
            </Fragment>
          ))}
        </h2>
        <div className="hx-foot">
          <div className="hx-copy">
            <p>
              We bring WPC, stone and polygranite panels, roofing, flooring and PVC partitions to homes and spaces
              across Jabalpur, chosen with care and fitted to last.
            </p>
            <div className="hx-btns">
              <a
                className="a1"
                href="#stage"
                onClick={(e) => {
                  e.preventDefault()
                  goToSection('products')
                }}
              >
                Explore Collections <Arrow />
              </a>
              <a
                className="a2"
                href="#featured"
                onClick={(e) => {
                  e.preventDefault()
                  goToSection('featured')
                }}
              >
                See Our Work <Arrow />
              </a>
            </div>
          </div>
          <button type="button" className="hx-thumb" aria-label="Show next photo" onClick={() => setCur(next)}>
            <img src={heroPhotos[next].src} alt="" />
            <span className="pl">
              <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M5 2.5v11L13.5 8z" />
              </svg>
            </span>
            <span className="n">
              {pad(next + 1)} / {pad(heroPhotos.length)}
            </span>
          </button>
        </div>
        <div className="hx-wash" />
      </div>
    </section>
  )
}
