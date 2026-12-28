import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The site is served from https://<user>.github.io/somewhere-for-two/
export default defineConfig({
  base: '/somewhere-for-two/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 },
})
