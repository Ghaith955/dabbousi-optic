// Prices in TND: 3 decimals only when the amount has millimes ("390 DT", "89,500 DT").
const cache = new Map()
export function prix(montant, locale) {
  const entier = Number.isInteger(montant)
  const key = locale + entier
  if (!cache.has(key)) {
    cache.set(key, new Intl.NumberFormat(locale, {
      style: 'currency', currency: 'TND',
      minimumFractionDigits: entier ? 0 : 3, maximumFractionDigits: 3,
    }))
  }
  return cache.get(key).format(montant)
}

export const jourLong = (iso, locale) =>
  new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Tunis' })
    .format(new Date(iso + 'T12:00:00'))

export const jourCourt = (iso, locale) => {
  const d = new Date(iso + 'T12:00:00')
  return {
    jour: new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'Africa/Tunis' }).format(d),
    num: new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone: 'Africa/Tunis' }).format(d),
    mois: new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'Africa/Tunis' }).format(d),
  }
}

export const nomJour = (index0Monday, locale) =>
  new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(new Date(Date.UTC(2024, 0, 1 + index0Monday, 12)))

// Today's weekday in Tunis, 0 = Monday.
export const aujourdhuiTunis = () => {
  const w = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Africa/Tunis' }).format(new Date())
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(w)
}
