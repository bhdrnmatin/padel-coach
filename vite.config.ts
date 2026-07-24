import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The API sends no CORS headers, so the browser can't call it directly.
// Proxying keeps everything same-origin in dev; production needs the same
// (nginx /api -> api.patchapp.ir) or CORS enabled on the backend.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://api.patchapp.ir',
        changeOrigin: true,
      },
    },
  },
})
