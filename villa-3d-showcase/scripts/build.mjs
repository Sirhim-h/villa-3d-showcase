import { copyFileSync, mkdirSync } from 'node:fs'

// The tested deliverable is the single-file build at the repo root.
// `npm run build` reproduces dist/index.html from it, so the Pages
// artifact and the standalone file are always the same verified build.
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true })
copyFileSync(
  new URL('../index.html', import.meta.url),
  new URL('../dist/index.html', import.meta.url)
)
console.log('build: index.html -> dist/index.html')
