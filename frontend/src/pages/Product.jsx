import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/index.jsx'
import { getVerres, postReservation, erreursChamps } from '../lib/api.js'
import { prix } from '../lib/format.js'
import { ordonnances, usePanier, valeursRx } from '../lib/store.js'
import { VERRES } from '../data/catalogue.js'
import { Art, FrameCard, fond, photoDe, useProduits } from '../components/Catalogue.jsx'
import { Privacy, RX_VIDE, RxValues, Upload } from '../components/Rx.jsx'

const VUES = ['face', 'trois-quarts', 'profil', 'detail']
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Product() {
  const { slug } = useParams()
  const { lang, t } = useI18n()
  const produits = useProduits()
  const p = produits.find((x) => x.slug === slug)
  if (!p) return <div className="wrap page-head"><h1 className="display-lg">{t.product.notFound}</h1><Link className="link" to={`/${lang}/boutique`}>{t.common.seeFrames}</Link></div>
  return <ProductView key={p.slug} p={p} produits={produits} />
}

function ProductView({ p, produits }) {
  const { lang, t, locale } = useI18n()
  const [params, setParams] = useSearchParams()
  const coloris = p.coloris.includes(params.get('couleur')) ? params.get('couleur') : p.coloris[0]
  const [vue, setVue] = useState('face')
  const lentilles = p.categorie === 'lentilles'

  const setColoris = (c) => { const n = new URLSearchParams(params); n.set('couleur', c); setParams(n, { replace: true, preventScrollReset: true }) }
  const related = produits.filter((x) => x.categorie === p.categorie && x.slug !== p.slug).slice(0, 4)

  return (
    <>
      <div className="wrap pdp">
        <div>
          {lentilles ? (
            <div className="gallery__main"><Art p={p} /></div>
          ) : (
            <Gallery p={p} coloris={coloris} vue={vue} setVue={setVue} />
          )}
        </div>
        <div className="buy">
          <div className="buy__head">
            <span className="caption">{p.marque}</span>
            <h1 className="display-lg">{p.nom}</h1>
            <p className="price">{lentilles ? prix(p.prix, locale) : `${t.common.from} ${prix(p.prix, locale)}`}</p>
          </div>

          {!lentilles && (
            <div className="buy__colour">
              <p className="label" id="col-l">{t.product.colours} : <span style={{ fontWeight: 400 }}>{t.names.couleurs[coloris]}</span></p>
              <div className="swatches" role="group" aria-labelledby="col-l" style={{ marginTop: 12 }}>
                {p.coloris.map((c) => (
                  <button key={c} type="button" style={{ background: fond(c) }} aria-pressed={c === coloris} aria-label={t.names.couleurs[c]} title={t.names.couleurs[c]} onClick={() => setColoris(c)} />
                ))}
              </div>
            </div>
          )}

          {!lentilles && !photoDe(p) && (
            <div>
              <p className="label">{t.product.measures}</p>
              <dl className="kv" style={{ marginTop: 8 }}>
                <dt>{t.product.lens}</dt><dd>{p.mesures.verre} {t.product.mm}</dd>
                <dt>{t.product.bridge}</dt><dd>{p.mesures.pont} {t.product.mm}</dd>
                <dt>{t.product.temple}</dt><dd>{p.mesures.branche} {t.product.mm}</dd>
              </dl>
              <p className="hint" style={{ marginTop: 8 }}>{t.product.measuresHelp}</p>
            </div>
          )}

          {!lentilles && (
            <div className="buy__acts">
              <Link className="btn btn--ghost" to={`/${lang}/essayage/${p.slug}?couleur=${coloris}`}>{t.product.tryOn}</Link>
              <Reserve p={p} coloris={coloris} />
            </div>
          )}
          {lentilles && <p className="hint">{t.product.rythme[p.lentilles.rythme]} · {t.product.box(p.lentilles.boite)}</p>}

          <Configurator p={p} coloris={coloris} />

          <div>
            <p className="label">{t.product.details}</p>
            <dl className="kv" style={{ marginTop: 8 }}>
              {p.matiere && <><dt>{t.product.material}</dt><dd>{t.names.matieres[p.matiere]}</dd></>}
              {p.forme && <><dt>{t.product.shape}</dt><dd>{t.names.formes[p.forme]}</dd></>}
              <dt>{t.product.gender}</dt><dd>{t.names.genres[p.genre]}</dd>
              {!lentilles && <><dt>{t.product.warranty}</dt><dd>{t.product.warrantyText}</dd></>}
            </dl>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="wrap section" style={{ paddingTop: 0 }} aria-labelledby="rel-h">
          <h2 id="rel-h" className="display-md" style={{ marginBottom: 24 }}>{t.product.related}</h2>
          <div className="grid grid--4">{related.map((r) => <FrameCard key={r.slug} p={r} />)}</div>
        </section>
      )}
    </>
  )
}

