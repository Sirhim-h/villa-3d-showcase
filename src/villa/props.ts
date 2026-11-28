import * as THREE from "three";
import type { Kit } from "./kit";
import type { Materials } from "./materials";

type Face = "px" | "nx" | "pz" | "nz";

export function addWindow(
  kit: Kit,
  mats: Materials,
  parent: THREE.Object3D,
  face: Face,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  mullions = 1,
) {
  const ft = 0.16;
  const depth = 0.22;
  const alongX = face === "pz" || face === "nz";
  const frame = (ww: number, hh: number, dd: number, px: number, py: number, pz: number) =>
    kit.box(mats.metalDark, ww, hh, dd, px, py, pz, parent, { cast: true });
  if (alongX) {
    frame(w, ft, depth, x, y + h / 2 - ft / 2, z);
    frame(w, ft, depth, x, y - h / 2 + ft / 2, z);
    frame(ft, h, depth, x - w / 2 + ft / 2, y, z);
    frame(ft, h, depth, x + w / 2 - ft / 2, y, z);
    const gw = w - ft * 2;
    const gh = h - ft * 2;
    const glass = kit.box(mats.glass, gw, gh, 0.02, x, y, z, parent, { cast: false });
    glass.userData.glass = true;
    for (let i = 1; i < mullions; i++) {
      frame(0.08, gh, depth, x - gw / 2 + (gw * i) / mullions, y, z);
    }
    const sillOut = face === "pz" ? 0.06 : -0.06;
    kit.box(mats.stone, w + 0.12, 0.05, 0.14, x, y - h / 2, z + sillOut, parent);
  } else {
    frame(depth, ft, w, x, y + h / 2 - ft / 2, z);
    frame(depth, ft, w, x, y - h / 2 + ft / 2, z);
    frame(depth, h, ft, x, y, z - w / 2 + ft / 2);
    frame(depth, h, ft, x, y, z + w / 2 - ft / 2);
    const glass = kit.box(mats.glass, 0.02, h - ft * 2, w - ft * 2, x, y, z, parent, { cast: false });
    glass.userData.glass = true;
    const sillOut = face === "px" ? 0.06 : -0.06;
    kit.box(mats.stone, 0.14, 0.05, w + 0.12, x + sillOut, y - h / 2, z, parent);
  }
}

export function curtain(
  kit: Kit,
  mats: Materials,
  parent: THREE.Object3D,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  bays: number,
) {
  const g = kit.group(0, 0, 0, parent);
  const w = x1 - x0;
  const h = y1 - y0;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  kit.box(mats.metalDark, w, 0.16, 0.22, cx, y1 - 0.08, z, g);
  kit.box(mats.metalDark, w, 0.16, 0.22, cx, y0 + 0.08, z, g);
  const bay = w / bays;
  for (let i = 0; i < bays; i++) {
    const bx = x0 + bay * (i + 0.5);
    kit.box(mats.glass, bay - 0.16, h - 0.32, 0.04, bx, cy, z, g, { cast: false });
    if (i > 0) kit.box(mats.metalDark, 0.14, h, 0.22, x0 + bay * i, cy, z, g);
  }
  kit.box(mats.metalDark, 0.14, h, 0.22, x0, cy, z, g);
  kit.box(mats.metalDark, 0.14, h, 0.22, x1, cy, z, g);
  return g;
}

export function railing(
  kit: Kit,
  mats: Materials,
  parent: THREE.Object3D,
  x0: number,
  x1: number,
  z: number,
  y: number,
  axis: "x" | "z" = "x",
) {
  const g = kit.group(0, 0, 0, parent);
  const len = Math.abs(x1 - x0);
  const posts = Math.max(2, Math.round(len / 1.5) + 1);
  for (let i = 0; i < posts; i++) {
    const t = i / (posts - 1);
    const p = x0 + (x1 - x0) * t;
    if (axis === "x") kit.box(mats.metalDark, 0.04, 1.05, 0.04, p, y + 0.52, z, g);
    else kit.box(mats.metalDark, 0.04, 1.05, 0.04, z, y + 0.52, p, g);
  }
  if (axis === "x") {
    kit.box(mats.glass, len, 0.9, 0.025, (x0 + x1) / 2, y + 0.5, z, g, { cast: false });
    kit.box(mats.metal, len, 0.035, 0.045, (x0 + x1) / 2, y + 1.05, z, g);
  } else {
    kit.box(mats.glass, 0.025, 0.9, len, z, y + 0.5, (x0 + x1) / 2, g, { cast: false });
    kit.box(mats.metal, 0.045, 0.035, len, z, y + 1.05, (x0 + x1) / 2, g);
  }
  return g;
}

export function steps(kit: Kit, mats: Materials, parent: THREE.Object3D, x: number, z: number, n = 3) {
  for (let i = 0; i < n; i++) {
    kit.box(mats.stone, 2.4, 0.16, 0.42, x, 0.08 + i * 0.16, z + i * 0.42, parent);
  }
}

