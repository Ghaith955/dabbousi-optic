import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/index.jsx'
import { prix } from '../lib/format.js'
import { ordonnances, totalItem, totalPanier, usePanier, valeursRx } from '../lib/store.js'
import { Art } from '../components/Catalogue.jsx'

export function LineDetail({ i }) {
  const { t } = useI18n()
  const v = i.verres
  const parts = []
  if (v?.usage) parts.push(t.product.usage[v.usage])
  if (v?.epaisseur) parts.push(t.product.epaisseur[v.epaisseur])
  if (v?.traitements?.length) parts.push(v.traitements.map((c) => t.product.traitements[c]).join(', '))
  const rx = i.rx === 'boutique' ? t.cart.rxShop : i.rx === 'fichier' ? t.cart.rxFile : i.rx === 'valeurs' ? t.cart.rxValues : null
  return (
    <>
      {i.coloris && <span className="caption">{t.names.couleurs[i.coloris]}</span>}
      {parts.length > 0 && <span className="caption">{t.cart.lenses} : {parts.join(' · ')}</span>}
      {rx && <span className="caption">{rx}</span>}
    </>
  )
}

// A line whose prescription file or values were lost on reload (they are never persisted).
export const rxPerdue = (i) => (i.rx === 'fichier' && !ordonnances.has(i.id)) || (i.rx === 'valeurs' && !valeursRx.has(i.id))

export default function Cart() {
  const { lang, t, locale } = useI18n()
  const { items, retirer, quantite } = usePanier()
  if (!items.length) {
    return (
      <div className="wrap page-head" style={{ paddingBottom: 'var(--section)' }}>
        <h1 className="display-lg">{t.cart.title}</h1>
        <p className="lead">{t.cart.empty}</p>
        <Link className="btn" style={{ justifySelf: 'start' }} to={`/${lang}/boutique?categorie=vue`}>{t.cart.browse}</Link>
      </div>
    )
  }
  return (
    <div className="wrap">
      <div className="page-head" style={{ paddingBottom: 0 }}><h1 className="display-lg">{t.cart.title}</h1></div>
      <div className="cart">
        <ul className="lines">
          {items.map((i) => (
            <li className="line" key={i.id}>
              <div className="line__art"><Art p={{ ...i, coloris: i.coloris ? [i.coloris] : [] }} coloris={i.coloris} /></div>
              <div className="line__body">
                <span className="caption">{i.marque}</span>
                <Link className="title" style={{ textDecoration: 'none' }} to={`/${lang}/monture/${i.slug}`}>{i.nom}</Link>
                <LineDetail i={i} />
                {rxPerdue(i) && <p className="warn">{t.cart.rxLost}</p>}
              </div>
              <div className="line__end">
                <span className="price">{prix(totalItem(i), locale)}</span>
                {i.categorie === 'lentilles' && (
                  <div className="qty" role="group" aria-label={t.product.qty}>
                    <button type="button" aria-label="−" onClick={() => quantite(i.id, (i.qte ?? 1) - 1)}>−</button>
                    <span aria-live="polite" style={{ minWidth: 24, textAlign: 'center' }}>{i.qte}</span>
                    <button type="button" aria-label="+" onClick={() => quantite(i.id, (i.qte ?? 1) + 1)}>+</button>
                  </div>
                )}
                <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer', minHeight: 44 }} onClick={() => retirer(i.id)}>{t.common.remove}</button>
              </div>
            </li>
          ))}
        </ul>
        <aside className="totals" aria-label={t.cart.subtotal}>
          <dl className="kv">
            <dt>{t.cart.subtotal}</dt><dd>{prix(totalPanier(items), locale)}</dd>
            <dt>{t.cart.delivery}</dt><dd className="caption">{t.cart.deliveryLater}</dd>
          </dl>
          <Link className="btn btn--block" to={`/${lang}/commande`}>{t.cart.checkout}</Link>
          <p className="note">{t.common.example}</p>
        </aside>
      </div>
    </div>
  )
}
