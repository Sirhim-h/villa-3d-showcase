import { defineConfig } from 'vite'

// GitHub Pages: served from https://Sirhim-h.github.io/villa-3d-showcase/
export default defineConfig({
  base: '/villa-3d-showcase/',
  build: {
    outDir: 'dist',
    emptyOutDir: false
  }
})
