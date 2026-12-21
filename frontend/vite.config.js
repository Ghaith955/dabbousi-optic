import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// L'API Django tourne sur :8000 ; le front l'appelle sur /api, Vite fait le relais.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: process.env.API_URL || 'http://127.0.0.1:8000', xfwd: true },
    },
  },
})
