import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The backend serves the API on :8000. In dev we proxy /api there so the
// frontend can use same-origin relative URLs (which also work in production
// when FastAPI serves the built files).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
  },
})
