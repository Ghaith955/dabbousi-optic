import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/index.jsx'
import { FORMES, GENRES, MATIERES, TEINTES } from '../data/catalogue.js'
import { FrameCard, QuickView, fond, useProduits } from '../components/Catalogue.jsx'

const FACETS = ['categorie', 'genre', 'forme', 'matiere', 'couleur', 'marque', 'prix']
const PRIX = { bas: [0, 299], moyen: [300, 450], haut: [451, 1e9] }
const PAGE = 24
const base = (c) => c.replace(/-sol$/, '')

function matches(p, f, skip) {
  for (const k of FACETS) {
    if (k === skip || !f[k]?.length) continue
    const v = f[k]
    if (k === 'couleur') { if (!p.coloris.some((c) => v.includes(base(c)))) return false; continue }
    if (k === 'prix') { if (!v.some((b) => p.prix >= PRIX[b][0] && p.prix <= PRIX[b][1])) return false; continue }
    if (!v.includes(p[k])) return false
  }
  return true
}

export default function Shop() {
  const { t } = useI18n()
  const produits = useProduits()
  const [params, setParams] = useSearchParams()
  const [qv, setQv] = useState(null)
  const [limit, setLimit] = useState(PAGE)
  const drawer = useRef(null)

  const f = Object.fromEntries(FACETS.map((k) => [k, params.getAll(k)]))
  const tri = params.get('tri') || 'nouveautes'

  const liste = useMemo(() => {
    const r = produits.filter((p) => matches(p, f))
    if (tri === 'prix-asc') r.sort((a, b) => a.prix - b.prix)
    else if (tri === 'prix-desc') r.sort((a, b) => b.prix - a.prix)
    else r.sort((a, b) => (b.nouveau ? 1 : 0) - (a.nouveau ? 1 : 0))
    return r
  }, [produits, params]) // eslint-disable-line react-hooks/exhaustive-deps

  const options = {
    categorie: ['vue', 'solaire', 'lentilles'],
    genre: GENRES,
    forme: FORMES,
    matiere: MATIERES,
    couleur: TEINTES,
    marque: [...new Set(produits.map((p) => p.marque))],
    prix: Object.keys(PRIX),
  }
  const label = (k, v) => ({
    categorie: t.names.categories[v], genre: t.names.genres[v], forme: t.names.formes[v], matiere: t.names.matieres[v],
    couleur: t.names.couleurs[v], marque: v, prix: t.shop.prices[v],
  })[k]
  const count = (k, v) => produits.filter((p) => matches(p, { ...f, [k]: [v] })).length

  function toggle(k, v) {
    const next = new URLSearchParams(params)
    const cur = next.getAll(k)
    next.delete(k)
    ;(cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).forEach((x) => next.append(k, x))
    setParams(next, { replace: true, preventScrollReset: true })
    setLimit(PAGE)
  }
  const actifs = FACETS.flatMap((k) => f[k].map((v) => [k, v]))
  const clear = () => { const n = new URLSearchParams(); if (params.get('tri')) n.set('tri', tri); setParams(n, { replace: true }) }
  const cat = f.categorie.length === 1 ? f.categorie[0] : 'tout'

  const facetsUI = (prefix) => FACETS.map((k) => (
    <div className="facet" key={k}>
      <fieldset>
        <legend>{t.shop.facets[k]}</legend>
        {options[k].map((v) => {
          const n = count(k, v)
          const on = f[k].includes(v)
          if (!n && !on) return null
          return (
            <label className="check" key={v}>
              <input type="checkbox" checked={on} onChange={() => toggle(k, v)} id={`${prefix}-${k}-${v}`} />
              {k === 'couleur' && <span className="swatch-dot" style={{ background: fond(v) }} />}
              <span>{label(k, v)}</span>
              <span className="n">{n}</span>
            </label>
          )
        })}
      </fieldset>
    </div>
  ))

  return (
    <div className="wrap">
      <div className="shop-head">
        <div>
          <h1 className="display-lg">{t.shop.title[cat]}</h1>
          <p className="caption" role="status">{t.shop.count(liste.length)}</p>
        </div>
      </div>
      <div className="shop">
        <aside className="filters" aria-label={t.shop.filter}>{facetsUI('d')}</aside>
        <div>
          <div className="toolbar">
            <button type="button" className="btn btn--ghost btn--sm filter-btn" onClick={() => drawer.current.showModal()}>
              {t.shop.filter}{actifs.length ? ` (${actifs.length})` : ''}
            </button>
            <label className="sr" htmlFor="tri">{t.shop.sort}</label>
            <select id="tri" className="select" value={tri} onChange={(e) => { const n = new URLSearchParams(params); n.set('tri', e.target.value); setParams(n, { replace: true }) }}>
              {Object.entries(t.shop.sorts).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            {actifs.length > 0 && (
              <div className="chips">
                {actifs.map(([k, v]) => (
                  <button type="button" className="chip-x" key={k + v} onClick={() => toggle(k, v)} aria-label={`${t.common.remove} : ${label(k, v)}`}>{label(k, v)}</button>
                ))}
                <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer', minHeight: 36 }} onClick={clear}>{t.shop.clear}</button>
              </div>
            )}
          </div>

          {liste.length === 0 ? (
            <div className="empty">
              <p className="lead">{t.shop.empty}</p>
              {actifs.length > 0 && <button type="button" className="btn btn--ghost" onClick={() => toggle(...actifs[actifs.length - 1])}>{t.shop.removeLast}</button>}
            </div>
          ) : (
            <div className="grid">
              {liste.slice(0, limit).map((p) => <FrameCard key={p.slug} p={p} onQuickView={(pp, c) => setQv({ p: pp, coloris: c })} />)}
            </div>
          )}
          {liste.length > limit && (
            <p style={{ marginTop: 32 }}><button type="button" className="btn btn--ghost" onClick={() => setLimit(limit + PAGE)}>{t.shop.more}</button></p>
          )}
        </div>
      </div>

      <dialog ref={drawer} className="drawer" aria-label={t.shop.filter}
        onClick={(e) => { if (e.target === drawer.current) drawer.current.close() }}>
        <div className="drawer__head">
          <strong>{t.shop.filter}</strong>
          <button type="button" className="icon-btn" aria-label={t.a11y.close} onClick={() => drawer.current.close()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div className="drawer__body">{facetsUI('m')}</div>
        <div className="drawer__foot">
          <button type="button" className="btn btn--ghost" onClick={clear}>{t.shop.clear}</button>
          <button type="button" className="btn" onClick={() => drawer.current.close()}>{t.shop.show(liste.length)}</button>
        </div>
      </dialog>

      <QuickView item={qv} onClose={() => setQv(null)} />
    </div>
  )
}
