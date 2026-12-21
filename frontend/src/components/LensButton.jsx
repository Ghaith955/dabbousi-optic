import { Link } from 'react-router-dom'

// The lens button: a caramel lens with a line icon, then the label in the italic display face.
// On hover the lens floods the whole button and a glint of light crosses it (styles: .lb in app.css).
const ICONS = {
  glasses: <><circle cx="6.5" cy="13.5" r="3.8" /><circle cx="17.5" cy="13.5" r="3.8" /><path d="M10.3 13q1.7-1.6 3.4 0M2.7 12.6 4 9.6M21.3 12.6 20 9.6" /></>,
  face: <><path d="M12 3.5c3.6 0 6 2.9 6 7.2 0 4.6-2.8 9.8-6 9.8s-6-5.2-6-9.8c0-4.3 2.4-7.2 6-7.2Z" /><path d="M9.6 15.2q2.4 1.8 4.8 0" /><circle cx="9.6" cy="10.8" r=".6" /><circle cx="14.4" cy="10.8" r=".6" /></>,
  pin: <><path d="M12 21s-6.2-5.6-6.2-10.6a6.2 6.2 0 0 1 12.4 0C18.2 15.4 12 21 12 21Z" /><circle cx="12" cy="10.4" r="2.3" /></>,
  map: <path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2Zm5.5-2v13m6-11v13" />,
}

export default function LensButton({ to, href, icon = 'glasses', tone, children, ...rest }) {
  const className = tone ? `lb lb--${tone}` : 'lb'
  const inner = (
    <>
      <span className="lb__lens" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS[icon]}</svg></span>
      <span className="lb__label">{children}</span>
    </>
  )
  return to
    ? <Link className={className} to={to} {...rest}>{inner}</Link>
    : <a className={className} href={href} {...rest}>{inner}</a>
}
