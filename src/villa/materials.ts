import * as THREE from "three";

function canvasTex(
  size: number,
  draw: (g: CanvasRenderingContext2D, s: number) => void,
  color = true,
) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (!g) throw new Error("canvas");
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function noise(g: CanvasRenderingContext2D, s: number, base: string, alt: string, cells: number) {
  g.fillStyle = base;
  g.fillRect(0, 0, s, s);
  const n = cells;
  const cell = s / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const k = Math.random();
      g.globalAlpha = 0.18 + k * 0.45;
      g.fillStyle = k > 0.5 ? alt : base;
      g.fillRect(x * cell, y * cell, cell + 1, cell + 1);
    }
  }
  g.globalAlpha = 1;
}

function normalFromHeight(draw: (g: CanvasRenderingContext2D, s: number) => void, strength = 2.2) {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) throw new Error("canvas");
  draw(g, s);
  const src = g.getImageData(0, 0, s, s);
  const out = g.createImageData(s, s);
  const h = (x: number, y: number) => src.data[(((y + s) % s) * s + ((x + s) % s)) * 4] / 255;
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dx = (h(x + 1, y) - h(x - 1, y)) * strength;
      const dy = (h(x, y + 1) - h(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * s + x) * 4;
      out.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      out.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      out.data[i + 2] = (1 / len) * 0.5 * 255 + 128;
      out.data[i + 3] = 255;
    }
  }
  const nc = document.createElement("canvas");
  nc.width = nc.height = s;
  const ng = nc.getContext("2d");
  if (!ng) throw new Error("canvas");
  ng.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(nc);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function std(
  color: string,
  roughness: number,
  metalness: number,
  map?: THREE.Texture,
  normalMap?: THREE.Texture,
) {
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    map: map ?? null,
    normalMap: normalMap ?? null,
  });
  if (map) m.color.set("#ffffff");
  return m;
}

