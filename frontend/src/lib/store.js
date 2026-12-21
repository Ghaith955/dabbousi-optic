import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Prescription files and typed values are health data: they stay in memory only and are sent
// with the order, never written to localStorage.
export const ordonnances = new Map()   // itemId -> File
export const valeursRx = new Map()     // itemId -> { od: {...}, og: {...} }

const id = () => Math.random().toString(36).slice(2, 10)

export const usePanier = create(persist(
  (set, get) => ({
    items: [],
    ajouter: (item) => {
      const nouvel = { ...item, id: id() }
      set({ items: [...get().items, nouvel] })
      return nouvel.id
    },
    retirer: (itemId) => {
      ordonnances.delete(itemId); valeursRx.delete(itemId)
      set({ items: get().items.filter((i) => i.id !== itemId) })
    },
    quantite: (itemId, q) => set({ items: get().items.map((i) => (i.id === itemId ? { ...i, qte: Math.max(1, Math.min(9, q)) } : i)) }),
    vider: () => { ordonnances.clear(); valeursRx.clear(); set({ items: [] }) },
  }),
  { name: 'dabbousi-panier', version: 1 },
))

export const totalItem = (i) => (i.prix + (i.verres?.prix ?? 0)) * (i.qte ?? 1)
export const totalPanier = (items) => items.reduce((s, i) => s + totalItem(i), 0)
