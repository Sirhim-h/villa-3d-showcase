# Anime Villa 3D — villa-3d-showcase

An interactive anime-style 3D luxury villa visualization built with Three.js.

> Tested deliverable in this repo: the single-file build `index.html` (also at
> `dist/index.html`). Three.js / OrbitControls are inlined, zero external
> dependencies, double-click to open. It was verified with no console errors
> and no external requests, on desktop and mobile screenshots.

## What is in the scene

- 100×100 layered miniature base with a soil / rock cross-section
- Two-storey modern villa: white walls, dark-grey cantilevered roof,
  floor-to-ceiling glass, dark stone wall, glass balcony rails,
  second-floor terrace, roof terrace
- Interiors: living room, open kitchen + dining, master bedroom, stairs,
  gym (treadmill, dumbbell rack, strength equipment)
- Pool with rippled water, hot tub, loungers, parasols; half basketball
  court with glass backboard and fence; detached garage with a red
  supercar and a blue luxury SUV; BBQ area under a slat canopy; garden
  with three tree forms, instanced shrubs, multi-colour flower beds,
  fountain, garden lights, hedges
- Left glassmorphism navigation (collapsible) + right detail panel.
  Clicking a facility flies the camera to it, highlights it, and for
  interiors cuts away the roof / front glass. 7 camera presets,
  day / dusk / night environment switching, and ambient / interior /
  shadow toggles. OrbitControls: left-drag rotate, wheel zoom,
  right-drag pan.

## Known caveat — cars

The two cars were rebuilt with extruded side profiles (low wedge
supercar vs. high-roof SUV, glass cabin, wheel arches, multi-spoke
hubs, lights, grille, mirrors, spoiler / roof rack), but at overview
distance the details still read small. Zoom into the garage and judge
for yourself — if they still read as blocks, that is the next fix.

The camera fly-to / highlight / environment-switch path was confirmed
from code and static rendering, but the audit probe timed out in the
software-WebGL sandbox, so it was not fully captured on video. Please
click Pool / Gym / Basketball Court in the live page to confirm.

## Run it (no install needed)

Double-click `index.html`, or `dist/index.html`. No server, no Node.js,
no database.

On Windows, double-click `start.bat` — it opens the standalone file
in your default browser and prints a clear message if the file is missing.

## Develop with Vite + TypeScript (scaffold)

The `src/` folder is the starting scaffold for continued modular
development (config, toon materials, main entry). The tested scene
itself currently ships as the single-file build above; the scaffold
does not yet rebuild the identical scene from TypeScript modules.

```bash
npm install
npm run dev     # Vite dev server, serves index.html
npm run build   # copies the tested index.html to dist/index.html
npm run preview # serves dist/
```

Requires Node.js 18+.

## GitHub Pages

Workflow: `.github/workflows/deploy.yml` (GitHub Actions, uploads
`dist/` as the Pages artifact).

After the first push, in the repo go to **Settings → Pages → Build and
deployment → Source → GitHub Actions**, then re-run the workflow if
needed. Expected demo URL once Pages is enabled:

`https://Sirhim-h.github.io/villa-3d-showcase/`

## Project layout

```text
villa-3d-showcase/
  index.html                  # tested single-file build (entry for Pages)
  dist/index.html             # same tested build, standalone copy
  src/
    main.ts                   # Vite entry (scaffold)
    config/sceneConfig.ts     # 100x100 base, layout, camera presets
    materials/toonMaterials.ts# toon palette
  scripts/build.mjs           # build: copy index.html -> dist/index.html
  vite.config.ts
  tsconfig.json
  package.json
  start.bat
  .github/workflows/deploy.yml
```

## Tech

- Three.js (inlined in the single-file build), WebGL, OrbitControls
- MeshToonMaterial-style toon shading, procedural geometry, no external
  GLB / GLTF / image / texture files
- InstancedMesh for repeated shrubs / plants
