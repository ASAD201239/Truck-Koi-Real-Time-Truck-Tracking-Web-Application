import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  // Build output goes directly into the WAMP tracker folder
  build: {
    outDir: '../app',
    emptyOutDir: true,
  },
  // Important: base path must match the URL subpath in WAMP
  base: '/tracker/app/',
})
