import { useEffect, useState } from 'react'

const IMG = '/assets/img/'
const MAP = 'https://www.openstreetmap.org/search?query=Centre-ville%20Tunis'

// Shown until the Django API answers, and if it is down: the same four frames as the seed fixture.
const MONTURES_DE_SECOURS = [
  { id: 1, nom: 'Rania', matiere: 'Acétate', coloris: 'Écaille rose', prix: 390, image: 'assets/img/photo-f187475246.webp' },
  { id: 2, nom: 'Soleil', matiere: 'Acétate', coloris: 'Ambre miel', prix: 340, image: 'assets/img/photo-f187475237.webp' },
  { id: 3, nom: 'Carthage', matiere: 'Acétate', coloris: 'Écaille brune', prix: 460, image: 'assets/img/photo-f88052203.webp' },
  { id: 4, nom: "Fil d'or", matiere: 'Titane', coloris: 'Or fin', prix: 520, image: 'assets/img/photo-f145537445.webp' },
]

const ALTS = {
  'photo-f187475246.webp': 'Monture ronde en acétate écaille rose posée sur une table en bois',
  'photo-f187475237.webp': 'Monture ronde couleur ambre posée sur une table en bois',
  'photo-f88052203.webp': 'Monture ovale en écaille brune, branches fines, sur fond gris clair',
  'photo-f145537445.webp': 'Monture fine en métal doré devant son étui ouvert',
}

const Arrow = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
)

function loadKit() {
  if (window.__kitLoaded) return
  window.__kitLoaded = true
  for (const src of ['/assets/system.js', '/assets/motion/motion.js', '/assets/layout/layout.js']) {
    const s = document.createElement('script')
    s.type = 'module'
    s.src = src
    document.body.appendChild(s)
  }
}

function demain() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">Aller au contenu</a>
        <a className="nav__logo" href="#top"><span className="mark" data-mark="stack" aria-hidden="true"></span>Dabbousi Optic</a>
        <nav className="nav__links" aria-label="Principal">
          <div className="nav__item">
            <a className="nav__link" href="#collection">Montures <svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
            <div className="nav__menu">
              <div className="wrap grid">
                <a className="menu-card span-4" href="#collection">
                  <div className="panel"><img className="frame__img" src={IMG + 'photo-f187475246-960.webp'} alt="Monture écaille rose sur une table en bois" /></div>
                  <span className="t-card">La collection</span>
                  <span className="t-small muted">Quatre montures en acétate et titane</span>
                </a>
                <a className="menu-card span-4" href="#atelier">
                  <div className="panel"><img className="frame__img" src={IMG + 'photo-f141954826-960.webp'} alt="Lunettes anciennes alignées dans une vitrine" /></div>
                  <span className="t-card">L'atelier</span>
                  <span className="t-small muted">Examen, lentilles, ajustage</span>
                </a>
                <a className="menu-card span-4" href="#rendez-vous">
                  <div className="panel"><img className="frame__img" src={IMG + 'photo-f116289625-960.webp'} alt="Lunettes noires posées sur un vieux livre" /></div>
                  <span className="t-card">Rendez-vous</span>
                  <span className="t-small muted">Réponse par e-mail sous 24 h</span>
                </a>
              </div>
            </div>
          </div>
          <div className="nav__item"><a className="nav__link" href="#atelier">Atelier</a></div>
          <div className="nav__item"><a className="nav__link" href="#visit">Venir</a></div>
        </nav>
        <div className="nav__actions">
          <a className="btn btn--primary" href="#rendez-vous">Réserver</a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero hero--place" data-enter aria-labelledby="hero-h">
      <img className="hero__bg" data-phone-fill src={IMG + 'photo-f46498640.webp'} alt="Lunettes à fine monture posées sur une table en bois, leur ombre dorée au soleil" style={{ '--ly-pos': '50% 55%' }} fetchpriority="high" data-source="stand-in" data-subject="lunettes" />
      <div className="wrap"><div className="hero-text">
        <div className="hero__text">
          <h1 id="hero-h">Opticienne et examens de vue à Tunis</h1>
          <p className="hero__lead">Examen de vue sur rendez-vous, du lundi au samedi, <span data-assumed>de 9 h à 19 h</span>.</p>
          <div className="btn-row"><a className="btn btn--primary" href="#rendez-vous">Prendre rendez-vous<Arrow /></a></div>
        </div>
      </div></div>
    </section>
  )
}

