import { useId, useRef, useState } from 'react'
import { useI18n } from '../i18n/index.jsx'

const MAX = 10 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'application/pdf']
const EXT = /\.(jpe?g|png|heic|heif|pdf)$/i

export function Privacy({ text }) {
  const { t } = useI18n()
  return (
    <p className="privacy">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
      {text ?? t.upload.privacy}
    </p>
  )
}

// Prescription upload: a real button inside the drop zone (dragging is never the only way, WCAG 2.5.7).
export function Upload({ file, onFile, error, setError }) {
  const { t } = useI18n()
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const id = useId()

  function take(f) {
    if (!f) return
    if (!(TYPES.includes(f.type) || EXT.test(f.name))) { setError(t.upload.badType); return }
    if (f.size > MAX) { setError(t.upload.tooBig(Math.round(f.size / 1048576))); return }
    setError(null); onFile(f)
  }
  return (
    <div className={over ? 'upload is-over' : 'upload'}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]) }}>
      {file ? (
        <div className="upload__file">
          <svg viewBox="0 0 24 24" width="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 3h8l4 4v14H6z M14 3v4h4" /></svg>
          <span>{file.name}</span>
          <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer', minHeight: 44 }} onClick={() => { onFile(null); input.current.value = '' }}>{t.common.remove}</button>
        </div>
      ) : (
        <>
          <p className="label">{t.upload.drop}</p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => input.current.click()} aria-describedby={`${id}-f`}>{t.upload.choose}</button>
          <p className="hint" id={`${id}-f`}>{t.upload.formats}</p>
        </>
      )}
      <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/heic,image/heif,.heic,application/pdf"
        onChange={(e) => take(e.target.files[0])} />
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  )
}

const range = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => +(a + i * s).toFixed(2))
const SPH = range(-12, 8, 0.25)
const CYL = range(-6, 0, 0.25)
const AXE = range(0, 180, 1)
const ADD = range(0, 3.5, 0.25)
const fmt = (v) => (v > 0 ? '+' : '') + v.toFixed(2)

export function RxValues({ value, onChange, withAdd }) {
  const { t } = useI18n()
  const set = (eye, k, v) => onChange({ ...value, [eye]: { ...value[eye], [k]: v } })
  const sel = (eye, k, list, f = fmt) => (
    <select aria-label={`${t.upload.eye[eye]} : ${t.upload[k]}`} value={value[eye][k]} onChange={(e) => set(eye, k, +e.target.value)} dir="ltr">
      {list.map((v) => <option key={v} value={v}>{f(v)}</option>)}
    </select>
  )
  return (
    <div className="rx-values">
      <div className="rx-row caption" aria-hidden="true"><span /><span>{t.upload.sph}</span><span>{t.upload.cyl}</span><span>{t.upload.axe}</span><span>{withAdd ? t.upload.add : ''}</span></div>
      {['od', 'og'].map((eye) => (
        <div className="rx-row" key={eye}>
          <span className="label">{t.upload.eye[eye]}</span>
          {sel(eye, 'sph', SPH)}
          {sel(eye, 'cyl', CYL)}
          {sel(eye, 'axe', AXE, (v) => `${v}°`)}
          {withAdd ? sel(eye, 'add', ADD) : <span />}
        </div>
      ))}
    </div>
  )
}

export const RX_VIDE = { od: { sph: 0, cyl: 0, axe: 0, add: 0 }, og: { sph: 0, cyl: 0, axe: 0, add: 0 } }
