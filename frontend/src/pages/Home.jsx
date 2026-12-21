import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useI18n } from '../i18n/index.jsx'
import { getAvis, getMarques } from '../lib/api.js'
import { aujourdhuiTunis, nomJour } from '../lib/format.js'
import { BOUTIQUE, HORAIRES, MARQUES } from '../data/catalogue.js'
import { FrameCard, useProduits } from '../components/Catalogue.jsx'
import LensButton from '../components/LensButton.jsx'

const IMG = '/assets/img/'
gsap.registerPlugin(ScrollTrigger)

export default function Home() {
  return (
    <>
      <Hero />
      <Band />
      <Nouveautes />
      <Collections />
      <QuizTeaser />
      <Services />
      <Brands />
      <Reviews />
      <InkTile />
      <Visit />
    </>
  )
}

const src = (n) => ({ src: `${IMG}u-${n}-800.webp`, srcSet: `${IMG}u-${n}-800.webp 800w, ${IMG}u-${n}-1600.webp 1600w` })

/* The one orchestrated moment: the photograph comes into focus like a lens finding its distance,
   the headline settles, then the frame drifts slower than the page while you scroll. */
function Hero() {
  const { lang, t } = useI18n()
  const root = useRef(null)

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      if (!sessionStorage.getItem('hero-vu')) {
        gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => sessionStorage.setItem('hero-vu', '1') })
          .from('.hero__photo', { filter: 'blur(18px)', scale: 1.08, duration: 1.6, clearProps: 'filter' }, 0)
          .from('.hero__h > span', { yPercent: 40, opacity: 0, duration: 1, stagger: 0.12 }, 0.35)
          .from('.hero__lede > *', { y: 14, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.9)
      }
      gsap.to('.hero__photo', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="hero" ref={root} aria-labelledby="hero-h">
      <img className="hero__photo" {...src('hero')} sizes="100vw" alt={t.home.heroAlt} fetchPriority="high" />
      <div className="hero__text wrap">
        <h1 id="hero-h" className="hero__h"><span>{t.home.h1a}</span> <span><em>{t.home.h1b}</em></span></h1>
        <div className="hero__lede">
          <p>{t.home.lede}</p>
          <div className="hero__acts">
            <LensButton to={`/${lang}/boutique?categorie=vue`}>{t.common.seeFrames}</LensButton>
            <LensButton to={`/${lang}/quiz`} icon="face" tone="glass">{t.nav.quiz}</LensButton>
          </div>
        </div>
      </div>
    </section>
  )
}

function Band() {
  const { lang, t } = useI18n()
  return (
    <section className="band" aria-labelledby="band-h">
      <img className="band__photo" {...src('vitrine')} sizes="100vw" alt="" loading="lazy" />
      <div className="band__text">
        <p className="eyebrow">{t.home.band.label}</p>
        <h2 id="band-h" className="display-lg">{t.home.band.title}</h2>
        <p>{t.home.band.text}</p>
        <LensButton to={`/${lang}/boutique`} tone="light">{t.common.seeFrames}</LensButton>
      </div>
    </section>
  )
}

function Nouveautes() {
  const { lang, t } = useI18n()
  const produits = useProduits()
  const liste = [...produits.filter((p) => p.nouveau), ...produits.filter((p) => !p.nouveau && p.categorie !== 'lentilles')].slice(0, 4)
  return (
    <section className="section wrap" aria-labelledby="new-h">
      <div className="sec-head">
        <h2 id="new-h" className="display-lg">{t.home.nouveautes}</h2>
        <Link className="link" to={`/${lang}/boutique?tri=nouveautes`}>{t.common.seeFrames}</Link>
      </div>
      <div className="grid grid--4">{liste.map((p) => <FrameCard key={p.slug} p={p} />)}</div>
    </section>
  )
}

