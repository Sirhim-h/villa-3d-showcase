// Shared scene configuration for the Anime Villa 3D diorama.
// These are the values used by the tested single-file build.
export const sceneConfig = {
  baseSize: 100,
  baseThickness: 4,
  camera: {
    initialPosition: [62, 52, 62] as const,
    target: [0, 2, 0] as const,
    minDistance: 18,
    maxDistance: 160,
    maxPolarAngle: Math.PI * 0.49
  },
  layout: {
    villa: 'center',
    pool: 'left',
    garage: 'right',
    basketballCourt: 'back',
    entrance: 'front',
    bbq: 'beside villa'
  }
} as const

export const cameraPresets = {
  overview: { position: [62, 52, 62], target: [0, 2, 0] },
  front: { position: [0, 26, 78], target: [0, 6, 0] },
  back: { position: [0, 26, -78], target: [0, 6, 0] },
  left: { position: [-78, 26, 0], target: [0, 6, 0] },
  right: { position: [78, 26, 0], target: [0, 6, 0] },
  top: { position: [0, 110, 0.1], target: [0, 0, 0] }
} as const
