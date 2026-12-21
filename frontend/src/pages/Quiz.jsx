import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/index.jsx'
import { FaceIcon } from '../components/Faces.jsx'
import { FrameArt } from '../components/FrameArt.jsx'
import { Photo, photoDe, useProduits } from '../components/Catalogue.jsx'

function visage([large, proportion, machoire]) {
  if (proportion === 'long') return 'long'
  if (large === 'front' || machoire === 'pointue') return 'coeur'
  if (machoire === 'anguleuse' || large === 'machoire') return 'carre'
  if (machoire === 'arrondie' && (large === 'pommettes' || large === 'egal')) return 'rond'
  return 'ovale'
}

export default function Quiz() {
  const { lang, t } = useI18n()
  const [params, setParams] = useSearchParams()
  const produits = useProduits()
  const questions = t.quiz.q
  const answers = questions.map((_, i) => params.get(`r${i}`))
  const step = Math.min(+(params.get('etape') ?? 0), questions.length)
  const titleRef = useRef(null)
  useEffect(() => { titleRef.current?.focus() }, [step])

  const go = (n) => { const p = new URLSearchParams(params); p.set('etape', n); setParams(p) }
  const answer = (i, v) => { const p = new URLSearchParams(params); p.set(`r${i}`, v); setParams(p, { replace: true }) }

  if (step >= questions.length && answers.every(Boolean)) {
    const face = visage(answers)
    const info = t.quiz.faces[face]
    const formes = Object.keys(info.why)
    const categorie = answers[3] === 'soleil' ? 'solaire' : 'vue'
    const n = produits.filter((p) => p.categorie === categorie && formes.includes(p.forme)).length
    const qs = new URLSearchParams([['categorie', categorie], ...formes.map((f) => ['forme', f])])
    return (
      <div className="wrap quiz">
        <div className="result">
          <p className="caption">{t.quiz.result}</p>
          <h1 className="display-lg" tabIndex={-1} ref={titleRef}>{info.t}</h1>
          <p className="lead">{info.d}</p>
          <ul className="result__shapes">
            {formes.map((f) => (
              <li key={f}>
                {(() => {
                  const ex = produits.find((x) => x.forme === f && photoDe(x))
                  return ex
                    ? <div className="result__photo"><Photo name={photoDe(ex)} sizes="(max-width: 720px) 100vw, 30vw" /></div>
                    : <FrameArt forme={f} matiere="acetate" coloris={answers[4] === 'affirme' ? 'ecaille' : 'noir'} className="art" />
                })()}
                <span className="title">{t.names.formes[f]}</span>
                <span className="caption">{info.why[f]}</span>
              </li>
            ))}
          </ul>
          <div className="quiz__nav">
            <Link className="btn" to={`/${lang}/boutique?${qs}`}>{t.quiz.see(n)}</Link>
            <button type="button" className="btn btn--ghost" onClick={() => setParams({})}>{t.quiz.prev}</button>
          </div>
        </div>
      </div>
    )
  }

  const q = questions[step]
  const current = answers[step]
  return (
    <div className="wrap quiz">
      <div>
        <p className="caption">{t.quiz.title} · {t.quiz.step(step + 1, questions.length)}</p>
        <div className="quiz__progress" aria-hidden="true" style={{ marginTop: 12 }}><i style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (current) go(step + 1) }}>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 24 }}>
          <legend style={{ padding: 0 }}><h1 className="display-lg" tabIndex={-1} ref={titleRef}>{q.t}</h1></legend>
          <div className="quiz__opts">
            {Object.entries(q.o).map(([v, label]) => (
              <label className="qopt" key={v}>
                <input type="radio" name={`q${step}`} value={v} checked={current === v} onChange={() => answer(step, v)} />
                <span>{step === 0 && <FaceIcon shape={v} />}{step === 2 && <FaceIcon shape={{ arrondie: 'rond', anguleuse: 'carre', pointue: 'coeur' }[v]} />}{label}</span>
              </label>
            ))}
          </div>
          <div className="quiz__nav">
            {step > 0 && <button type="button" className="btn btn--ghost" onClick={() => go(step - 1)}>{t.quiz.prev}</button>}
            <button type="submit" className="btn" disabled={!current}>{t.quiz.next}</button>
          </div>
        </fieldset>
      </form>
    </div>
  )
}
