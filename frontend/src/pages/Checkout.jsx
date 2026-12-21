import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n/index.jsx'
import { erreursChamps, postCommande } from '../lib/api.js'
import { prix } from '../lib/format.js'
import { ordonnances, totalPanier, usePanier, valeursRx } from '../lib/store.js'
import { LineDetail, rxPerdue } from './Cart.jsx'

const chiffres = (v) => v.replace(/\D/g, '').replace(/^(00216|216)(?=\d{8}$)/, '')

export default function Checkout() {
  const { lang, t, locale } = useI18n()
  const nav = useNavigate()
  const { items, vider } = usePanier()
  const [mode, setMode] = useState('livraison')
  const [errs, setErrs] = useState({})
  const [envoi, setEnvoi] = useState(false)
  const [global, setGlobal] = useState('')
  const summary = useRef(null)
  if (!items.length) return <Navigate to={`/${lang}/panier`} replace />

  const perdues = items.filter(rxPerdue)
  const avecRx = items.some((i) => i.rx === 'fichier' || i.rx === 'valeurs')

  async function envoyer(e) {
    e.preventDefault()
    setGlobal('')
    if (perdues.length) { setGlobal(t.cart.rxLost); return }
    const fd = new FormData(e.currentTarget)
    const er = {}
    if ((fd.get('nom') || '').trim().length < 2) er.nom = t.booking.errors.nom
    if (chiffres(fd.get('telephone') || '').length !== 8) er.telephone = t.booking.errors.telephone
    const mail = (fd.get('email') || '').trim()
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) er.email = t.booking.errors.email
    if (mode === 'livraison') {
      if (!(fd.get('ville') || '').trim()) er.ville = t.checkout.cityErr
      if ((fd.get('adresse') || '').trim().length < 5) er.adresse = t.checkout.addressErr
    }
    setErrs(er)
    const k = Object.keys(er)
    if (k.length) { requestAnimationFrame(() => (k.length > 1 ? summary.current : document.getElementById(`c-${k[0]}`))?.focus()); return }

    const commande = {
      nom: fd.get('nom').trim(), telephone: fd.get('telephone'), email: mail,
      mode, paiement: mode === 'livraison' ? 'livraison' : 'boutique',
      ville: fd.get('ville') || '', adresse: fd.get('adresse') || '', note: fd.get('note') || '',
      lignes: items.map((i) => ({
        cle: i.id, produit: i.slug, coloris: i.coloris, quantite: i.qte ?? 1,
        verres: i.verres, ordonnance: i.rx, valeurs: i.rx === 'valeurs' ? valeursRx.get(i.id) ?? null : null,
      })),
    }
    const fichiers = items.filter((i) => i.rx === 'fichier' && ordonnances.has(i.id)).map((i) => [i.id, ordonnances.get(i.id)])
    setEnvoi(true)
    try {
      const { data } = await postCommande(commande, fichiers)
      vider()
      nav(`/${lang}/commande/merci/${encodeURIComponent(data.reference)}`, { replace: true, state: { rx: avecRx } })
    } catch (err) {
      const f = erreursChamps(err)
      const champs = Object.keys(f).filter((x) => ['nom', 'telephone', 'email', 'ville', 'adresse'].includes(x))
      if (err?.response?.status === 400 && champs.length) {
        setErrs(Object.fromEntries(champs.map((c) => [c, f[c]])))
        requestAnimationFrame(() => document.getElementById(`c-${champs[0]}`)?.focus())
      } else setGlobal(err?.response?.status === 429 ? t.booking.tooMany : t.checkout.error)
    } finally {
      setEnvoi(false)
    }
  }

  const F = ({ id, label, type = 'text', ...rest }) => (
    <div className="field">
      <label htmlFor={`c-${id}`}>{label}</label>
      <input id={`c-${id}`} name={id} type={type} aria-invalid={!!errs[id]} aria-describedby={errs[id] ? `c-${id}-err` : undefined} {...rest} />
      {errs[id] && <p className="err" id={`c-${id}-err`}>{errs[id]}</p>}
    </div>
  )
  const nbErr = Object.keys(errs).length

  return (
    <div className="wrap">
      <div className="page-head" style={{ paddingBottom: 0 }}><h1 className="display-lg">{t.checkout.title}</h1></div>
      <div className="cart">
        <form className="form" onSubmit={envoyer} noValidate>
          {nbErr > 1 && (
            <div className="summary" ref={summary} tabIndex={-1} role="alert">
              <p className="label">{t.booking.summaryTitle(nbErr)}</p>
              <ul>{Object.entries(errs).map(([k, v]) => <li key={k}><a href={`#c-${k}`}>{v}</a></li>)}</ul>
            </div>
          )}
          <fieldset className="step" style={{ borderTop: 0 }}>
            <legend>{t.checkout.contact}</legend>
            <div className="form">
              {F({ id: 'nom', label: t.booking.name, autoComplete: 'name' })}
              <div className="field">
                <label htmlFor="c-telephone">{t.booking.phone}</label>
                <div className="phone"><span>+216</span><input id="c-telephone" name="telephone" type="tel" inputMode="tel" autoComplete="tel-national" aria-invalid={!!errs.telephone} /></div>
                {errs.telephone && <p className="err">{errs.telephone}</p>}
              </div>
              {F({ id: 'email', type: 'email', label: `${t.booking.email} (${t.common.optional})`, autoComplete: 'email', spellCheck: false })}
            </div>
          </fieldset>
          <fieldset className="step">
            <legend>{t.checkout.mode}</legend>
            <div className="radios">
              {['livraison', 'retrait'].map((m) => (
                <label className="radio" key={m}>
                  <input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} />
                  <span>{t.checkout.modes[m]}</span>
                </label>
              ))}
            </div>
            {mode === 'livraison' && (
              <div className="form">
                {F({ id: 'ville', label: t.checkout.city, autoComplete: 'address-level2' })}
                {F({ id: 'adresse', label: t.checkout.address, autoComplete: 'street-address' })}
                <div className="field">
                  <label htmlFor="c-note">{t.checkout.note} ({t.common.optional})</label>
                  <input id="c-note" name="note" />
                </div>
              </div>
            )}
          </fieldset>
          <fieldset className="step">
            <legend>{t.checkout.pay}</legend>
            <p>{mode === 'livraison' ? t.checkout.pays.livraison : t.checkout.pays.boutique}</p>
          </fieldset>
          {avecRx && <p className="hint">{t.checkout.rxCheck}</p>}
          {global && <p className="err" role="alert">{global}</p>}
          <button className="btn" type="submit" disabled={envoi} style={{ justifySelf: 'start' }}>{envoi ? t.common.sending : t.checkout.confirm}</button>
        </form>

        <aside className="totals" aria-label={t.checkout.total}>
          <ul className="lines">
            {items.map((i) => (
              <li key={i.id} style={{ display: 'grid', gap: 2, paddingBlock: 10, borderBottom: '1px solid var(--hairline)' }}>
                <span className="label">{i.nom}{(i.qte ?? 1) > 1 ? ` × ${i.qte}` : ''}</span>
                <LineDetail i={i} />
              </li>
            ))}
          </ul>
          {perdues.length > 0 && <p className="warn">{t.cart.rxLost} <Link className="link" to={`/${lang}/panier`}>{t.cart.title}</Link></p>}
          <dl className="kv">
            <dt>{t.cart.subtotal}</dt><dd>{prix(totalPanier(items), locale)}</dd>
            {mode === 'livraison' && <><dt>{t.checkout.deliveryFee}</dt><dd className="caption">{t.checkout.deliveryTbd}</dd></>}
          </dl>
          <p className="totals__sum">{prix(totalPanier(items), locale)}</p>
        </aside>
      </div>
    </div>
  )
}
