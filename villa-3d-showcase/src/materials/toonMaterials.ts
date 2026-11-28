// Toon palette for the anime cel-shaded look.
// The single-file build inlines the equivalent materials; this file is
// the scaffold for the modular Vite + TypeScript rebuild.
export const toonPalette = {
  wallWhite: 0xf7f5ef,
  roofDarkGrey: 0x3a3f46,
  stoneDark: 0x4a4a48,
  glass: 0x9fd8e8,
  grass: 0x7ec850,
  grassDark: 0x5da83f,
  poolBlue: 0x3fb6e8,
  wood: 0xc89b6a
} as const

export const toonSteps = [0.25, 0.55, 0.85] as const
