import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/index.jsx'
import { erreursChamps, getCreneaux, getProchainsJours, postRendezVous } from '../lib/api.js'
import { jourCourt, jourLong } from '../lib/format.js'
import { BOUTIQUE } from '../data/catalogue.js'

const SERVICES = ['examen', 'lentilles', 'essayage', 'ajustage']
const iso = (d) => d.toISOString().slice(0, 10)
const plusJours = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d) }
const chiffres = (v) => v.replace(/\D/g, '').replace(/^(00216|216)(?=\d{8}$)/, '')

export default function Booking() {
  const { t, locale } = useI18n()
  const [params] = useSearchParams()
  const [service, setService] = useState(SERVICES.includes(params.get('service')) ? params.get('service') : 'examen')
  const [jours, setJours] = useState(null)
  const [date, setDate] = useState('')
  const [autre, setAutre] = useState(false)
  const [creneaux, setCreneaux] = useState({ etat: 'idle', liste: [], erreur: null })
  const [heure, setHeure] = useState('')
  const [errs, setErrs] = useState({})
  const [envoi, setEnvoi] = useState(false)
  const [global, setGlobal] = useState('')
  const [fait, setFait] = useState(null)
  const slotsRef = useRef(null)
  const summaryRef = useRef(null)
  const doneRef = useRef(null)
  const formRef = useRef(null)

  useEffect(() => {
    getProchainsJours(14).then((j) => {
      setJours(j)
      const premier = j.find((x) => x.libres > 0)
      if (premier) setDate(premier.date)
    }).catch(() => setJours([]))
  }, [])

  function charger(d, focus) {
    setHeure('')
    if (!d) return
    setCreneaux({ etat: 'load', liste: [], erreur: null })
    getCreneaux(d)
      .then((r) => {
        setCreneaux({ etat: 'ok', liste: r.creneaux, erreur: r.erreur })
        if (focus) requestAnimationFrame(() => slotsRef.current?.querySelector('input')?.focus())
      })
      .catch(() => setCreneaux({ etat: 'err', liste: [], erreur: null }))
  }
  useEffect(() => { charger(date) }, [date])

  const prochain = jours?.find((j) => j.libres > 0)
  const matin = creneaux.liste.filter((h) => h < '13:00')
  const aprem = creneaux.liste.filter((h) => h >= '13:00')
  const libreSuivant = jours?.find((j) => j.date > date && j.libres > 0)

  function choisirHeure(h) {
    setHeure(h); setErrs((e) => ({ ...e, heure: undefined }))
    requestAnimationFrame(() => document.getElementById('f-nom')?.focus({ preventScroll: false }))
  }

  function valider(fd) {
    const e = {}
    if ((fd.get('nom') || '').trim().length < 2) e.nom = t.booking.errors.nom
    if (chiffres(fd.get('telephone') || '').length !== 8) e.telephone = t.booking.errors.telephone
    const mail = (fd.get('email') || '').trim()
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) e.email = t.booking.errors.email
    if (!date) e.date = t.booking.errors.date
    if (!heure) e.heure = t.booking.errors.heure
    return e
  }

  function montrer(e) {
    setErrs(e)
    const keys = Object.keys(e)
    requestAnimationFrame(() => {
      if (keys.length > 1) summaryRef.current?.focus()
      else if (keys[0] === 'heure') (slotsRef.current?.querySelector('input') ?? slotsRef.current)?.focus()
      else document.getElementById(`f-${keys[0]}`)?.focus()
    })
  }

  async function envoyer(ev) {
    ev.preventDefault()
    setGlobal('')
    const fd = new FormData(ev.currentTarget)
    const e = valider(fd)
    if (Object.keys(e).length) { montrer(e); return }
    const premiere = fd.get('premiere') ? '[Première visite] ' : ''
    setEnvoi(true)
    try {
      await postRendezVous({
        nom: fd.get('nom').trim(), telephone: fd.get('telephone'), email: (fd.get('email') || '').trim(),
        motif: service, date, heure, message: premiere + (fd.get('message') || ''),
      })
      setFait({ service, date, heure })
      requestAnimationFrame(() => doneRef.current?.focus())
    } catch (err) {
      const st = err?.response?.status
      if (st === 429) setGlobal(t.booking.tooMany)
      else if (st === 400) {
        const f = erreursChamps(err)
        if (f.heure) charger(date)
        montrer(f)
      } else setGlobal(t.booking.network)
    } finally {
      setEnvoi(false)
    }
  }

  if (fait) return <Done fait={fait} onNew={() => { setFait(null); setHeure(''); charger(date); getProchainsJours(14).then(setJours) }} refEl={doneRef} />

  const nbErr = Object.values(errs).filter(Boolean).length
  return (
    <div className="wrap book">
      <div className="page-head" style={{ paddingTop: 0 }}>
        <h1 className="display-lg">{t.booking.title}</h1>
        <p className="lead">{t.booking.lede}</p>
      </div>

      <form ref={formRef} className="form" onSubmit={envoyer} noValidate onInput={() => global && setGlobal('')}>
        {nbErr > 1 && (
          <div className="summary" ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby="sum-h">
            <p id="sum-h" className="label">{t.booking.summaryTitle(nbErr)}</p>
            <ul>{Object.entries(errs).filter(([, v]) => v).map(([k, v]) => <li key={k}><a href={k === 'heure' || k === 'date' ? '#slots' : `#f-${k}`}>{v}</a></li>)}</ul>
          </div>
        )}

        <fieldset className="step" style={{ borderTop: 0 }}>
          <legend>{t.booking.service}</legend>
          <div className="opts">
            {SERVICES.map((s) => (
              <label className="opt" key={s}>
                <input type="radio" name="motif" value={s} checked={service === s} onChange={() => setService(s)} />
                <span>{t.booking.services[s]} <small>{t.booking.durations[s]}</small></span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="step">
          <legend>{t.booking.day}</legend>
          {prochain && creneaux.etat === 'ok' && date === prochain.date && creneaux.liste[0] && !heure && (
            <button type="button" className="btn btn--ghost btn--sm" style={{ justifySelf: 'start' }} onClick={() => choisirHeure(creneaux.liste[0])}>
              {t.booking.next(`${jourLong(prochain.date, locale)}, ${creneaux.liste[0]}`)}
            </button>
          )}
          {jours === null ? <p className="hint">{t.common.loading}</p> : (
            <div className="days" role="radiogroup" aria-label={t.booking.day}>
              {jours.map((j) => {
                const d = jourCourt(j.date, locale)
                return (
                  <label className="day" key={j.date}>
                    <input type="radio" name="jour" value={j.date} checked={date === j.date} disabled={!j.libres}
                      onChange={() => { setDate(j.date); setAutre(false); setErrs((e) => ({ ...e, date: undefined })) }} aria-label={jourLong(j.date, locale)} />
                    <span><small>{d.jour}</small><b>{d.num}</b><small>{j.libres ? d.mois : t.booking.full}</small></span>
                  </label>
                )
              })}
            </div>
          )}
          <div>
            {!autre ? (
              <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer', minHeight: 44, padding: 0 }} onClick={() => setAutre(true)}>{t.booking.otherDate}</button>
            ) : (
              <div className="field" style={{ maxWidth: 260 }}>
                <label htmlFor="f-date">{t.booking.otherDate}</label>
                <input id="f-date" type="date" min={plusJours(1)} max={plusJours(90)} value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={!!errs.date} />
              </div>
            )}
          </div>
          {errs.date && <p className="err">{errs.date}</p>}
        </fieldset>

        <fieldset className="step" id="slots" ref={slotsRef} tabIndex={-1} aria-describedby="slots-state">
          <legend>{t.booking.time}</legend>
          <div className="slots">
            <p id="slots-state" className="hint" aria-live="polite">
              {!date ? t.booking.pickDay
                : creneaux.etat === 'load' ? t.booking.searching
                : creneaux.etat === 'err' ? t.booking.loadError
                : creneaux.erreur ? creneaux.erreur
                : creneaux.etat === 'ok' && !creneaux.liste.length ? t.booking.noSlots : ''}
            </p>
            {creneaux.etat === 'err' && <button type="button" className="btn btn--ghost btn--sm" style={{ justifySelf: 'start' }} onClick={() => charger(date)}>{t.common.retry}</button>}
            {creneaux.etat === 'ok' && !creneaux.liste.length && libreSuivant && (
              <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer', justifySelf: 'start', minHeight: 44, padding: 0 }} onClick={() => setDate(libreSuivant.date)}>{t.booking.nextDay}</button>
            )}
            {[[t.booking.morning, matin], [t.booking.afternoon, aprem]].map(([titre, liste]) => liste.length > 0 && (
              <div className="slots__group" key={titre} role="radiogroup" aria-label={titre}>
                <p className="caption">{titre}</p>
                <div className="slots__grid">
                  {liste.map((h) => (
                    <label className="opt" key={h}>
                      <input type="radio" name="heure" value={h} checked={heure === h} onChange={() => choisirHeure(h)} aria-invalid={!!errs.heure} />
                      <span dir="ltr">{h}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            {errs.heure && <p className="err" id="f-heure-err">{errs.heure}</p>}
          </div>
        </fieldset>

        <fieldset className="step">
          <legend>{t.booking.you}</legend>
          <div className="form">
            <Field id="nom" label={t.booking.name} err={errs.nom} autoComplete="name" required />
            <div className="field">
              <label htmlFor="f-telephone">{t.booking.phone}</label>
              <div className="phone"><span>+216</span>
                <input id="f-telephone" name="telephone" type="tel" inputMode="tel" autoComplete="tel-national" required
                  aria-invalid={!!errs.telephone} aria-describedby="f-telephone-h f-telephone-err" />
              </div>
              <p className="hint" id="f-telephone-h">{t.booking.phoneHelp}</p>
              {errs.telephone && <p className="err" id="f-telephone-err">{errs.telephone}</p>}
            </div>
            <Field id="email" type="email" label={`${t.booking.email} (${t.common.optional})`} err={errs.email} autoComplete="email" spellCheck={false} />
            <label className="check-line"><input type="checkbox" name="premiere" /> {t.booking.firstVisit}</label>
            <div className="field">
              <label htmlFor="f-message">{t.booking.message} ({t.common.optional})</label>
              <textarea id="f-message" name="message" maxLength={1000} />
            </div>
          </div>
        </fieldset>

        {global && <p className="err" role="alert">{global}</p>}
        <button className="btn" type="submit" disabled={envoi} style={{ justifySelf: 'start' }}>{envoi ? t.common.sending : t.booking.confirm}</button>
      </form>
    </div>
  )
}

function Field({ id, label, err, type = 'text', ...rest }) {
  return (
    <div className="field">
      <label htmlFor={`f-${id}`}>{label}</label>
      <input id={`f-${id}`} name={id} type={type} aria-invalid={!!err} aria-describedby={err ? `f-${id}-err` : undefined} {...rest} />
      {err && <p className="err" id={`f-${id}-err`}>{err}</p>}
    </div>
  )
}

function ics({ service, date, heure }, titre) {
  const [y, m, d] = date.split('-'), [h, mi] = heure.split(':')
  const start = `${y}${m}${d}T${h}${mi}00`
  const endMin = +h * 60 + +mi + 30
  const end = `${y}${m}${d}T${String(Math.floor(endMin / 60)).padStart(2, '0')}${String(endMin % 60).padStart(2, '0')}00`
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dabbousi Optic//FR', 'BEGIN:VEVENT',
    `UID:${date}-${heure}-${service}@dabbousi-optic`, `DTSTART;TZID=Africa/Tunis:${start}`, `DTEND;TZID=Africa/Tunis:${end}`,
    `SUMMARY:${titre} – Dabbousi Optic`, `LOCATION:${BOUTIQUE.quartier}, ${BOUTIQUE.ville}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  return URL.createObjectURL(new Blob([body], { type: 'text/calendar' }))
}

function Done({ fait, onNew, refEl }) {
  const { t, locale } = useI18n()
  const titre = t.booking.services[fait.service]
  const [url] = useState(() => ics(fait, titre))
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return (
    <div className="wrap book">
      <div className="confirm" role="status">
        <h1 className="display-lg" tabIndex={-1} ref={refEl}>{t.booking.done}</h1>
        <p className="confirm__sum">{t.booking.doneText(titre, `${jourLong(fait.date, locale)}, ${fait.heure}`)}</p>
        <p className="caption">{BOUTIQUE.quartier}, {BOUTIQUE.ville}</p>
        <div className="confirm__acts">
          <a className="btn" href={url} download="rendez-vous-dabbousi.ics">{t.booking.addCal}</a>
          <a className="btn btn--ghost" href={BOUTIQUE.carte} target="_blank" rel="noopener">{t.home.directions}</a>
          {BOUTIQUE.whatsapp && <a className="btn btn--whatsapp" href={`https://wa.me/${BOUTIQUE.whatsapp}`}>WhatsApp</a>}
        </div>
        <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer', minHeight: 44, padding: 0 }} onClick={onNew}>{t.booking.newOne}</button>
      </div>
    </div>
  )
}
