import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' : le site fonctionne sur https://<user>.github.io/<depot>/ sans réglage
export default defineConfig({
  base: './',
  plugins: [react()],
})
