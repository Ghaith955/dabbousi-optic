import { createContext, useContext } from 'react'
import fr from './fr.js'
import en from './en.js'
import ar from './ar.js'

export const LANGS = ['fr', 'ar', 'en']
export const DICTS = { fr, en, ar }
export const LOCALES = { fr: 'fr-TN', ar: 'ar-TN', en: 'en-GB' }
export const LABELS = { fr: 'FR', ar: 'ع', en: 'EN' }
export const NAMES = { fr: 'Français', ar: 'العربية', en: 'English' }

const Ctx = createContext({ lang: 'fr', t: fr })

export function I18nProvider({ lang, children }) {
  return <Ctx.Provider value={{ lang, t: DICTS[lang] ?? fr, locale: LOCALES[lang] ?? 'fr-TN' }}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)