function Gallery({ p, coloris, vue, setVue }) {
  if (photoDe(p)) return <PhotoGallery p={p} coloris={coloris} />
  return <DrawnGallery p={p} coloris={coloris} vue={vue} setVue={setVue} />
}

// One photograph per frame for now (stand-ins); the measurements are set as figures, like the inside of a temple.
function PhotoGallery({ p, coloris }) {
  const { t } = useI18n()
  const m = p.mesures
  return (
    <>
      <div className="gallery__main gallery__main--photo">
        <Art p={p} coloris={coloris} className="art" title={`${p.nom}, ${t.names.couleurs[coloris]}`} sizes="(max-width: 1067px) 100vw, 58vw" eager />
      </div>
      {m && (
        <dl className="sizes" dir="ltr" aria-label={t.product.measures}>
          <div><dt>{t.product.lens}</dt><dd>{m.verre}</dd></div>
          <div><dt>{t.product.bridge}</dt><dd>{m.pont}</dd></div>
          <div><dt>{t.product.temple}</dt><dd>{m.branche}</dd></div>
        </dl>
      )}
      {m && <p className="hint" style={{ marginTop: 8 }}>{t.product.measuresHelp}</p>}
    </>
  )
}

function DrawnGallery({ p, coloris, vue, setVue }) {
  const { t } = useI18n()
  const dims = useRef(null)
  useEffect(() => {
    const el = dims.current
    if (!el) return
    if (reduce()) { el.classList.add('on'); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('on'); io.disconnect() } }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [vue])
  const m = p.mesures
  return (
    <>
      <div className="gallery__main">
        <div style={{ position: 'relative', width: '82%' }}>
          <Art p={p} coloris={coloris} vue={vue} className="art" title={`${p.nom}, ${t.names.couleurs[coloris]}`} />
          {vue === 'face' && (
            <svg ref={dims} className="dims" viewBox="0 0 260 100" style={{ overflow: 'visible' }} aria-hidden="true" dir="ltr">
              <path className="draw" pathLength="1" d="M 136 112 H 240 M 136 107 V 117 M 240 107 V 117" />
              <text x="188" y="128" textAnchor="middle">{m.verre}</text>
              <path className="draw" pathLength="1" d="M 116 6 H 144 M 116 1 V 11 M 144 1 V 11" />
              <text x="130" y="-4" textAnchor="middle">{m.pont}</text>
              <text x="252" y="20" textAnchor="start">{m.branche}</text>
            </svg>
          )}
        </div>
      </div>
      <div className="gallery__thumbs" role="group" aria-label={p.nom}>
        {VUES.map((v) => (
          <button key={v} type="button" aria-pressed={v === vue} onClick={() => setVue(v)} aria-label={`${p.nom} ${VUES.indexOf(v) + 1}/4`}>
            <Art p={p} coloris={coloris} vue={v} />
          </button>
        ))}
      </div>
    </>
  )
}