function Collections() {
  const { lang, t } = useI18n()
  const L = (c) => `/${lang}/boutique?categorie=${c}`
  const tuiles = [['vue', 'plateau'], ['solaire', 'tabarka'], ['lentilles', 'iris']]
  return (
    <section className="section wrap" aria-labelledby="coll-h" style={{ paddingTop: 0 }}>
      <h2 id="coll-h" className="display-lg">{t.home.collections}</h2>
      <div className="collections">
        {tuiles.map(([c, img]) => (
          <Link key={c} className="coll" to={L(c)}>
            <img {...src(img)} sizes="(max-width: 834px) 100vw, 33vw" alt="" loading="lazy" />
            <span className="coll__text"><span className="display-md">{t.home[c].title}</span><p>{t.home[c].text}</p></span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function QuizTeaser() {
  const { lang, t } = useI18n()
  return (
    <section className="duo" aria-labelledby="quiz-h">
      <img {...src('portrait')} sizes="(max-width: 834px) 100vw, 50vw" alt="" loading="lazy" />
      <div className="duo__text">
        <h2 id="quiz-h" className="display-lg">{t.home.quizTitle}</h2>
        <p className="lead">{t.home.quizText}</p>
        <LensButton to={`/${lang}/quiz`} icon="face">{t.home.quizCta}</LensButton>
      </div>
    </section>
  )
}

function Services() {
  const { t } = useI18n()
  return (
    <section className="section wrap" aria-labelledby="serv-h">
      <div className="services-wrap">
        <div>
          <h2 id="serv-h" className="display-lg">{t.home.services}</h2>
          <ul className="services">
            {t.home.s.map((s) => <li key={s.t}><h3 className="title">{s.t}</h3><p>{s.d}</p></li>)}
          </ul>
        </div>
        <img className="services__photo" {...src('echelle')} sizes="(max-width: 834px) 100vw, 45vw" alt="" loading="lazy" />
      </div>
    </section>
  )
}

function Brands() {
  const { t } = useI18n()
  const [marques, setMarques] = useState(MARQUES)
  useEffect(() => { getMarques().then((m) => Array.isArray(m) && setMarques(m)) }, [])
  if (marques.length < 3) return null
  return (
    <section className="section wrap brands-sec" aria-labelledby="brands-h">
      <h2 id="brands-h" className="eyebrow">{t.home.brands}</h2>
      <ul className="brands">
        {marques.map((m) => <li key={m.slug}>{m.nom}</li>)}
      </ul>
    </section>
  )
}

// Real reviews only, from the API; the section does not render without them.
function Reviews() {
  const { t } = useI18n()
  const [avis, setAvis] = useState([])
  useEffect(() => { getAvis().then((a) => Array.isArray(a) && setAvis(a.slice(0, 3))) }, [])
  if (!avis.length) return null
  return (
    <section className="section wrap" aria-labelledby="rev-h" style={{ paddingTop: 0 }}>
      <h2 id="rev-h" className="display-lg">{t.home.reviews}</h2>
      <div className="reviews">
        {avis.map((a) => (
          <figure className="review" key={a.id}>
            <blockquote>{a.texte}</blockquote>
            <figcaption className="caption">{a.nom}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

function InkTile() {
  const { t } = useI18n()
  return (
    <section className="band band--end" aria-labelledby="ink-h">
      <img className="band__photo" {...src('boutique')} sizes="100vw" alt="" loading="lazy" />
      <div className="band__text">
        <h2 id="ink-h" className="display-lg">{t.home.inkTitle}</h2>
        <p>{t.home.inkText}</p>
        <LensButton href="#visit-h" icon="pin" tone="light">{t.common.visitUs}</LensButton>
      </div>
    </section>
  )
}

export function Hours() {
  const { t, locale } = useI18n()
  const today = aujourdhuiTunis()
  const map = Object.fromEntries(HORAIRES.map(([j, o, f]) => [j, `${o} – ${f}`]))
  return (
    <dl className="hours">
      {[0, 1, 2, 3, 4, 5, 6].map((j) => (
        <div key={j} style={{ display: 'contents' }} className={j === today ? 'is-today' : undefined}>
          <dt className={j === today ? 'is-today' : undefined}>{nomJour(j, locale)}{j === today && <span className="sr"> ({t.home.today})</span>}</dt>
          <dd className={j === today ? 'is-today' : undefined} dir="ltr" style={{ textAlign: 'start' }}>{map[j] ?? t.home.closed}</dd>
        </div>
      ))}
    </dl>
  )
}

function Visit() {
  const { t } = useI18n()
  return (
    <section className="section wrap" aria-labelledby="visit-h">
      <h2 id="visit-h" className="display-lg">{t.home.visit}</h2>
      <div className="visit">
        <address className="addr">
          <span>{BOUTIQUE.quartier}<br />{BOUTIQUE.ville}</span>
          <LensButton href={BOUTIQUE.carte} icon="map" tone="line" target="_blank" rel="noopener">{t.home.directions}</LensButton>
        </address>
        <div>
          <h3 className="label" style={{ marginBottom: 12 }}>{t.home.hours}</h3>
          <Hours />
        </div>
      </div>
    </section>
  )
}
