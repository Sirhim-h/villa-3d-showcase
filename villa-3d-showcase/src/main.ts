// Vite + TypeScript entry (scaffold).
// The tested, verified scene currently ships as the single-file build
// in `index.html` / `dist/index.html` (Three.js inlined, no CDN).
// This entry is the starting point for the modular rebuild: it loads
// the shared config and palette, and the single-file build remains the
// reference implementation until the modules reproduce it 1:1.
import { sceneConfig } from './config/sceneConfig'
import { toonPalette } from './materials/toonMaterials'

console.log('Anime Villa 3D scaffold', {
  baseSize: sceneConfig.baseSize,
  palette: toonPalette
})