function Visit() {
  return (
    <section className="section" id="visit" data-place="visit" aria-labelledby="visit-h">
      <div className="wrap grid grid--top">
        <div className="span-6 stack-6">
          <h2 id="visit-h">Horaires et adresse de la boutique</h2>
          <div className="visit visit--card">
            <div className="visit__head"><p className="t-label muted">Horaires</p><p className="t-small" data-open-now></p></div>
            <div className="visit__cols">
              <div className="visit__col stack-4">
                <address className="visit__address" data-assumed>Centre-ville<br />Tunis</address>
                <a className="link" href={MAP}>Voir le quartier</a>
              </div>
              <div className="visit__col">
                <dl className="hours" data-tz="Africa/Tunis" data-assumed>
                  <dt>Lun. au ven.</dt><dd>9:00 à 19:00</dd>
                  <dt>Samedi</dt><dd>9:00 à 17:00</dd>
                  <dt>Dimanche</dt><dd>Fermé</dd>
                </dl>
              </div>
            </div>
            <ul className="visit__rows">
              <li><span>Examen de vue</span><span>Sur rendez-vous, 30 minutes</span></li>
              <li><span>Ajustage</span><span>Sans rendez-vous</span></li>
            </ul>
          </div>
        </div>
        <a className="pl-photo span-6 start-7 ph" href="#atelier">
          <img src={IMG + 'photo-f186152703.webp'} alt="Lunettes à monture fine posées sur une table claire près d'une fenêtre" loading="lazy" data-source="stand-in" data-subject="lunettes" />
        </a>
      </div>
    </section>
  )
}

