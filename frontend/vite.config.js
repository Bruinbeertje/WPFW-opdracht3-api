import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://localhost:7175',
        secure: false, // accepteert het zelfgemaakte ontwikkelcertificaat van de API
      },
    },
  },
})
