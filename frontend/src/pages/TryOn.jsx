import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useI18n } from '../i18n/index.jsx'
import { FrameArt, FRONT } from '../components/FrameArt.jsx'
import { fond, useProduits } from '../components/Catalogue.jsx'
import { Privacy } from '../components/Rx.jsx'

// MediaPipe Face Landmarker, loaded only after the person presses a button. Frames and photos are
// processed in the browser and never uploaded or stored.
const MP_VERSION = '0.10.35'
const WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/wasm`
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

let landmarkerPromise = null
function getLandmarker() {
  landmarkerPromise ??= (async () => {
    const { FilesetResolver, FaceLandmarker } = await import('@mediapipe/tasks-vision')
    const fileset = await FilesetResolver.forVisionTasks(WASM)
    return FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
      runningMode: 'VIDEO', numFaces: 1,
    })
  })().catch((e) => { landmarkerPromise = null; throw e })
  return landmarkerPromise
}

// Landmarks used: 33 / 263 outer eye corners, 234 / 454 face sides.
function placement(lm, box, media) {
  const W = box.clientWidth, H = box.clientHeight
  const mw = media.videoWidth || media.naturalWidth, mh = media.videoHeight || media.naturalHeight
  const s = Math.max(W / mw, H / mh), dx = (W - mw * s) / 2, dy = (H - mh * s) / 2
  const P = (i) => ({ x: lm[i].x * mw * s + dx, y: lm[i].y * mh * s + dy })
  const a = P(33), b = P(263), l = P(234), r = P(454)
  const width = Math.hypot(r.x - l.x, r.y - l.y) * 1.04
  const angle = Math.atan2(b.y - a.y, b.x - a.x)
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, width, angle }
}

export default function TryOn() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const { lang, t } = useI18n()
  const frames = useProduits().filter((p) => p.categorie !== 'lentilles')
  const p = frames.find((x) => x.slug === slug) ?? frames[0]
  const coloris = p.coloris.includes(params.get('couleur')) ? params.get('couleur') : p.coloris[0]

  const [mode, setMode] = useState('idle') // idle | loading | camera | photo | error
  const [msg, setMsg] = useState('')
  const [pose, setPose] = useState(null)
  const box = useRef(null)
  const video = useRef(null)
  const img = useRef(null)
  const stream = useRef(null)
  const raf = useRef(0)
  const photoUrl = useRef(null)
  const fileInput = useRef(null)

  function stopCamera() {
    cancelAnimationFrame(raf.current)
    stream.current?.getTracks().forEach((tr) => tr.stop())
    stream.current = null
  }
  useEffect(() => () => { stopCamera(); if (photoUrl.current) URL.revokeObjectURL(photoUrl.current) }, [])

  async function startCamera() {
    setMode('loading'); setMsg(t.tryon.loading); setPose(null)
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
    } catch {
      setMode('error'); setMsg(t.tryon.denied); return
    }
    try {
      const lm = await getLandmarker()
      await lm.setOptions({ runningMode: 'VIDEO' })
      const v = video.current
      v.srcObject = stream.current
      await v.play()
      setMode('camera')
      let last = -1
      const loop = () => {
        if (v.readyState >= 2 && v.currentTime !== last) {
          last = v.currentTime
          const res = lm.detectForVideo(v, performance.now())
          const face = res.faceLandmarks?.[0]
          setPose(face ? placement(face, box.current, v) : null)
        }
        raf.current = requestAnimationFrame(loop)
      }
      loop()
    } catch {
      stopCamera(); setMode('error'); setMsg(t.tryon.failed)
    }
  }

  async function choisirPhoto(file) {
    if (!file) return
    stopCamera()
    if (photoUrl.current) URL.revokeObjectURL(photoUrl.current)
    photoUrl.current = URL.createObjectURL(file)
    setMode('loading'); setMsg(t.tryon.loading); setPose(null)
    try {
      const lm = await getLandmarker()
      await lm.setOptions({ runningMode: 'IMAGE' })
      const el = img.current
      el.src = photoUrl.current
      await el.decode()
      setMode('photo')
      requestAnimationFrame(() => {
        const face = lm.detect(el).faceLandmarks?.[0]
        if (face) setPose(placement(face, box.current, el))
        else setMsg(t.tryon.noFace)
      })
    } catch {
      setMode('error'); setMsg(t.tryon.failed)
    }
  }

  const pick = (s) => nav(`/${lang}/essayage/${s}`, { replace: true })
  const setColoris = (c) => { const n = new URLSearchParams(params); n.set('couleur', c); setParams(n, { replace: true }) }
  const h = pose ? (pose.width * FRONT.h) / FRONT.w : 0

  return (
    <div className="wrap">
      <div className="page-head">
        <h1 className="display-lg">{t.tryon.title}</h1>
        <p className="lead">{t.tryon.intro}</p>
      </div>
      <div className="tryon" style={{ paddingTop: 0 }}>
        <div>
          <div className="tryon__stage" ref={box}>
            <div className={mode === 'camera' ? 'mirror' : undefined} style={{ position: 'absolute', inset: 0 }}>
              <video ref={video} playsInline muted hidden={mode !== 'camera'} />
              <img ref={img} className="photo" alt="" hidden={mode !== 'photo'} />
              {pose && (mode === 'camera' || mode === 'photo') && (
                <div className="tryon__overlay" style={{ width: pose.width, height: h, transform: `translate(${pose.x - pose.width / 2}px, ${pose.y - h / 2}px) rotate(${pose.angle}rad)` }}>
                  <FrameArt forme={p.forme} matiere={p.matiere} coloris={coloris} />
                </div>
              )}
            </div>
            {(mode === 'idle' || mode === 'loading' || mode === 'error' || (!pose && mode !== 'loading')) && (
              <div className="tryon__msg ink" style={{ background: 'transparent' }}>
                {mode === 'idle' && <FrameArt forme={p.forme} matiere={p.matiere} coloris={coloris} className="art" />}
                <p role="status">{mode === 'idle' ? '' : mode === 'camera' && !pose ? t.tryon.noFace : msg}</p>
                {(mode === 'idle' || mode === 'error') && (
                  <div className="buy__acts" style={{ justifyContent: 'center' }}>
                    <button type="button" className="btn btn--gold" onClick={startCamera}>{t.tryon.start}</button>
                    <button type="button" className="btn btn--paper" onClick={() => fileInput.current.click()}>{t.tryon.photo}</button>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="buy__acts" style={{ marginTop: 16 }}>
            {mode === 'camera' && <button type="button" className="btn btn--ghost" onClick={() => { stopCamera(); setMode('idle'); setPose(null) }}>{t.tryon.stop}</button>}
            {(mode === 'camera' || mode === 'photo') && <button type="button" className="btn btn--ghost" onClick={() => fileInput.current.click()}>{t.tryon.photo}</button>}
            <input ref={fileInput} type="file" accept="image/*" hidden onChange={(e) => { choisirPhoto(e.target.files[0]); e.target.value = '' }} />
          </div>
          <p className="note" style={{ marginTop: 12 }}>{t.tryon.note}</p>
        </div>

        <div className="tryon__side">
          <Privacy text={t.tryon.privacy} />
          <div>
            <p className="label" id="to-frames">{t.tryon.choose}</p>
            <div className="tryon__frames" role="group" aria-labelledby="to-frames" style={{ marginTop: 12 }}>
              {frames.map((f) => (
                <button key={f.slug} type="button" aria-pressed={f.slug === p.slug} onClick={() => pick(f.slug)}>
                  <FrameArt forme={f.forme} matiere={f.matiere} coloris={f.coloris[0]} />
                  <span>{f.nom}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="label" id="to-col">{t.tryon.colour} : <span style={{ fontWeight: 400 }}>{t.names.couleurs[coloris]}</span></p>
            <div className="swatches" role="group" aria-labelledby="to-col" style={{ marginTop: 12 }}>
              {p.coloris.map((c) => <button key={c} type="button" style={{ background: fond(c) }} aria-pressed={c === coloris} aria-label={t.names.couleurs[c]} onClick={() => setColoris(c)} />)}
            </div>
          </div>
          <Link className="btn" to={`/${lang}/monture/${p.slug}?couleur=${coloris}`}>{t.tryon.toProduct}</Link>
        </div>
      </div>
    </div>
  )
}
