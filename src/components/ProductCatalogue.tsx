import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { catalogue, catalogueUrl, type CatalogueProduct } from '../data/products'
import { enquiry, setContactDraft, useEnquiry } from '../lib/enquiry'
import { goToSection } from '../lib/scroll'
import '../styles/catalogue.css'

const CATS = ['All', ...new Set(catalogue.map((p) => p.cat))]
const countIn = (c: string) => (c === 'All' ? catalogue.length : catalogue.filter((p) => p.cat === c).length)
const docCount = catalogue.reduce((n, p) => n + p.docs.length, 0)
const byId = (id: string) => catalogue.find((p) => p.id === id)!

const matches = (p: CatalogueProduct, s: string) =>
  (p.name + ' ' + p.cat + ' ' + p.desc + ' ' + p.docs.map((d) => d[0]).join(' ')).toLowerCase().includes(s)

/** Fill the contact form with the enquiry list and jump to it. */
function ask(ids: string[]) {
  const names = ids.map((id) => byId(id).name)
  setContactDraft(`I'd like sizes and pricing for:\n${names.map((n) => '- ' + n).join('\n')}\n\nAbout my project: `)
  goToSection('contact')
}

export function ProductCatalogue() {
  const list = useEnquiry()
  const [cat, setCat] = useState('All')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  useEffect(() => {
    const prev = document.title
    document.title = 'Products | Vishal Enterprise'
    return () => {
      document.title = prev
    }
  }, [])

  const shown = useMemo(() => {
    const s = query.trim().toLowerCase()
    return catalogue.filter((p) => (cat === 'All' || p.cat === cat) && (!s || matches(p, s)))
  }, [cat, query])

  const sheetVisible = sheetOpen && list.length > 0

  return (
    <>
      <section className="pc-intro">
        <h1>
          <span>
            <b>Product</b>
          </span>
          <span>
            <b>catalogue</b>
          </span>
        </h1>
        <div>
          <p className="pc-lead">
            Every panel, sheet, tile and floor we stock in Jabalpur. Open a collection to see it up close and download
            its catalogue, then add it to your enquiry list for sizes and current pricing.
          </p>
          <div className="pc-meta">
            <span>
              <b>{catalogue.length}</b>collections
            </span>
            <span>
              <b>{docCount}</b>catalogues to download
            </span>
          </div>
        </div>
      </section>

      <div className="pc-bar">
        <div className="pc-chips" role="group" aria-label="Filter by category">
          {CATS.map((c) => (
            <button type="button" key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>
              {c}
              <small>{countIn(c)}</small>
            </button>
          ))}
        </div>
        <label className="pc-find">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search products"
            aria-label="Search products"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      <main className="pc-cat">
        {/* keyed by the filter, so the cards clip in again whenever it changes */}
        <div className="pc-grid" key={cat + '|' + query}>
          {shown.map((p, i) => {
            const inList = list.includes(p.id)
            return (
              <button
                type="button"
                className="pc-card"
                key={p.id}
                style={{ '--i': i } as CSSProperties}
                aria-label={`${p.name}, ${p.cat}`}
                onClick={() => setOpen(i)}
              >
                <span className="pc-ph">
                  <img src={p.img} alt="" loading={i < 6 ? 'eager' : 'lazy'} decoding="async" />
                </span>
                <span className="pc-cap">
                  <span className="pc-pl" aria-hidden="true">
                    +
                  </span>
                  <span className="pc-nm">{p.name}</span>
                </span>
                <span className="pc-ft">
                  <span>{p.cat}</span>
                  <span className={inList ? 'pc-in' : undefined}>
                    {inList ? 'In enquiry list' : `${p.docs.length} ${p.docs.length > 1 ? 'catalogues' : 'catalogue'}`}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
        {shown.length === 0 && <p className="pc-none">Nothing matches that search.</p>}
      </main>

      <button
        type="button"
        className={list.length ? 'pc-eq on' : 'pc-eq'}
        aria-expanded={sheetVisible}
        aria-controls="pcSheet"
        onClick={() => setSheetOpen((o) => !o)}
      >
        Enquiry list <span className="pc-ct">{list.length}</span>
      </button>
      {sheetVisible && (
        <div className="pc-sheet" id="pcSheet" role="region" aria-label="Enquiry list" data-lenis-prevent>
          <h3>Your enquiry list</h3>
          <ul>
            {list.map((id) => {
              const p = byId(id)
              return (
                <li key={id}>
                  <img src={p.img} alt="" />
                  <span>{p.name}</span>
                  <button type="button" aria-label={`Remove ${p.name}`} onClick={() => enquiry.toggle(id)}>
                    ×
                  </button>
                </li>
              )
            })}
          </ul>
          <button
            type="button"
            className="pc-btn"
            onClick={() => {
              setSheetOpen(false)
              ask(list)
            }}
          >
            Ask about these
          </button>
        </div>
      )}

      <ProductDialog
        products={shown}
        index={open}
        onIndex={setOpen}
        inList={list}
        onAsk={(id) => {
          enquiry.add(id)
          setOpen(null)
          setSheetOpen(false)
          ask(enquiry.get())
        }}
      />
    </>
  )
}

function ProductDialog({
  products,
  index,
  onIndex,
  inList,
  onAsk,
}: {
  products: CatalogueProduct[]
  index: number | null
  onIndex: (i: number | null) => void
  inList: string[]
  onAsk: (id: string) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  // the chosen photo belongs to one product; any other product opens on its first photo
  const [pick, setPick] = useState({ id: '', k: 0 })
  const n = products.length
  const cur = index === null || n === 0 ? null : ((index % n) + n) % n
  const p = cur === null ? null : products[cur]

  // open and close the native dialog to match state
  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return
    if (p && !dlg.open) dlg.showModal()
    if (!p && dlg.open) dlg.close()
  }, [p])

  const go = (d: number) => cur !== null && onIndex(cur + d)
  const pics = p ? [p.img, ...(p.more ?? [])] : []
  const photo = p && pick.id === p.id ? pick.k : 0
  const added = p ? inList.includes(p.id) : false

  return (
    <dialog
      ref={ref}
      className="pc-dlg"
      data-lenis-prevent
      aria-labelledby="dName"
      onClose={() => onIndex(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1)
        if (e.key === 'ArrowRight') go(1)
      }}
    >
      {p && (
        <div className="pc-dt">
          <div className="pc-big">
            <img src={pics[photo]} alt={p.name} />
            {pics.length > 1 && (
              <div className="pc-thumbs">
                {pics.map((src, k) => (
                  <button
                    type="button"
                    key={src}
                    aria-pressed={k === photo}
                    aria-label={`Photo ${k + 1}`}
                    onClick={() => setPick({ id: p.id, k })}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="pc-tx">
            <button type="button" className="pc-x" aria-label="Close" onClick={() => ref.current?.close()}>
              ×
            </button>
            <div className="pc-tg">{p.cat}</div>
            <h2 id="dName">{p.name}</h2>
            <p>{p.desc}</p>
            <h3 className="pc-ch">Catalogues</h3>
            <ul className="pc-docs">
              {p.docs.map(([label, file]) => (
                <li key={file}>
                  <a href={catalogueUrl(file)} target="_blank" rel="noopener">
                    <span>{label}</span>
                    <span>View PDF ↗</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="pc-pr">Sizes and current pricing on request.</p>
            <div className="pc-act">
              <button type="button" className="pc-btn" onClick={() => enquiry.toggle(p.id)}>
                {added ? 'Remove from enquiry list' : 'Add to enquiry list'}
              </button>
              <button type="button" className="pc-btn pc-ol" onClick={() => onAsk(p.id)}>
                Ask about this
              </button>
            </div>
            <div className="pc-pn">
              <button type="button" aria-label="Previous product" onClick={() => go(-1)}>
                ‹
              </button>
              <button type="button" aria-label="Next product" onClick={() => go(1)}>
                ›
              </button>
              <span>
                {(cur ?? 0) + 1} of {n}
              </span>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
