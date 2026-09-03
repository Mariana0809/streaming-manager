import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    open: true,
  },
  test: {
    // Los tests son de lógica pura y de servicios con Supabase simulado,
    // así que no hace falta un DOM.
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
})