function Collection({ montures }) {
  return (
    <section className="section" id="collection" aria-labelledby="collection-h">
      <div className="wrap">
        <div className="grid grid--top">
          <div className="span-6 section-head">
            <h2 id="collection-h">Collection de montures</h2>
            <p>Quatre modèles cette saison, prix de la monture seule. Les verres se chiffrent après l'examen de vue.</p>
          </div>
          <ul className="rows span-6 start-7">
            {montures.map((m) => (
              <li key={m.id}>
                <span className="rows__name">{m.nom}<small>{m.matiere}, {m.coloris}</small></span>
                <span className="rows__value" data-assumed>{m.prix} DT</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid strip">
          {montures.slice(0, 4).map((m) => {
            const file = m.image.split('/').pop()
            return (
              <a key={m.id} className="span-3 ph" href="#rendez-vous" aria-label={`Essayer ${m.nom} en boutique`}>
                <img src={'/' + m.image.replace(/^\//, '')} alt={ALTS[file] || `Monture ${m.nom}, ${m.coloris}`} loading="lazy" data-source="stand-in" data-subject="monture" />
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Statement() {
  return (
    <section className="section statement" id="maison" data-moment="word-highlight" aria-label="La maison">
      <div className="wrap">
        <p className="t-label">La maison</p>
        <p className="mo-wh__text">Chez Dabbousi Optic, on mesure d'abord et on conseille ensuite. Une monture se choisit à la lumière du jour, face au miroir, avec le temps qu'il faut, puis elle se règle sur votre visage avant de <strong>quitter la boutique</strong>.</p>
      </div>
    </section>
  )
}

function Atelier() {
  return (
    <section className="section" id="atelier" aria-labelledby="atelier-h">
      <div className="wrap grid grid--top">
        <div className="span-6 stack-6">
          <div className="section-head">
            <h2 id="atelier-h">Atelier de montage et services</h2>
            <p>Les verres sont montés, centrés et contrôlés sur place. Vous repartez avec des lunettes réglées à votre visage.</p>
          </div>
          <ul className="rows">
            <li><span className="rows__name">Examen de vue<small>Acuité, réfraction et vision de près</small></span></li>
            <li><span className="rows__name">Lentilles de contact<small>Première adaptation et suivi</small></span></li>
            <li><span className="rows__name">Ajustage et réparation<small>Plaquettes, vis et branches</small></span></li>
          </ul>
          <p><a className="link" href="#rendez-vous">Réserver un examen<Arrow /></a></p>
        </div>
        <a className="pl-photo span-6 start-7 ph" href="#rendez-vous">
          <img src={IMG + 'photo-f141954826.webp'} alt="Lunettes anciennes en métal et en écaille alignées dans une vitrine" loading="lazy" data-source="stand-in" data-subject="lunettes" />
        </a>
      </div>
    </section>
  )
}

function RendezVous() {
  return (
    <section className="section" id="rendez-vous" aria-labelledby="rdv-h">
      <div className="wrap grid grid--top">
        <div className="span-6 stack-6">
          <div className="section-head">
            <h2 id="rdv-h">Rendez-vous à la boutique</h2>
            <p>Choisissez un jour et un moment. Nous confirmons l'heure par e-mail sous 24 h.</p>
          </div>
          <form className="form" action="/api/rendez-vous/" method="post" data-endpoint="/api/rendez-vous/"
            data-sent="Votre demande est envoyée. Nous confirmons l'heure par e-mail sous 24 h."
            data-failed="L'envoi n'a pas abouti. Réessayez dans un instant." noValidate>
            <div className="field"><label htmlFor="f-nom">Nom</label>
              <input id="f-nom" name="nom" type="text" autoComplete="name" required aria-describedby="f-nom-err" />
              <p className="field__error" id="f-nom-err" hidden>Écrivez le nom du rendez-vous.</p></div>
            <div className="field"><label htmlFor="f-email">E-mail</label>
              <input id="f-email" name="email" type="email" autoComplete="email" inputMode="email" required aria-describedby="f-email-err" />
              <p className="field__error" id="f-email-err" hidden>Écrivez une adresse avec un @, comme nom@exemple.tn.</p></div>
            <div className="field"><label htmlFor="f-motif">Motif</label>
              <select id="f-motif" name="motif" required defaultValue="examen" aria-describedby="f-motif-err">
                <option value="examen">Examen de vue</option>
                <option value="essayage">Essayage de montures</option>
                <option value="lentilles">Lentilles de contact</option>
                <option value="ajustage">Ajustage ou réparation</option>
              </select>
              <p className="field__error" id="f-motif-err" hidden>Choisissez un motif.</p></div>
            <div className="field"><label htmlFor="f-date">Date</label>
              <input id="f-date" name="date" type="date" min={demain()} required aria-describedby="f-date-err" />
              <p className="field__error" id="f-date-err" hidden>Choisissez un jour à partir de demain, hors dimanche.</p></div>
            <div className="field"><label htmlFor="f-creneau">Moment</label>
              <select id="f-creneau" name="creneau" required defaultValue="matin" aria-describedby="f-creneau-err">
                <option value="matin">Matin</option>
                <option value="apres-midi">Après-midi</option>
              </select>
              <p className="field__error" id="f-creneau-err" hidden>Choisissez le matin ou l'après-midi.</p></div>
            <div className="btn-row"><button className="btn btn--primary" type="submit">Prendre rendez-vous</button></div>
            <p className="form__status" role="status" data-form-status></p>
          </form>
        </div>
        <div className="pl-photo span-6 start-7 ph">
          <img src={IMG + 'photo-f157888844.webp'} alt="Lunettes à monture fine posées sur un étui en cuir brun" loading="lazy" data-source="stand-in" data-subject="lunettes" />
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer closing" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--word">
          <div className="section-head--split">
            <div><h2 id="close-h">Passez nous voir</h2><p className="t-lead">L'ajustage se fait sans rendez-vous, pendant les heures d'ouverture.</p></div>
            <a className="btn btn--primary" href={MAP}>Voir le quartier<Arrow /></a>
          </div>
          <p className="close__word" aria-hidden="true">Dabbousi Optic</p>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href="#top"><span className="mark" data-mark="stack" aria-hidden="true"></span>Dabbousi Optic</a>
              <p className="footer__lede">Opticienne à Tunis : examens de vue, montures et lentilles.</p>
            </div>
            <div className="span-2 footer__col"><h3>Montures</h3><ul><li><a href="#collection">Collection</a></li><li><a href="#maison">La maison</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Atelier</h3><ul><li><a href="#atelier">Services</a></li><li><a href="#rendez-vous">Rendez-vous</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Venir</h3><ul><li><a href="#visit">Horaires</a></li><li><a href={MAP}>Le quartier</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Contact</h3><ul><li><a href="mailto:bonjour@dabbousi-optic.example">E-mail</a></li><li><a href="#rendez-vous">Formulaire</a></li></ul></div>
          </div>
          <div className="footer__legal">
            <span>&copy; 2026 Dabbousi Optic</span>
            <a className="credits" href="/credits.html">Photographies via Wikimedia Commons</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const [montures, setMontures] = useState(null)

  useEffect(() => {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 2500)
    fetch('/api/montures/', { signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => setMontures(Array.isArray(data) && data.length ? data : MONTURES_DE_SECOURS))
      .catch(() => setMontures(MONTURES_DE_SECOURS))
      .finally(() => clearTimeout(timer))
    return () => ctrl.abort()
  }, [])

  // The kit (system.js, motion.js, layout.js) scans the DOM once: load it after the page is drawn.
  useEffect(() => { if (montures) requestAnimationFrame(loadKit) }, [montures])

  return (
    <>
      <Nav />
      <main id="top">
        <Hero />
        <Visit />
        <Collection montures={montures || MONTURES_DE_SECOURS} />
        <Statement />
        <Atelier />
        <RendezVous />
      </main>
      <Footer />
      <nav className="actionbar" aria-label="Actions rapides">
        <a className="btn btn--primary" href="#rendez-vous">Prendre rendez-vous</a>
      </nav>
    </>
  )
}
