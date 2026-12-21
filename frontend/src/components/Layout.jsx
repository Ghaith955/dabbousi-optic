import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useParams } from 'react-router-dom'
import Lenis from 'lenis'
import { I18nProvider, LABELS, LANGS, NAMES, useI18n } from '../i18n/index.jsx'
import { usePanier } from '../lib/store.js'
import { postNewsletter } from '../lib/api.js'
import { BOUTIQUE } from '../data/catalogue.js'

export default function Layout() {
  const { lang } = useParams()
  const loc = useLocation()
  if (!LANGS.includes(lang)) {
    const rest = loc.pathname.split('/').slice(2).join('/')
    return <Navigate to={`/fr/${rest}`} replace />
  }
  return (
    <I18nProvider lang={lang}>
      <Shell />
    </I18nProvider>
  )
}

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Shell() {
  const { lang, t } = useI18n()
  const { pathname } = useLocation()
  const lenisRef = useRef(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  // Lenis only on fine pointers without reduced motion (DESIGN.md motion.smooth-scroll).
  useEffect(() => {
    if (reduce() || !matchMedia('(pointer: fine)').matches) return
    const lenis = new Lenis({ lerp: 0.1 })
    lenisRef.current = lenis
    let raf = requestAnimationFrame(function loop(time) { lenis.raf(time); raf = requestAnimationFrame(loop) })
    return () => { cancelAnimationFrame(raf); lenis.destroy(); lenisRef.current = null }
  }, [])

  // New page: back to the top, focus on the main region for keyboard and screen-reader users.
  useEffect(() => {
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname])

  const rest = pathname.split('/').slice(2).join('/')
  return (
    <>
      <title>{t.meta.title}</title>
      <meta name="description" content={t.meta.description} />
      {LANGS.map((l) => <link key={l} rel="alternate" hrefLang={l} href={`${location.origin}/${l}/${rest}`} />)}
      <link rel="alternate" hrefLang="x-default" href={`${location.origin}/fr/${rest}`} />
      <a className="skip" href="#main">{t.a11y.skip}</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="page-loading" role="status">{t.common.loading}</div>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}

function LangSwitch({ big }) {
  const { lang, t } = useI18n()
  const { pathname, search } = useLocation()
  const rest = pathname.split('/').slice(2).join('/')
  return (
    <div className={big ? 'langs langs--big' : 'langs'} role="group" aria-label={t.a11y.lang}>
      {LANGS.map((l) => (
        <Link key={l} to={`/${l}/${rest}${search}`} lang={l} hrefLang={l}
          aria-current={l === lang ? 'true' : undefined} aria-label={NAMES[l]}>{LABELS[l]}</Link>
      ))}
    </div>
  )
}

function CartLink() {
  const { lang, t } = useI18n()
  const n = usePanier((s) => s.items.reduce((a, i) => a + (i.qte ?? 1), 0))
  return (
    <Link className="cart-link" to={`/${lang}/panier`} aria-label={`${t.a11y.cart} (${n})`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Zm3 0a3 3 0 0 1 6 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      {n > 0 && <span className="cart-link__n">{n}</span>}
    </Link>
  )
}

function Header() {
  const { lang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const btn = useRef(null)
  const sheet = useRef(null)

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const main = document.getElementById('main'), foot = document.querySelector('.footer')
    ;[main, foot].forEach((el) => el && (el.inert = open))
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) sheet.current?.querySelector('a')?.focus()
    const onKey = (e) => { if (e.key === 'Escape' && open) { setOpen(false); btn.current?.focus() } }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  const L = (p) => `/${lang}/${p}`
  const links = [
    [L('boutique?categorie=vue'), t.nav.vue],
    [L('boutique?categorie=solaire'), t.nav.solaire],
    [L('boutique?categorie=lentilles'), t.nav.lentilles],
    [L('rendez-vous?service=examen'), t.nav.examen],
  ]
  return (
    <header className="nav">
      <div className="nav__in wrap">
        <Link to={`/${lang}`} className="logo" aria-label={t.a11y.home}>
          <svg viewBox="0 0 40 20" aria-hidden="true"><circle cx="10" cy="10" r="8" /><circle cx="30" cy="10" r="8" /><path d="M18 9q2-3 4 0" /></svg>
          <span>Dabbousi Optic</span>
        </Link>
        <nav className="nav__links" aria-label="Principal">
          {links.map(([to, label]) => <NavLink key={label} to={to}>{label}</NavLink>)}
        </nav>
        <div className="nav__end">
          <LangSwitch />
          <CartLink />
          <Link className="btn btn--sm nav__book" to={L('rendez-vous?service=examen')}>{t.nav.book}</Link>
          <button ref={btn} className="nav__menu" type="button" aria-expanded={open} aria-controls="menu-sheet" onClick={() => setOpen(!open)}>
            <span className="sr">{open ? t.a11y.close : t.a11y.menu}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}</svg>
          </button>
        </div>
      </div>
      <div id="menu-sheet" ref={sheet} className="sheet" hidden={!open}>
        <nav className="sheet__links" aria-label="Menu">
          {[...links, [L('quiz'), t.nav.quiz], [L('a-propos'), t.nav.about], [L('contact'), t.nav.contact], [L('faq'), t.nav.faq]].map(([to, label]) => (
            <Link key={label} to={to}>{label}</Link>
          ))}
        </nav>
        <LangSwitch big />
        <div className="sheet__cta">
          <Link className="btn btn--block" to={L('rendez-vous?service=examen')}>{t.common.bookExam}</Link>
          {BOUTIQUE.whatsapp && <a className="btn btn--whatsapp btn--block" href={`https://wa.me/${BOUTIQUE.whatsapp}`}>WhatsApp</a>}
        </div>
      </div>
    </header>
  )
}

function Footer() {
  const { lang, t } = useI18n()
  const [etat, setEtat] = useState(null)
  const L = (p) => `/${lang}/${p}`
  async function inscrire(e) {
    e.preventDefault()
    const email = new FormData(e.currentTarget).get('email')
    setEtat('envoi')
    try { await postNewsletter(email); setEtat('ok'); e.target.reset() } catch { setEtat('err') }
  }
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div className="footer__about">
          <p className="footer__name">Dabbousi Optic</p>
          <p>{t.footer.line}</p>
          {BOUTIQUE.whatsapp && <a className="btn btn--whatsapp btn--sm" href={`https://wa.me/${BOUTIQUE.whatsapp}`}>WhatsApp</a>}
        </div>
        <nav aria-label={t.nav.shop}>
          <p className="footer__h">{t.nav.shop}</p>
          <ul>
            <li><Link to={L('boutique?categorie=vue')}>{t.nav.vue}</Link></li>
            <li><Link to={L('boutique?categorie=solaire')}>{t.nav.solaire}</Link></li>
            <li><Link to={L('boutique?categorie=lentilles')}>{t.nav.lentilles}</Link></li>
            <li><Link to={L('quiz')}>{t.nav.quiz}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t.nav.about}>
          <p className="footer__h">{t.nav.about}</p>
          <ul>
            <li><Link to={L('rendez-vous?service=examen')}>{t.nav.examen}</Link></li>
            <li><Link to={L('a-propos')}>{t.nav.about}</Link></li>
            <li><Link to={L('contact')}>{t.nav.contact}</Link></li>
            <li><Link to={L('faq')}>{t.nav.faq}</Link></li>
          </ul>
        </nav>
        <form className="footer__news" onSubmit={inscrire} noValidate={false}>
          <label className="footer__h" htmlFor="nl-email">{t.footer.newsletter}</label>
          <div className="inline-field">
            <input id="nl-email" name="email" type="email" required autoComplete="email" spellCheck={false} placeholder={t.footer.email} />
            <button className="btn btn--sm" type="submit" disabled={etat === 'envoi'}>{t.footer.subscribe}</button>
          </div>
          <p className="footer__status" role="status">{etat === 'ok' ? t.footer.subscribed : etat === 'err' ? t.booking.network : ''}</p>
        </form>
      </div>
      <div className="wrap footer__base">
        <span>© {new Date().getFullYear()} {t.footer.rights}</span>
        <a href="/credits.html">{t.footer.credits}</a>
      </div>
    </footer>
  )
}