function extrude(pts: [number, number][], width: number, mat: THREE.Material) {
  const sh = new THREE.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -width / 2);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function wheel(mats: Materials, x: number, z: number, r: number) {
  const g = new THREE.Group();
  g.position.set(x, r, z);
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.28, 20), mats.tire);
  tire.rotation.x = Math.PI / 2;
  tire.castShadow = true;
  g.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.3, 20), mats.metal);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.32, 12), mats.metalDark);
  cap.rotation.x = Math.PI / 2;
  g.add(cap);
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Mesh(sizedSpoke(), mats.metal);
    sp.rotation.z = (i * Math.PI * 2) / 5;
    sp.scale.set(r * 0.9, r * 0.9, 1);
    g.add(sp);
  }
  return g;
}

function sizedSpoke() {
  const g = new THREE.BoxGeometry(0.08, 0.55, 0.04);
  g.translate(0, 0.28, 0);
  return g;
}

export function makeCar(mats: Materials, suv: boolean) {
  const g = new THREE.Group();
  const paint = suv ? mats.paintPearl : mats.paintRed;
  if (suv) {
    g.add(
      extrude(
        [
          [2.45, 0.42],
          [2.35, 1.15],
          [1.7, 1.35],
          [0.85, 1.42],
          [0.35, 1.95],
          [-1.35, 2.02],
          [-2.15, 1.85],
          [-2.4, 1.25],
          [-2.4, 0.42],
        ],
        1.95,
        paint,
      ),
    );
    const glass = extrude(
      [
        [0.7, 1.42],
        [0.28, 1.9],
        [-1.25, 1.95],
        [-1.9, 1.42],
      ],
      1.82,
      mats.glassDark,
    );
    glass.castShadow = false;
    g.add(glass);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.08), paint)).position.set(-0.4, 2.08, -0.78);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.08), paint)).position.set(-0.4, 2.08, 0.78);
  } else {
    g.add(
      extrude(
        [
          [2.35, 0.32],
          [2.2, 0.62],
          [1.4, 0.74],
          [0.7, 0.82],
          [0.2, 1.08],
          [-0.7, 1.14],
          [-1.25, 0.86],
          [-2.05, 0.72],
          [-2.25, 0.48],
          [-2.25, 0.3],
        ],
        1.92,
        paint,
      ),
    );
    const glass = extrude(
      [
        [0.45, 0.84],
        [0.12, 1.08],
        [-0.62, 1.1],
        [-1.05, 0.84],
      ],
      1.72,
      mats.glassDark,
    );
    glass.castShadow = false;
    g.add(glass);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.06, 1.5), mats.metalDark);
    wing.position.set(-2.15, 1.05, 0);
    g.add(wing);
  }
  const wr = suv ? 0.42 : 0.36;
  const wz = suv ? 0.98 : 0.96;
  [
    [1.45, wz],
    [1.45, -wz],
    [-1.45, wz],
    [-1.45, -wz],
  ].forEach(([x, z]) => g.add(wheel(mats, x, z, wr)));
  const hy = suv ? 0.95 : 0.55;
  const hl = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.16, 0.42),
    new THREE.MeshStandardMaterial({ color: "#fff6d8", emissive: "#fff1c2", emissiveIntensity: 0.8 }),
  );
  hl.position.set(2.32, hy, -0.55);
  const hl2 = hl.clone();
  hl2.position.z = 0.55;
  g.add(hl, hl2);
  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.12, 1.35),
    new THREE.MeshStandardMaterial({ color: "#ff5a4a", emissive: "#ff3b30", emissiveIntensity: 0.7 }),
  );
  tail.position.set(-2.28, suv ? 1.15 : 0.62, 0);
  g.add(tail);
  const grill = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.9), mats.metalDark);
  grill.position.set(2.34, 0.48, 0);
  g.add(grill);
  [-1, 1].forEach((s) => {
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.1), mats.metalDark);
    mir.position.set(0.55, suv ? 1.45 : 0.95, s * 1.08);
    g.add(mir);
  });
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(suv ? 3.6 : 3.3, 0.1, suv ? 1.98 : 1.9), mats.metalDark);
  skirt.position.set(0, 0.36, 0);
  g.add(skirt);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(suv ? 3.4 : 3.1, 0.035, 0.04), mats.metal);
  belt.position.set(0, suv ? 1.15 : 0.78, suv ? 0.98 : 0.96);
  const belt2 = belt.clone();
  belt2.position.z *= -1;
  g.add(belt, belt2);
  g.scale.setScalar(suv ? 1.22 : 1.32);
  g.rotation.y = -Math.PI / 2;
  return g;
}