function Reserve({ p, coloris }) {
  const { t } = useI18n()
  const ref = useRef(null)
  const [etat, setEtat] = useState(null)
  const [errs, setErrs] = useState({})
  async function send(e) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setEtat('envoi'); setErrs({})
    try {
      await postReservation({ produit: p.slug, coloris, nom: fd.get('nom'), telephone: fd.get('telephone') })
      setEtat('ok')
    } catch (err) {
      setErrs(erreursChamps(err)); setEtat('err')
    }
  }
  return (
    <>
      <button type="button" className="btn btn--ghost" onClick={() => ref.current.showModal()}>{t.product.reserve}</button>
      <dialog ref={ref} aria-labelledby="res-h" style={{ maxWidth: 480 }} onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
        <div style={{ padding: 32, display: 'grid', gap: 16 }}>
          <h2 id="res-h" className="display-md">{t.product.reserve}</h2>
          {etat === 'ok' ? (
            <p className="status-ok" role="status">{t.product.reserveDone}</p>
          ) : (
            <form className="form" onSubmit={send}>
              <p className="hint">{p.nom}, {t.names.couleurs[coloris]}. {t.product.reserveHelp}</p>
              <div className="field">
                <label htmlFor="r-nom">{t.product.reserveName}</label>
                <input id="r-nom" name="nom" required autoComplete="name" aria-invalid={!!errs.nom} />
                {errs.nom && <p className="err">{errs.nom}</p>}
              </div>
              <div className="field">
                <label htmlFor="r-tel">{t.product.reservePhone}</label>
                <div className="phone"><span>+216</span><input id="r-tel" name="telephone" type="tel" inputMode="tel" required autoComplete="tel-national" aria-invalid={!!errs.telephone} /></div>
                {errs.telephone && <p className="err">{errs.telephone}</p>}
              </div>
              {etat === 'err' && !Object.keys(errs).length && <p className="err" role="alert">{t.booking.network}</p>}
              <button className="btn" type="submit" disabled={etat === 'envoi'}>{etat === 'envoi' ? t.common.sending : t.product.reserveSend}</button>
            </form>
          )}
        </div>
        <button type="button" className="icon-btn qv__close" aria-label={t.a11y.close} onClick={() => ref.current.close()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </dialog>
    </>
  )
}

function useRoll(value) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (reduce()) { setShown(value); return }
    const a = from.current, start = performance.now()
    let raf
    const step = (now) => {
      const k = Math.min(1, (now - start) / 200)
      setShown(Math.round(a + (value - a) * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(step); else from.current = value
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); from.current = value }
  }, [value])
  return shown
}

