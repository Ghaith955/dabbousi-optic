import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/index.jsx'
import { getProduits } from '../lib/api.js'
import { prix } from '../lib/format.js'
import { COULEURS, PRODUITS } from '../data/catalogue.js'
import { FrameArt, LensBoxArt } from './FrameArt.jsx'

let cache = null
export function useProduits() {
  const [items, setItems] = useState(cache ?? PRODUITS)
  useEffect(() => {
    if (cache) return
    let vivant = true
    getProduits().then((d) => { cache = Array.isArray(d) ? d : PRODUITS; if (vivant) setItems(cache) })
    return () => { vivant = false }
  }, [])
  return items
}

export const fond = (code) => {
  const c = COULEURS[code]
  if (!c) return '#ccc'
  return c.motif === 'ecaille' ? `radial-gradient(circle at 30% 35%, #2E1C10 0 22%, transparent 24%), ${c.monture}` : c.monture
}

// Stand-in photographs (Unsplash) until the shop photographs its own frames: one per product, named after its slug.
const IMG = '/assets/img/'
const PHOTOS = new Set(['carthage', 'sidi-bou-said', 'la-marsa', 'kasbah', 'byrsa', 'medjerda', 'hammamet', 'dougga',
  'djerba', 'tabarka', 'gammarth', 'kelibia'])
const AUTRES = { 'lentilles-journalieres': 'lentilles', 'lentilles-mensuelles': 'iris', 'solution-entretien': 'lentilles' }
export const photoDe = (p) => p.photo ?? (PHOTOS.has(p.slug) ? p.slug : AUTRES[p.slug])

export function Photo({ name, className, sizes = '(max-width: 834px) 100vw, 50vw', eager, alt = '' }) {
  return (
    <img className={className} src={`${IMG}u-${name}-800.webp`} srcSet={`${IMG}u-${name}-800.webp 800w, ${IMG}u-${name}-1600.webp 1600w`}
      sizes={sizes} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  )
}

export function Art({ p, coloris, vue, className = 'art', title, sizes = '(max-width: 834px) 50vw, 30vw', eager }) {
  const n = photoDe(p)
  if (n) return <Photo name={n} className={`${className} art--photo`} sizes={sizes} eager={eager} alt={title ?? ''} />
  if (p.categorie === 'lentilles') return <LensBoxArt rythme={p.lentilles?.rythme} className={className} />
  return <FrameArt forme={p.forme} matiere={p.matiere} coloris={coloris ?? p.coloris[0]} vue={vue} className={className} title={title} />
}

export function Measure({ m }) {
  if (!m) return null
  return <span className="measure" dir="ltr">{m.verre} □ {m.pont} – {m.branche}</span>
}

export function FrameCard({ p, onQuickView }) {
  const { lang, t, locale } = useI18n()
  const [coloris, setColoris] = useState(p.coloris[0])
  const href = `/${lang}/monture/${p.slug}${coloris ? `?couleur=${coloris}` : ''}`
  return (
    <article className="card">
      <div className="card__tile">
        <Art p={p} coloris={coloris} />
        {p.nouveau && <span className="card__badge">{t.shop.isNew}</span>}
        <div className="card__acts">
          {onQuickView && (
            <button type="button" className="icon-btn" aria-label={t.shop.quickView(p.nom)} onClick={() => onQuickView(p, coloris)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
            </button>
          )}
          {p.categorie !== 'lentilles' && (
            <Link className="icon-btn" to={`/${lang}/essayage/${p.slug}${coloris ? `?couleur=${coloris}` : ''}`} aria-label={t.shop.tryOn(p.nom)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="13" r="4" /><circle cx="17" cy="13" r="4" /><path d="M11 12.5q1-1.5 2 0M3 12 2 9M21 12l1-3" /></svg>
            </Link>
          )}
        </div>
      </div>
      <div className="card__meta">
        <span className="caption">{p.marque}</span>
        <Link className="card__name" to={href}>{p.nom}</Link>
        {p.coloris.length > 1 && (
          <div className="dots">
            {p.coloris.slice(0, 5).map((c) => (
              <button key={c} type="button" style={{ background: fond(c) }} aria-pressed={c === coloris}
                aria-label={t.names.couleurs[c]} title={t.names.couleurs[c]} onClick={() => setColoris(c)} />
            ))}
          </div>
        )}
        <div className="card__row">
          <span className="price">{p.categorie === 'lentilles' ? prix(p.prix, locale) : `${t.common.from} ${prix(p.prix, locale)}`}</span>
          <Measure m={p.mesures} />
        </div>
      </div>
    </article>
  )
}

export function QuickView({ item, onClose }) {
  const { lang, t, locale } = useI18n()
  const ref = useRef(null)
  const opener = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (item && !d.open) { opener.current = document.activeElement; d.showModal() }
    if (!item && d.open) d.close()
  }, [item])
  const p = item?.p
  return (
    <dialog ref={ref} onClose={() => { onClose(); opener.current?.focus?.() }} aria-labelledby="qv-title"
      onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      {p && (
        <div className="qv">
          <div className="qv__art"><Art p={p} coloris={item.coloris} /></div>
          <div className="qv__body">
            <span className="caption">{p.marque}</span>
            <h2 id="qv-title" className="display-md">{p.nom}</h2>
            <p className="price">{t.common.from} {prix(p.prix, locale)}</p>
            {p.mesures && <dl className="kv">
              <dt>{t.product.measures}</dt><dd><Measure m={p.mesures} /></dd>
              {p.matiere && <><dt>{t.product.material}</dt><dd>{t.names.matieres[p.matiere]}</dd></>}
              {p.forme && <><dt>{t.product.shape}</dt><dd>{t.names.formes[p.forme]}</dd></>}
              {item.coloris && <><dt>{t.product.colours}</dt><dd>{t.names.couleurs[item.coloris]}</dd></>}
            </dl>}
            <div className="buy__acts">
              <Link className="btn" to={`/${lang}/monture/${p.slug}${item.coloris ? `?couleur=${item.coloris}` : ''}`}>{t.product.configure}</Link>
              {p.categorie !== 'lentilles' && <Link className="btn btn--ghost" to={`/${lang}/essayage/${p.slug}`}>{t.product.tryOn}</Link>}
            </div>
          </div>
          <button type="button" className="icon-btn qv__close" aria-label={t.a11y.close} onClick={() => ref.current.close()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      )}
    </dialog>
  )
}
