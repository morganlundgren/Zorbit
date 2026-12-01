import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Rotrelativt i stället för absolut sökväg: på Windows kan enhetsbokstaven få olika
      // skiftläge (c:\ från VS Codes terminal, C:\ från import.meta.dirname). Då laddas
      // React två gånger och appen kraschar med "Cannot read properties of null (reading 'useState')".
      '@': '/src',
    },
  },
})