export function tree(kit: Kit, mats: Materials, parent: THREE.Object3D, x: number, z: number, kind: number, scale: number) {
  const g = kit.group(x, 0, z, parent);
  g.scale.setScalar(scale);
  g.rotation.y = Math.abs(x * 0.17 + z * 0.11);
  const leaf = kind === 1 ? mats.leafC : kind === 2 ? mats.leafB : mats.leafA;
  kit.cyl(mats.bark, 0.16, 1.9, 0, 0.95, 0, g, 8);
  if (kind === 1) {
    kit.cone(leaf, 1.55, 1.7, 0, 2.4, 0, g);
    kit.cone(leaf, 1.2, 1.5, 0, 3.5, 0, g);
    kit.cone(leaf, 0.75, 1.15, 0, 4.5, 0, g);
  } else if (kind === 2) {
    kit.cyl(mats.bark, 0.08, 1.5, 0.4, 1.8, 0.15, g, 6);
    kit.sph(mats.leafC, 0.9, 0, 2.35, 0, g, 0.55);
    kit.sph(leaf, 1.2, 0.15, 3.2, 0, g, 1.2);
    kit.sph(leaf, 0.8, 0.75, 2.7, 0.25, g, 1.15);
    kit.sph(leaf, 0.7, -0.6, 2.85, -0.2, g, 1.1);
  } else {
    kit.sph(mats.leafC, 1.15, 0, 2.15, 0, g, 0.42);
    kit.sph(leaf, 1.55, 0.1, 3.05, 0.05, g, 0.62);
    kit.sph(leaf, 1.05, -1.05, 2.7, 0.45, g, 0.7);
    kit.sph(leaf, 0.95, 1.0, 2.85, -0.4, g, 0.66);
    kit.sph(leaf, 0.7, 0.35, 3.7, 0.55, g, 0.58);
    kit.sph(leaf, 0.55, -0.4, 3.55, -0.35, g, 0.6);
  }
  return g;
}

export function shrub(kit: Kit, mats: Materials, parent: THREE.Object3D, x: number, z: number, s = 1) {
  const g = kit.group(x, 0, z, parent);
  g.scale.setScalar(s);
  kit.sph(mats.leafC, 0.42, 0, 0.28, 0, g, 0.65);
  kit.sph(mats.leafA, 0.3, 0.18, 0.42, 0.08, g, 0.7);
  return g;
}

export function sofa(kit: Kit, mats: Materials, parent: THREE.Object3D, x: number, y: number, z: number, rot = 0) {
  const g = kit.group(x, y, z, parent);
  g.rotation.y = rot;
  kit.box(mats.fabricDeep, 2.4, 0.38, 0.9, 0, 0.32, 0, g);
  kit.box(mats.fabricDeep, 2.4, 0.7, 0.22, 0, 0.7, -0.34, g);
  kit.box(mats.fabricDeep, 0.22, 0.55, 0.9, -1.15, 0.5, 0, g);
  kit.box(mats.fabricDeep, 0.22, 0.55, 0.9, 1.15, 0.5, 0, g);
  kit.box(mats.fabric, 0.55, 0.28, 0.18, -0.45, 0.78, -0.22, g);
  kit.box(mats.fabric, 0.55, 0.28, 0.18, 0.45, 0.78, -0.22, g);
  return g;
}

export function chair(kit: Kit, mats: Materials, parent: THREE.Object3D, x: number, y: number, z: number, rot = 0) {
  const g = kit.group(x, y, z, parent);
  g.rotation.y = rot;
  kit.box(mats.wood, 0.48, 0.06, 0.48, 0, 0.46, 0, g);
  kit.box(mats.fabric, 0.46, 0.08, 0.46, 0, 0.52, 0, g);
  kit.box(mats.wood, 0.48, 0.55, 0.06, 0, 0.78, -0.2, g);
  kit.box(mats.woodDark, 0.04, 0.46, 0.04, -0.2, 0.23, -0.2, g);
  kit.box(mats.woodDark, 0.04, 0.46, 0.04, 0.2, 0.23, -0.2, g);
  kit.box(mats.woodDark, 0.04, 0.46, 0.04, -0.2, 0.23, 0.2, g);
  kit.box(mats.woodDark, 0.04, 0.46, 0.04, 0.2, 0.23, 0.2, g);
  return g;
}

export function lounger(kit: Kit, mats: Materials, parent: THREE.Object3D, x: number, z: number, rot = 0) {
  const g = kit.group(x, 0, z, parent);
  g.rotation.y = rot;
  kit.box(mats.woodDark, 0.7, 0.08, 1.9, 0, 0.28, 0, g);
  kit.box(mats.fabric, 0.66, 0.08, 1.15, 0, 0.36, 0.2, g);
  kit.box(mats.fabric, 0.66, 0.08, 0.6, 0, 0.55, -0.7, g);
  return g;
}

export function umbrella(kit: Kit, mats: Materials, parent: THREE.Object3D, x: number, z: number) {
  const g = kit.group(x, 0, z, parent);
  kit.cyl(mats.metalDark, 0.04, 2.6, 0, 1.3, 0, g, 8);
  kit.cone(mats.fabric, 1.5, 0.55, 0, 2.7, 0, g);
  return g;
}