function Configurator({ p, coloris }) {
  const { lang, t, locale } = useI18n()
  const ajouter = usePanier((s) => s.ajouter)
  const [verres, setVerres] = useState(VERRES)
  useEffect(() => { getVerres().then((v) => v?.usage && setVerres(v)) }, [])

  const lentilles = p.categorie === 'lentilles'
  const solaire = p.categorie === 'solaire'
  const usages = solaire
    ? [{ code: 'solaires-origine', prix: 0 }, ...verres.usage.filter((u) => u.code === 'solaires-correctrices')]
    : verres.usage.filter((u) => u.code !== 'solaires-correctrices')

  const [usage, setUsage] = useState(solaire ? 'solaires-origine' : 'unifocaux')
  const [epaisseur, setEpaisseur] = useState('1.5')
  const [traitements, setTraitements] = useState(['antireflet'])
  const [rx, setRx] = useState(null)
  const [file, setFile] = useState(null)
  const [fileErr, setFileErr] = useState(null)
  const [vals, setVals] = useState(RX_VIDE)
  const [qte, setQte] = useState(1)
  const [rxErr, setRxErr] = useState(false)
  const [added, setAdded] = useState(false)
  const rxRef = useRef(null)

  const sansVerres = !lentilles && (usage === 'monture-seule' || usage === 'solaires-origine')
  const prixDe = (list, code) => list.find((o) => o.code === code)?.prix ?? 0
  const prixVerres = lentilles || sansVerres ? 0
    : prixDe(usages, usage) + prixDe(verres.epaisseur, epaisseur)
      + traitements.reduce((s, c) => s + (usage === 'solaires-correctrices' && c === 'photochromique' ? 0 : prixDe(verres.traitements, c)), 0)
  const total = (p.prix + prixVerres) * (lentilles ? qte : 1)
  const rolled = useRoll(total)
  const delta = (v) => (v ? `+ ${prix(v, locale)}` : t.product.included)
  const needRx = lentilles || !sansVerres

  function toggleT(c) { setTraitements(traitements.includes(c) ? traitements.filter((x) => x !== c) : [...traitements, c]) }

  function add() {
    if (needRx && (!rx || (rx === 'fichier' && !file))) {
      setRxErr(true)
      rxRef.current?.querySelector('input')?.focus()
      return
    }
    const id = ajouter({
      slug: p.slug, nom: p.nom, marque: p.marque, categorie: p.categorie, forme: p.forme, matiere: p.matiere, coloris, lentilles: p.lentilles ?? null,
      prix: p.prix, qte: lentilles ? qte : 1,
      verres: lentilles || sansVerres ? (sansVerres && !lentilles ? { usage, prix: 0 } : null)
        : { usage, epaisseur, traitements: usage === 'solaires-correctrices' ? traitements.filter((c) => c !== 'photochromique') : traitements, prix: prixVerres },
      rx: needRx ? rx : null,
    })
    if (rx === 'fichier' && file) ordonnances.set(id, file)
    if (rx === 'valeurs') valeursRx.set(id, vals)
    setAdded(true)
  }

  let n = 0
  return (
    <div className="config">
      {!lentilles && <h2 className="display-md" style={{ marginTop: 8 }}>{t.product.configure}</h2>}

      {!lentilles && (
        <fieldset className="step">
          <legend><span className="num">{++n}</span>{t.product.steps.usage}</legend>
          <div className="opts">
            {usages.map((u) => (
              <label className="opt" key={u.code}>
                <input type="radio" name="usage" checked={usage === u.code} onChange={() => setUsage(u.code)} />
                <span>{t.product.usage[u.code]} <small>{delta(u.prix)}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {!lentilles && !sansVerres && (
        <>
          <fieldset className="step">
            <legend><span className="num">{++n}</span>{t.product.steps.epaisseur}</legend>
            <div className="opts">
              {verres.epaisseur.map((o) => (
                <label className="opt" key={o.code}>
                  <input type="radio" name="epaisseur" checked={epaisseur === o.code} onChange={() => setEpaisseur(o.code)} />
                  <span dir="auto">{t.product.epaisseur[o.code]} <small>{delta(o.prix)}</small></span>
                </label>
              ))}
            </div>
            <p className="hint">{t.product.advised} : {t.product.epaisseur['1.6']}</p>
          </fieldset>
          <fieldset className="step">
            <legend><span className="num">{++n}</span>{t.product.steps.traitements}</legend>
            <div className="opts">
              {verres.traitements.map((o) => {
                const off = usage === 'solaires-correctrices' && o.code === 'photochromique'
                return (
                  <label className="opt" key={o.code}>
                    <input type="checkbox" checked={traitements.includes(o.code) && !off} disabled={off} onChange={() => toggleT(o.code)} />
                    <span>{t.product.traitements[o.code]} <small>{delta(o.prix)}</small></span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        </>
      )}

      {lentilles && (
        <div className="step">
          <label className="label" htmlFor="qte">{t.product.qty}</label>
          <select id="qte" className="select" style={{ width: 120 }} value={qte} onChange={(e) => setQte(+e.target.value)}>
            {[1, 2, 3, 4, 6].map((q) => <option key={q} value={q}>{q}</option>)}
          </select>
          {p.lentilles.rythme !== 'solution' && <p className="hint">{t.product.lensRx}</p>}
        </div>
      )}

      {needRx && !(lentilles && p.lentilles.rythme === 'solution') && (
        <fieldset className="step" ref={rxRef} aria-describedby={rxErr ? 'rx-err' : undefined}>
          <legend><span className="num">{++n}</span>{t.product.steps.ordonnance}</legend>
          <div className="opts">
            {['fichier', 'boutique', 'valeurs'].map((c) => (
              <label className="opt" key={c}>
                <input type="radio" name="rx" checked={rx === c} onChange={() => { setRx(c); setRxErr(false) }} />
                <span>{t.product.rx[c === 'fichier' ? 'upload' : c === 'boutique' ? 'shop' : 'values']}</span>
              </label>
            ))}
          </div>
          {rx === 'fichier' && <Upload file={file} onFile={(f) => { setFile(f); setRxErr(false) }} error={fileErr} setError={setFileErr} />}
          {rx === 'valeurs' && <RxValues value={vals} onChange={setVals} withAdd={usage === 'progressifs' || usage === 'lecture'} />}
          {rxErr && <p className="err" id="rx-err" role="alert">{t.product.rxMissing}</p>}
          <Privacy />
        </fieldset>
      )}

      {!lentilles && !sansVerres && (
        <p className="hint">{t.common.example}</p>
      )}

      <div className="pricebar">
        <div className="pricebar__in">
          <div className="pricebar__total">
            <span className="caption">{t.product.total}</span>
            <strong aria-hidden="true">{prix(rolled, locale)}</strong>
            <span className="sr" aria-live="polite">{t.product.total} : {prix(total, locale)}</span>
          </div>
          {added ? (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span className="status-ok" role="status">{t.product.added}</span>
              <Link className="btn" to={`/${lang}/panier`}>{t.product.viewCart}</Link>
            </div>
          ) : (
            <button type="button" className="btn" onClick={add}>{t.product.add}</button>
          )}
        </div>
      </div>
    </div>
  )
}
