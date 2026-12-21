import { useId } from 'react'
import { COULEURS } from '../data/catalogue.js'

// Vector drawing of a frame, used as a stand-in until the shop's photographs exist (ART-DIRECTION.md).
// The same drawing is the try-on overlay, so its geometry is exported: lens centres at x=72 and x=188.
export const FRONT = { w: 260, h: 100, cx1: 72, cx2: 188, cy: 50 }

const LENS = {
  rond: 'M -44 0 A 44 44 0 1 0 44 0 A 44 44 0 1 0 -44 0 Z',
  ovale: 'M -52 0 A 52 35 0 1 0 52 0 A 52 35 0 1 0 -52 0 Z',
  rectangle: 'M -38 -31 H 38 Q 52 -31 52 -17 V 17 Q 52 31 38 31 H -38 Q -52 31 -52 17 V -17 Q -52 -31 -38 -31 Z',
  carre: 'M -36 -39 H 36 Q 48 -39 48 -27 V 27 Q 48 39 36 39 H -36 Q -48 39 -48 27 V -27 Q -48 -39 -36 -39 Z',
  pantos: 'M -46 -30 Q 0 -40 46 -30 Q 54 8 32 34 Q 0 46 -32 34 Q -54 8 -46 -30 Z',
  papillon: 'M -50 -22 Q -10 -34 40 -38 Q 60 -40 55 -19 Q 48 24 10 35 Q -40 44 -50 8 Z',
  aviateur: 'M -48 -31 L 44 -33 Q 58 -31 55 -2 Q 48 42 8 42 Q -40 42 -50 2 Z',
}

export function FrameArt({ forme = 'rectangle', matiere = 'acetate', coloris = 'noir', vue = 'face', className, title }) {
  const uid = useId().replace(/:/g, '')
  const c = COULEURS[coloris] ?? COULEURS.noir
  const epais = matiere === 'acetate'
  const sw = epais ? 8 : 3
  const lens = LENS[forme] ?? LENS.rectangle
  const rim = c.motif === 'ecaille' ? `url(#e${uid})` : c.monture
  const { cx1, cx2, cy } = FRONT

  const face = (
    <>
      <defs>
        {c.motif === 'ecaille' && (
          <pattern id={`e${uid}`} width="34" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
            <rect width="34" height="22" fill={c.monture} />
            <ellipse cx="8" cy="7" rx="7" ry="4" fill="#2E1C10" opacity=".75" />
            <ellipse cx="25" cy="16" rx="6" ry="3.5" fill="#C08A4A" opacity=".55" />
            <ellipse cx="22" cy="4" rx="3" ry="2" fill="#2E1C10" opacity=".5" />
          </pattern>
        )}
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".35" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[cx1, cx2].map((cx, i) => (
        <g key={cx} transform={`translate(${cx} ${cy}) scale(${i === 0 ? -1 : 1} 1)`}>
          <path d={lens} fill={c.verre} />
          <path d={lens} fill={`url(#g${uid})`} />
          <path d={lens} fill="none" stroke={rim} strokeWidth={sw} strokeLinejoin="round" />
        </g>
      ))}
      {/* bridge */}
      <path d={epais ? `M ${cx1 + 44} ${cy - 14} Q 130 ${cy - 30} ${cx2 - 44} ${cy - 14}` : `M ${cx1 + 46} ${cy - 12} Q 130 ${cy - 26} ${cx2 - 46} ${cy - 12}`}
        fill="none" stroke={rim} strokeWidth={epais ? 9 : 3} strokeLinecap="round" />
      {!epais && <path d={`M ${cx1 + 46} ${cy - 18} L ${cx2 - 46} ${cy - 18}`} stroke={c.monture} strokeWidth="2" opacity=".0" />}
      {/* hinges / temple ends */}
      <path d={`M ${cx1 - 52} ${cy - 22} l -12 -3`} stroke={rim} strokeWidth={epais ? 8 : 3} strokeLinecap="round" />
      <path d={`M ${cx2 + 52} ${cy - 22} l 12 -3`} stroke={rim} strokeWidth={epais ? 8 : 3} strokeLinecap="round" />
      {!epais && [cx1 + 40, cx2 - 40].map((x) => <circle key={x} cx={x} cy={cy + 12} r="3.5" fill="none" stroke={c.monture} strokeWidth="1.5" />)}
    </>
  )

  if (vue === 'profil') {
    return (
      <svg className={className} viewBox="0 0 260 100" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
        <defs>
          {c.motif === 'ecaille' && (
            <pattern id={`e${uid}`} width="34" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
              <rect width="34" height="22" fill={c.monture} />
              <ellipse cx="8" cy="7" rx="7" ry="4" fill="#2E1C10" opacity=".75" />
              <ellipse cx="25" cy="16" rx="6" ry="3.5" fill="#C08A4A" opacity=".55" />
            </pattern>
          )}
        </defs>
        <path d="M 22 30 Q 18 50 26 72" fill="none" stroke={rim} strokeWidth={epais ? 10 : 4} strokeLinecap="round" />
        <path d={`M 26 32 L 214 36 Q 236 38 240 60`} fill="none" stroke={rim} strokeWidth={epais ? 7 : 3} strokeLinecap="round" />
        <path d="M 22 40 Q 12 52 20 66" fill="none" stroke={c.verre} strokeWidth="6" />
      </svg>
    )
  }

  const tf = vue === 'trois-quarts' ? 'translate(30 6) scale(0.8 0.94) skewY(4)' : undefined
  const vb = vue === 'detail' ? '150 10 110 80' : `0 0 ${FRONT.w} ${FRONT.h}`
  return (
    <svg className={className} viewBox={vb} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <g transform={tf}>{face}</g>
    </svg>
  )
}

export function LensBoxArt({ rythme = 'jour', className }) {
  return (
    <svg className={className} viewBox="0 0 260 100" aria-hidden="true">
      <rect x="70" y="14" width="120" height="74" rx="8" fill="#fff" stroke="#2A1D15" strokeWidth="2" />
      <rect x="70" y="14" width="120" height="18" rx="8" fill="#2A1D15" />
      <circle cx="110" cy="60" r="16" fill="rgb(150 190 230 / .35)" stroke="#5B6478" strokeWidth="1.5" />
      <circle cx="150" cy="60" r="16" fill="rgb(150 190 230 / .35)" stroke="#5B6478" strokeWidth="1.5" />
      <text x="130" y="27" textAnchor="middle" fontSize="9" fill="#EFE7DD" fontFamily="system-ui">{rythme === 'solution' ? '360 ml' : rythme === 'jour' ? '1-DAY' : '30-DAY'}</text>
    </svg>
  )
}