export function createMaterials() {
  const concreteMap = canvasTex(256, (g, s) => {
    noise(g, s, "#f3f0ea", "#e4ddd2", 48);
    g.globalAlpha = 0.15;
    g.strokeStyle = "#cfc6b8";
    for (let y = 8; y < s; y += 18) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(s, y);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
  const concreteN = normalFromHeight((g, s) => noise(g, s, "#888", "#aaa", 48), 1.4);

  const stoneMap = canvasTex(256, (g, s) => {
    g.fillStyle = "#6a645c";
    g.fillRect(0, 0, s, s);
    const cols = 2;
    const rows = 4;
    const gw = 7;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ox = (y % 2) * (s / cols / 2);
        const shade = 62 + ((x * 3 + y * 5) % 5) * 8;
        g.fillStyle = `rgb(${shade},${shade - 4},${shade - 8})`;
        g.fillRect(ox + x * (s / cols) + gw, y * (s / rows) + gw, s / cols - gw * 2, s / rows - gw * 2);
      }
    }
  });
  const stoneN = normalFromHeight((g, s) => noise(g, s, "#666", "#999", 18), 2.8);

  const woodMap = canvasTex(256, (g, s) => {
    g.fillStyle = "#8d6239";
    g.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 7) {
      const shade = 90 + Math.floor(Math.random() * 50);
      g.fillStyle = `rgb(${shade + 40},${shade - 10},${shade - 40})`;
      g.globalAlpha = 0.35;
      g.fillRect(0, y, s, 3 + Math.random() * 3);
    }
    g.globalAlpha = 1;
  });
  const woodN = normalFromHeight((g, s) => {
    g.fillStyle = "#888";
    g.fillRect(0, 0, s, s);
    g.fillStyle = "#bbb";
    for (let y = 0; y < s; y += 8) g.fillRect(0, y, s, 2);
  }, 1.6);

  const grassMap = canvasTex(256, (g, s) => noise(g, s, "#6d8a5c", "#4f6d45", 40));
  const grassN = normalFromHeight((g, s) => noise(g, s, "#777", "#999", 40), 1.2);

  const paveMap = canvasTex(256, (g, s) => {
    g.fillStyle = "#cfc6b8";
    g.fillRect(0, 0, s, s);
    g.strokeStyle = "#8d867c";
    g.lineWidth = 3;
    const n = 4;
    for (let i = 0; i <= n; i++) {
      g.beginPath();
      g.moveTo((i * s) / n, 0);
      g.lineTo((i * s) / n, s);
      g.stroke();
      g.beginPath();
      g.moveTo(0, (i * s) / n);
      g.lineTo(s, (i * s) / n);
      g.stroke();
    }
  });

  const concrete = std("#f4f1ea", 0.86, 0.02, concreteMap, concreteN);
  const stone = std("#3e3b36", 0.72, 0.04, stoneMap, stoneN);
  const stoneDark = std("#2a2825", 0.78, 0.05, stoneMap, stoneN);
  const wood = std("#8d6239", 0.55, 0.04, woodMap, woodN);
  const woodDark = std("#5c3d28", 0.5, 0.05, woodMap, woodN);
  const deck = std("#b08968", 0.62, 0.04, woodMap, woodN);
  const grass = std("#6d8a5c", 0.95, 0, grassMap, grassN);
  const pave = std("#d5cec2", 0.82, 0.02, paveMap);
  const soil = std("#7a5233", 0.9, 0);
  const plaster = new THREE.MeshStandardMaterial({ color: "#f7f4ef", roughness: 0.9, metalness: 0 });
  const roof = std("#2c3036", 0.58, 0.08, stoneMap, stoneN);
  const metal = new THREE.MeshStandardMaterial({ color: "#8d9298", roughness: 0.32, metalness: 0.86 });
  const metalDark = new THREE.MeshStandardMaterial({ color: "#1c1e22", roughness: 0.4, metalness: 0.72 });
  const bronze = new THREE.MeshStandardMaterial({
    color: "#b08a58",
    roughness: 0.38,
    metalness: 0.7,
    emissive: "#3a2a14",
    emissiveIntensity: 0.15,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#b7c9ce",
    roughness: 0.04,
    metalness: 0.08,
    transparent: true,
    opacity: 0.22,
    envMapIntensity: 2.1,
    side: THREE.DoubleSide,
  });
  const glassDark = new THREE.MeshPhysicalMaterial({
    color: "#1a2428",
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.72,
    envMapIntensity: 1.2,
  });
  const fabric = new THREE.MeshStandardMaterial({ color: "#d9d2c6", roughness: 0.86, metalness: 0 });
  const fabricDeep = new THREE.MeshStandardMaterial({ color: "#5e6a62", roughness: 0.84, metalness: 0 });
  const leafA = new THREE.MeshStandardMaterial({ color: "#3f7d3a", roughness: 0.8 });
  const leafB = new THREE.MeshStandardMaterial({ color: "#5ea04a", roughness: 0.78 });
  const leafC = new THREE.MeshStandardMaterial({ color: "#2f6848", roughness: 0.82 });
  const bark = new THREE.MeshStandardMaterial({ color: "#6b4a30", roughness: 0.9 });
  const lamp = new THREE.MeshStandardMaterial({
    color: "#fff1d2",
    emissive: "#ffc27a",
    emissiveIntensity: 0.05,
    roughness: 0.4,
  });
  const screen = new THREE.MeshStandardMaterial({
    color: "#1b2428",
    emissive: "#9fd7e8",
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const court = new THREE.MeshStandardMaterial({ color: "#1e6a4a", roughness: 0.72 });
  const line = new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: 0.5 });
  const water = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uShallow: { value: new THREE.Color("#3aa0c4") },
      uDeep: { value: new THREE.Color("#0e4e68") },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vH;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x * 0.85 + uTime * 1.3) * 0.045 + sin(p.z * 1.15 + uTime) * 0.035;
        p.y += w;
        vH = w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uShallow;
      uniform vec3 uDeep;
      varying vec2 vUv;
      varying float vH;
      void main() {
        float f = smoothstep(-0.05, 0.05, vH);
        vec3 col = mix(uDeep, uShallow, f);
        float edge = smoothstep(0.0, 0.08, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
        col = mix(vec3(0.82, 0.93, 0.95), col, edge);
        gl_FragColor = vec4(col, 0.9);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const paintRed = new THREE.MeshPhysicalMaterial({
    color: "#8e2e24",
    roughness: 0.22,
    metalness: 0.62,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });
  const paintPearl = new THREE.MeshPhysicalMaterial({
    color: "#e7e1d6",
    roughness: 0.28,
    metalness: 0.45,
    clearcoat: 1,
    clearcoatRoughness: 0.16,
  });
  const tire = new THREE.MeshStandardMaterial({ color: "#1a1a1c", roughness: 0.7 });
  const flowerMats = ["#c4493a", "#e7b23c", "#d47aa2", "#efe6d4"].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }),
  );

  return {
    concrete,
    stone,
    stoneDark,
    wood,
    woodDark,
    deck,
    grass,
    pave,
    soil,
    plaster,
    roof,
    metal,
    metalDark,
    bronze,
    glass,
    glassDark,
    fabric,
    fabricDeep,
    leafA,
    leafB,
    leafC,
    bark,
    lamp,
    screen,
    court,
    line,
    water,
    paintRed,
    paintPearl,
    tire,
    flowerMats,
  };
}

export type Materials = ReturnType<typeof createMaterials>;
