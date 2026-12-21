import axios from 'axios'
import { MARQUES, PRODUITS, VERRES } from '../data/catalogue.js'

// Same origin in development (Vite proxies /api); VITE_API_URL in production.
export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '') + '/api',
  timeout: 15000,
  headers: { Accept: 'application/json' },
})

// Catalogue reads fall back to the local example data until the step-7 endpoints exist.
async function lire(url, secours) {
  try {
    const { data } = await api.get(url)
    return data
  } catch {
    return secours
  }
}

export const getProduits = () => lire('/produits/', PRODUITS)
export const getMarques = () => lire('/marques/', MARQUES)
export const getVerres = () => lire('/options-verres/', VERRES)
export const getAvis = () => lire('/avis/', [])

export const getProchainsJours = (n = 14) => api.get('/creneaux/prochains/', { params: { n } }).then((r) => r.data.jours)
export const getCreneaux = (date) => api.get('/creneaux/', { params: { date } }).then((r) => r.data)
export const postRendezVous = (data) => api.post('/rendez-vous/', data)
export const postReservation = (data) => api.post('/reservations/', data)
export const postNewsletter = (email) => api.post('/newsletter/', { email })
export const postContact = (data) => api.post('/contact/', data)

// An order goes as multipart: the JSON body plus any prescription files, so files never sit in storage
// before the person confirms.
export function postCommande(commande, fichiers) {
  const fd = new FormData()
  fd.append('commande', JSON.stringify(commande))
  for (const [cle, fichier] of fichiers) fd.append(`ordonnance_${cle}`, fichier)
  return api.post('/commandes/', fd)
}

// DRF errors → { field: 'first message' }
export function erreursChamps(err) {
  const data = err?.response?.data
  if (!data || typeof data !== 'object') return {}
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Array.isArray(v) ? String(v[0]) : String(v)]))
}
