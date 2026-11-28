import * as THREE from "three";
import type { Kit } from "./kit";
import { createKit } from "./kit";
import type { Materials } from "./materials";
import {
  addWindow,
  chair,
  curtain,
  lounger,
  makeCar,
  railing,
  sofa,
  steps,
  tree,
  umbrella,
  shrub,
} from "./props";

const YW = 0.42;
const GF = 3.36;
const SLAB = 0.28;
const F2 = YW + GF + SLAB;
const H2 = 3.05;
const ROOF = F2 + H2;

export type Built = {
  zones: Record<string, THREE.Object3D>;
  cutFront: THREE.Object3D;
  roof: THREE.Object3D;
  lamp: THREE.MeshStandardMaterial;
  waters: THREE.ShaderMaterial[];
  interiorLights: THREE.PointLight[];
  gardenLights: THREE.PointLight[];
  poolLight: THREE.PointLight;
  ball: THREE.Object3D;
};

export function buildScene(scene: THREE.Scene, mats: Materials): Built {
  const kit = createKit(scene);
  const zones: Record<string, THREE.Object3D> = {};
  const interiorLights: THREE.PointLight[] = [];
  const gardenLights: THREE.PointLight[] = [];

  buildBase(kit, mats);
  const villa = buildVilla(kit, mats, zones, interiorLights);
  buildPool(kit, mats, zones, scene);
  buildCourt(kit, mats, zones);
  buildGarage(kit, mats, zones);
  buildGarden(kit, mats, zones, gardenLights);
  buildLounge(kit, mats, zones);
  buildBbq(kit, mats, zones);
  const garageLight = zones.garage.userData.garageLight as THREE.PointLight | undefined;
  if (garageLight) gardenLights.push(garageLight);
  for (const id of ["living", "kitchen", "bedroom", "gym", "garden", "lounge", "bbq", "rooftop"]) {
    const obj = zones[id];
    if (obj) kit.tag(obj, id);
  }

  const poolLight = new THREE.PointLight("#7fd4ff", 0, 18);
  poolLight.position.set(-28, 1.2, 2);
  scene.add(poolLight);

  return {
    zones,
    cutFront: villa.cutFront,
    roof: villa.roof,
    lamp: mats.lamp,
    waters: [mats.water],
    interiorLights,
    gardenLights,
    poolLight,
    ball: zones.ball,
  };
}

function buildBase(kit: Kit, mats: Materials) {
  kit.box(mats.stoneDark, 104, 0.22, 104, 0, -1.55, 0, undefined, { cast: false });
  kit.box(mats.stone, 101, 0.7, 101, 0, -1.05, 0, undefined, { cast: false });
  kit.box(mats.soil, 99, 0.55, 99, 0, -0.42, 0, undefined, { cast: false });
  kit.box(mats.grass, 96, 0.28, 96, 0, -0.02, 0, undefined, { cast: false });
  kit.box(mats.bronze, 100.4, 0.04, 0.08, 0, -0.12, 48, undefined, { cast: false });
  kit.box(mats.bronze, 100.4, 0.04, 0.08, 0, -0.12, -48, undefined, { cast: false });
  kit.box(mats.bronze, 0.08, 0.04, 96, 48, -0.12, 0, undefined, { cast: false });
  kit.box(mats.bronze, 0.08, 0.04, 96, -48, -0.12, 0, undefined, { cast: false });
  for (let i = 0; i < 8; i++) {
    kit.box(mats.pave, 2.2, 0.08, 2.2, -5, 0.06, 8 + i * 2.3, undefined, { cast: false });
  }
  kit.box(mats.pave, 16, 0.08, 28, 34, 0.16, 6, undefined, { cast: false });
  kit.box(mats.pave, 34, 0.12, 20, 1, 0.2, 6, undefined, { cast: false });
}

function wallX(kit: Kit, mat: THREE.Material, x: number, z0: number, z1: number, y0: number, y1: number, parent: THREE.Object3D, t = 0.26) {
  const h = y1 - y0;
  kit.box(mat, t, h, Math.abs(z1 - z0), x, y0 + h / 2, (z0 + z1) / 2, parent);
}

function wallZ(kit: Kit, mat: THREE.Material, z: number, x0: number, x1: number, y0: number, y1: number, parent: THREE.Object3D, t = 0.26) {
  const h = y1 - y0;
  kit.box(mat, Math.abs(x1 - x0), h, t, (x0 + x1) / 2, y0 + h / 2, z, parent);
}

function buildVilla(
  kit: Kit,
  mats: Materials,
  zones: Record<string, THREE.Object3D>,
  lights: THREE.PointLight[],
) {
  const villa = kit.group(0, 0, -3);
  zones.floor1 = villa;
  zones.floor2 = villa;

  kit.box(mats.stoneDark, 25.2, YW, 16, 0, YW / 2, 0, villa);

  const shell = kit.group(0, 0, 0, villa);
  const cutFront = kit.group(0, 0, 0, villa);
  const roof = kit.group(0, 0, 0, villa);
  zones.rooftop = roof;

  wallX(kit, mats.stone, -11.85, -7.6, 7.6, YW, ROOF, shell);
  wallZ(kit, mats.stone, -7.45, -12, -3.5, YW, ROOF, shell);
  wallX(kit, mats.stone, -3.63, -7.6, 1.2, YW, ROOF, shell);
  wallZ(kit, mats.stone, 7.45, -12, -6.5, YW, ROOF, cutFront);
  wallZ(kit, mats.stone, 7.45, -4.4, -3.5, YW, ROOF, cutFront);
  wallX(kit, mats.stone, -6.45, 6.2, 7.6, YW, YW + GF, shell);
  wallX(kit, mats.stone, -4.45, 6.2, 7.6, YW, YW + GF, shell);
  wallZ(kit, mats.woodDark, 6.22, -6.3, -4.55, YW, YW + 2.7, shell);
  kit.box(mats.wood, 1.15, 2.45, 0.08, -5.7, YW + 1.28, 6.28, shell);
  kit.box(mats.bronze, 0.04, 0.16, 0.08, -5.22, YW + 1.15, 6.36, shell);
  kit.box(mats.glass, 0.35, 2.2, 0.06, -4.85, YW + 1.3, 6.28, shell, { cast: false });

  kit.box(mats.roof, 3.4, 0.1, 3.2, -5.4, YW + 2.85, 7.7, shell);
  kit.box(mats.wood, 3.1, 0.05, 2.9, -5.4, YW + 2.78, 7.7, shell);
  kit.cyl(mats.metalDark, 0.07, 2.75, -6.7, YW + 1.4, 8.9, shell, 10);
  kit.cyl(mats.metalDark, 0.07, 2.75, -4.1, YW + 1.4, 8.9, shell, 10);
  steps(kit, mats, shell, -5.4, 7.7, 3);

  [-6.9, -3.9].forEach((x) => {
    kit.box(mats.metalDark, 0.16, 0.42, 0.1, x, YW + 1.7, 7.7, shell);
    const bulb = kit.box(mats.lamp, 0.1, 0.16, 0.06, x, YW + 1.7, 7.78, shell, { cast: false });
    bulb.material = mats.lamp;
  });

  addWindow(kit, mats, shell, "nx", -12.02, YW + 1.7, -2, 1.1, 1.5);
  addWindow(kit, mats, shell, "nx", -12.02, F2 + 1.5, -2, 1.6, 1.6);
  addWindow(kit, mats, shell, "nx", -12.02, F2 + 1.5, 3, 1.1, 1.6);
  addWindow(kit, mats, shell, "nz", -8, YW + 1.6, -7.62, 1.4, 1.3);
  addWindow(kit, mats, shell, "nz", -8, F2 + 1.5, -7.62, 1.8, 1.4);

  wallZ(kit, mats.concrete, -7.45, -3.3, 12.2, YW, YW + GF, shell);
  wallX(kit, mats.concrete, 12.05, -7.6, 7.6, YW, YW + GF, shell);
  wallX(kit, mats.concrete, 8.35, -7.6, -1, YW, YW + GF, shell);
  addWindow(kit, mats, shell, "px", 12.2, YW + 1.7, -2, 2.4, 1.15, 2);
  addWindow(kit, mats, shell, "nz", 10, YW + 1.55, -7.62, 2.2, 1.2, 2);
  wallZ(kit, mats.wood, 7.42, 8.55, 12.05, YW, YW + GF, shell);
  addWindow(kit, mats, shell, "pz", 10.3, YW + 1.65, 7.58, 2.2, 1.55, 2);
  for (let i = 0; i < 5; i++) {
    kit.box(mats.woodDark, 0.07, 2.5, 0.16, 8.72 + i * 0.32, YW + 1.4, 7.68, shell);
  }

  kit.box(mats.stoneDark, 0.46, ROOF - YW, 0.46, -12.05, (YW + ROOF) / 2, 7.5, shell);
  kit.box(mats.stoneDark, 0.46, ROOF - YW, 0.46, -12.05, (YW + ROOF) / 2, -7.5, shell);
  kit.box(mats.metalDark, 24.4, 0.07, 0.08, -0.2, YW + 0.06, 7.68, shell);
  kit.box(mats.metalDark, 15.4, 0.07, 0.08, 3.4, F2 + 0.02, 3.55, shell);

  const frontGlass = curtain(kit, mats, cutFront, -3.15, 8.2, YW + 0.08, YW + GF - 0.05, 7.48, 6);
  kit.box(mats.metalDark, 11.5, 0.16, 0.24, 2.5, YW + 2.2, 7.48, cutFront);
  frontGlass.traverse((o: THREE.Object3D) => {
    o.userData.zone = "living";
  });

  kit.box(mats.concrete, 24.6, SLAB, 16.6, -0.2, YW + GF + SLAB / 2, 0.35, shell);
  kit.box(mats.deck, 15.6, 0.05, 4.3, 2.4, F2 + 0.03, 5.55, shell, { cast: false });

  wallX(kit, mats.concrete, -3.2, -7.4, 3.35, F2, ROOF, shell);
  wallX(kit, mats.concrete, 11.15, -7.4, 3.35, F2, ROOF, shell);
  wallZ(kit, mats.concrete, -7.3, -3.2, 11.2, F2, ROOF, shell);
  const upperFront = curtain(kit, mats, cutFront, -2.9, 10.8, F2 + 0.15, ROOF - 0.12, 3.4, 6);
  upperFront.traverse((o: THREE.Object3D) => {
    o.userData.zone = "bedroom";
  });
  addWindow(kit, mats, shell, "px", 11.3, F2 + 1.5, -2, 1.5, 1.5);

  railing(kit, mats, shell, -2.6, 11.4, 7.35, F2);
  railing(kit, mats, shell, 3.5, 7.5, -2.7, F2, "z");
  railing(kit, mats, shell, 3.5, 7.5, 11.3, F2, "z");

  kit.box(mats.roof, 27.2, 0.34, 19.2, 0, ROOF + 0.18, 0.45, roof);
  kit.box(mats.wood, 16.4, 0.06, 5.2, 3.2, ROOF - 0.02, 5.7, roof);
  kit.box(mats.wood, 25.6, 0.05, 1.15, 0, ROOF - 0.02, 8.7, roof);
  kit.box(mats.metalDark, 27.4, 0.4, 0.1, 0, ROOF + 0.2, 10.0, roof);
  kit.box(mats.metalDark, 27.4, 0.4, 0.1, 0, ROOF + 0.2, -9.1, roof);
  kit.box(mats.metalDark, 0.1, 0.4, 19.2, -13.6, ROOF + 0.2, 0.45, roof);
  kit.box(mats.metalDark, 0.1, 0.4, 19.2, 13.6, ROOF + 0.2, 0.45, roof);
  const parapetY = ROOF + 0.62;
  kit.box(mats.concrete, 24.6, 0.5, 0.16, 0, parapetY, 8.35, roof);
  kit.box(mats.concrete, 24.6, 0.5, 0.16, 0, parapetY, -7.85, roof);
  kit.box(mats.concrete, 0.16, 0.5, 15.8, -12.2, parapetY, 0.25, roof);
  kit.box(mats.concrete, 0.16, 0.5, 15.8, 12.2, parapetY, 0.25, roof);

  kit.box(mats.concrete, 4.4, 2.1, 3.6, -9.2, ROOF + 1.2, -3.2, roof);
  addWindow(kit, mats, roof, "pz", -9.2, ROOF + 1.35, -1.35, 2.2, 0.7, 2);
  kit.box(mats.deck, 10, 0.06, 6.2, 3.2, ROOF + 0.4, 1.2, roof);
  railing(kit, mats, roof, -1.6, 8.2, 4.15, ROOF + 0.4);
  kit.box(mats.soil, 1.3, 0.45, 0.7, 6.6, ROOF + 0.7, -0.6, roof);
  kit.sph(mats.leafB, 0.45, 6.6, ROOF + 1.15, -0.6, roof, 0.8);
  kit.box(mats.soil, 1.3, 0.45, 0.7, 0.2, ROOF + 0.7, 2.4, roof);
  kit.sph(mats.leafA, 0.4, 0.2, ROOF + 1.15, 2.4, roof, 0.85);
  lounger(kit, mats, roof, 3.2, 0.4, 0.2);
  roof.children[roof.children.length - 1].position.y = ROOF + 0.45;

  kit.box(mats.wood, 22, 0.06, 13.5, 0, YW + 0.04, -0.4, shell, { cast: false });
  kit.box(mats.wood, 14, 0.05, 9.5, 2, F2 + 0.04, -1.6, shell, { cast: false });

  const study = kit.group(-8, YW + 0.08, 0, villa);
  kit.box(mats.woodDark, 1.6, 2.2, 0.4, 0, 1.1, -4.6, study);
  kit.box(mats.fabric, 1.5, 0.12, 0.7, 0, 0.5, -2.2, study);
  zones.bedroom = kit.group(-8.2, F2 + 0.08, -1, villa);
  kit.box(mats.woodDark, 2.05, 0.35, 1.7, 0, 0.3, 0, zones.bedroom);
  kit.box(mats.fabric, 1.9, 0.22, 1.55, 0, 0.55, 0.05, zones.bedroom);
  kit.box(mats.fabricDeep, 1.9, 0.12, 0.85, 0, 0.7, 0.35, zones.bedroom);
  kit.box(mats.fabric, 0.55, 0.14, 0.35, -0.5, 0.72, -0.55, zones.bedroom);
  kit.box(mats.fabric, 0.55, 0.14, 0.35, 0.5, 0.72, -0.55, zones.bedroom);
  kit.box(mats.wood, 0.48, 0.5, 0.42, -1.25, 0.25, -0.55, zones.bedroom);
  kit.box(mats.wood, 0.48, 0.5, 0.42, 1.25, 0.25, -0.55, zones.bedroom);
  kit.box(mats.wood, 0.55, 2.3, 2.3, 2.3, 1.15, -1.2, zones.bedroom);

  const living = kit.group(1.2, YW + 0.08, 3.4, villa);
  zones.living = living;
  sofa(kit, mats, living, 0, 0, 1.4, Math.PI);
  kit.box(mats.wood, 1.15, 0.32, 0.65, 0, 0.2, -0.15, living);
  kit.box(mats.stone, 1.05, 0.06, 0.55, 0, 0.4, -0.15, living);
  kit.box(mats.fabric, 3.2, 0.03, 2.2, 0, 0.02, 0.4, living, { cast: false });
  kit.box(mats.stoneDark, 2.6, 1.7, 0.12, 0, 1.15, -3.3, living);
  kit.box(mats.screen, 2.2, 1.25, 0.04, 0, 1.2, -3.2, living, { cast: false });
  kit.box(mats.wood, 2.8, 0.4, 0.4, 0, 0.22, -2.9, living);

  const kitchen = kit.group(7.2, YW + 0.08, -2.2, villa);
  zones.kitchen = kitchen;
  kit.box(mats.plaster, 4.6, 0.9, 0.65, 0, 0.45, -3.4, kitchen);
  kit.box(mats.stone, 4.7, 0.06, 0.7, 0, 0.93, -3.4, kitchen);
  kit.box(mats.plaster, 4.4, 0.7, 0.35, 0, 1.7, -3.55, kitchen);
  kit.box(mats.stone, 1.8, 0.9, 0.8, -0.2, 0.45, -1.2, kitchen);
  kit.box(mats.stone, 1.9, 0.06, 0.9, -0.2, 0.93, -1.2, kitchen);
  kit.box(mats.wood, 2.2, 0.08, 1.0, 1.3, 0.78, 1.6, kitchen);
  kit.cyl(mats.metalDark, 0.05, 0.74, 0.5, 0.4, 1.6, kitchen, 8);
  kit.cyl(mats.metalDark, 0.05, 0.74, 2.1, 0.4, 1.6, kitchen, 8);
  for (let i = 0; i < 4; i++) {
    const cx = 0.55 + (i % 2) * 1.5;
    const cz = 1.05 + Math.floor(i / 2) * 1.15;
    chair(kit, mats, kitchen, cx, 0, cz, i < 2 ? 0 : Math.PI);
  }

  const stairs = kit.group(-2.2, YW + 0.08, -4.8, villa);
  for (let i = 0; i < 14; i++) {
    kit.box(mats.wood, 1.15, 0.08, 0.28, 0, 0.08 + i * 0.255, i * 0.28, stairs);
  }
  kit.box(mats.metalDark, 0.05, 1.1, 3.9, -0.62, 2.2, 1.8, stairs);
  kit.box(mats.glass, 0.02, 0.9, 3.7, -0.62, 1.5, 1.8, stairs, { cast: false });

  const bed2 = kit.group(1.5, F2 + 0.08, -2, villa);
  kit.box(mats.woodDark, 1.7, 0.32, 2.05, 0, 0.28, 0, bed2);
  kit.box(mats.fabric, 1.55, 0.16, 1.9, 0, 0.5, 0, bed2);
  kit.box(mats.wood, 0.45, 1.5, 1.6, 1.35, 0.75, 0, bed2);

  const bath = kit.group(5.2, F2 + 0.08, -4.6, villa);
  kit.box(mats.stone, 1.5, 0.5, 0.55, 0, 0.4, 0, bath);
  kit.box(mats.plaster, 1.2, 0.15, 0.45, 0, 0.72, 0, bath);
  kit.box(mats.glass, 1.3, 1.9, 0.04, 0.9, 1.05, 0.4, bath, { cast: false });

  const gym = kit.group(8.4, F2 + 0.08, -1.2, villa);
  zones.gym = gym;
  const treadmill = (x: number) => {
    const t = kit.group(x, 0, -1.6, gym);
    kit.box(mats.metalDark, 0.7, 0.12, 1.7, 0, 0.2, 0, t);
    kit.box(mats.metalDark, 0.7, 0.7, 0.08, 0, 0.7, -0.75, t);
    kit.box(mats.screen, 0.4, 0.22, 0.03, 0, 0.95, -0.72, t, { cast: false });
  };
  treadmill(-0.9);
  treadmill(0.5);
  kit.box(mats.metalDark, 0.4, 1.5, 1.5, 1.7, 0.75, 0.4, gym);
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 3; i++) kit.cyl(mats.metal, 0.1, 0.28, 1.7, 0.35 + r * 0.4, -0.15 + i * 0.4, gym, 8);
  }
  kit.box(mats.metalDark, 1.3, 0.35, 0.45, -0.2, 0.4, 1.3, gym);
  kit.box(mats.fabricDeep, 1.6, 0.04, 0.7, -1.2, 0.04, 1.1, gym, { cast: false });

  [
    [-6, 1.6, 0],
    [2, 1.7, 1],
    [8, 1.6, -2],
    [-6, F2 + 1.4, -1],
    [4, F2 + 1.5, -1],
    [8, F2 + 1.4, -1],
  ].forEach((p) => {
    const L = new THREE.PointLight("#ffb06a", 0, 8);
    L.position.set(p[0], p[1], p[2]);
    villa.add(L);
    lights.push(L);
    kit.box(mats.lamp, 0.35, 0.04, 0.35, p[0], p[1] + 0.15, p[2], villa, { cast: false });
  });

  return { cutFront, roof };
}

function buildPool(kit: Kit, mats: Materials, zones: Record<string, THREE.Object3D>, scene: THREE.Scene) {
  const pool = kit.group(-28, 0, 2);
  zones.pool = pool;
  kit.box(mats.pave, 20, 0.16, 14, 0, 0.08, 0, pool);
  kit.box(mats.stone, 14.4, 0.7, 8.4, 0, -0.15, 0, pool);
  kit.box(mats.plaster, 13.2, 0.08, 7.2, 0, -0.42, 0, pool, { cast: false });
  const waterGeo = new THREE.PlaneGeometry(13, 7, 24, 12);
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeo, mats.water);
  kit.box(mats.stone, 14.8, 0.1, 0.42, 0, 0.22, 3.95, pool);
  kit.box(mats.stone, 14.8, 0.1, 0.42, 0, 0.22, -3.95, pool);
  kit.box(mats.stone, 0.42, 0.1, 7.6, 6.9, 0.22, 0, pool);
  kit.box(mats.stone, 0.42, 0.1, 7.6, -6.9, 0.22, 0, pool);
  water.position.set(0, 0.12, 0);
  water.castShadow = false;
  pool.add(water);
  for (let i = 0; i < 4; i++) {
    kit.box(mats.stone, 1.6 - i * 0.15, 0.12, 2.2, -5.4, -0.28 + i * 0.12, -2.2, pool);
  }
  lounger(kit, mats, pool, -4, 5.2, 0.15);
  lounger(kit, mats, pool, -1.6, 5.2, -0.05);
  lounger(kit, mats, pool, 0.8, 5.3, 0.1);
  umbrella(kit, mats, pool, -2.8, 5.6);

  const jac = kit.group(0, 0, 9.2, pool);
  zones.jacuzzi = jac;
  kit.cyl(mats.stone, 2.15, 0.7, 0, 0.35, 0, jac, 28);
  kit.cyl(mats.stoneDark, 1.85, 0.2, 0, 0.55, 0, jac, 24);
  const jg = new THREE.CircleGeometry(1.7, 28);
  jg.rotateX(-Math.PI / 2);
  const jw = new THREE.Mesh(jg, mats.water);
  jw.position.y = 0.62;
  jac.add(jw);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    kit.cyl(mats.metal, 0.06, 0.12, Math.cos(a) * 1.3, 0.62, Math.sin(a) * 1.3, jac, 8);
  }
  kit.box(mats.wood, 1.2, 0.08, 0.45, 2.5, 0.5, 0, jac);
  kit.tag(jac, "jacuzzi");
  kit.tag(pool, "pool");
  kit.tag(jac, "jacuzzi");
  scene.add(pool);
}

function buildCourt(kit: Kit, mats: Materials, zones: Record<string, THREE.Object3D>) {
  const court = kit.group(-18, 0, -36);
  zones.court = court;
  kit.box(mats.court, 22, 0.12, 13, 0, 0.06, 0, court);
  const line = (w: number, d: number, x: number, z: number) =>
    kit.box(mats.line, w, 0.02, d, x, 0.13, z, court, { cast: false });
  line(21.4, 0.08, 0, -6.3);
  line(21.4, 0.08, 0, 6.3);
  line(0.08, 12.6, -10.7, 0);
  line(0.08, 12.6, 10.7, 0);
  line(0.08, 8.2, 4.6, 0);
  line(4.8, 0.08, 7, -4.1);
  line(4.8, 0.08, 7, 4.1);
  const arc = new THREE.Mesh(new THREE.RingGeometry(3.1, 3.22, 32, 1, 0, Math.PI), mats.line);
  arc.rotation.x = -Math.PI / 2;
  arc.rotation.z = Math.PI / 2;
  arc.position.set(6.2, 0.14, 0);
  court.add(arc);

  const hoop = kit.group(-9.4, 0.12, 0, court);
  kit.cyl(mats.metalDark, 0.12, 3.3, 0, 1.65, 0, hoop, 10);
  kit.box(mats.metalDark, 1.5, 0.1, 0.1, 0.7, 3.15, 0, hoop);
  kit.box(mats.glass, 1.5, 1.05, 0.05, 1.35, 2.85, 0, hoop, { cast: false });
  kit.box(mats.line, 0.7, 0.5, 0.02, 1.35, 2.7, 0.04, hoop, { cast: false });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 18), mats.paintRed);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(1.72, 2.45, 0);
  hoop.add(rim);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const net = kit.box(mats.line, 0.015, 0.38, 0.015, 1.72 + Math.cos(a) * 0.22, 2.2, Math.sin(a) * 0.22, hoop, {
      cast: false,
    });
    net.lookAt(1.72, 1.9, 0);
  }
  const ball = kit.sph(mats.paintRed, 0.22, 2.4, 0.5, 1.2, court);
  for (let i = 0; i <= 8; i++) {
    kit.cyl(mats.metal, 0.05, 2.4, -10.5 + i * 2.6, 1.2, -6.5, court, 6);
    kit.cyl(mats.metal, 0.05, 2.4, -10.5 + i * 2.6, 1.2, 6.5, court, 6);
  }
  kit.box(mats.metal, 21, 0.05, 0.05, 0, 2.35, -6.5, court);
  kit.box(mats.metal, 21, 0.05, 0.05, 0, 2.35, 6.5, court);
  kit.tag(court, "court");
  zones.ball = ball;
}

function buildGarage(kit: Kit, mats: Materials, zones: Record<string, THREE.Object3D>) {
  const g = kit.group(33, 0, -6);
  zones.garage = g;
  kit.box(mats.stoneDark, 14.4, 0.4, 10.4, 0, 0.2, 0, g);
  wallX(kit, mats.concrete, -7, -5, 5, 0.4, 4.3, g);
  wallX(kit, mats.concrete, 7, -5, 5, 0.4, 4.3, g);
  wallZ(kit, mats.concrete, -4.9, -7, 7, 0.4, 4.3, g);
  wallZ(kit, mats.concrete, 4.9, -7, -2.2, 0.4, 3.2, g);
  wallZ(kit, mats.concrete, 4.9, 2.2, 7, 0.4, 3.2, g);
  kit.box(mats.metalDark, 4.2, 0.18, 0.12, 0, 3.55, 5.02, g);
  kit.box(mats.metalDark, 4.2, 0.18, 0.12, 0, 3.28, 5.02, g);
  kit.box(mats.metalDark, 4.2, 0.18, 0.12, 0, 3.01, 5.02, g);
  addWindow(kit, mats, g, "pz", 4.6, 3.3, 5.05, 2.2, 0.8, 2);
  kit.box(mats.roof, 15.2, 0.28, 11.2, 0, 4.5, 0, g);
  kit.box(mats.wood, 14.4, 0.05, 10.2, 0, 4.32, 0, g);
  kit.box(mats.stoneDark, 12, 0.06, 8.4, 0, 0.44, 0, g);
  kit.box(mats.metalDark, 2.2, 1.3, 0.5, -4.2, 1.1, -3.2, g);
  kit.box(mats.lamp, 0.5, 0.06, 0.5, -2, 4.2, 0, g, { cast: false });
  kit.box(mats.lamp, 0.5, 0.06, 0.5, 2, 4.2, 0, g, { cast: false });
  const garageLight = new THREE.PointLight("#ffd2a1", 0, 10);
  garageLight.position.set(0, 3.8, 0);
  g.add(garageLight);
  g.userData.garageLight = garageLight;
  kit.tag(g, "garage");

  const car = makeCar(mats, false);
  car.position.set(29.2, 0, 16.2);
  zones.supercar = car;
  kit.tag(car, "supercar");
  const suv = makeCar(mats, true);
  suv.position.set(36.4, 0, 16.8);
  zones.suv = suv;
  kit.tag(suv, "suv");
  kit.add(car);
  kit.add(suv);
  kit.box(mats.line, 0.08, 0.02, 6, 27.2, 0.1, 13, undefined, { cast: false });
  kit.box(mats.line, 0.08, 0.02, 6, 33.4, 0.1, 13, undefined, { cast: false });
  kit.box(mats.line, 0.08, 0.02, 6, 39.4, 0.1, 13, undefined, { cast: false });
}

function buildGarden(
  kit: Kit,
  mats: Materials,
  zones: Record<string, THREE.Object3D>,
  lights: THREE.PointLight[],
) {
  const garden = kit.group(0, 0, 0);
  zones.garden = garden;
  const spots: [number, number, number, number][] = [
    [-42, -8, 1, 1.35],
    [-40, 22, 1, 1.55],
    [-18, 30, 2, 1.15],
    [8, 34, 1, 1.4],
    [22, 30, 0, 1.05],
    [44, 24, 1, 1.25],
    [46, -14, 2, 1.5],
    [42, -34, 1, 1.1],
    [-8, -28, 0, 1.2],
    [-40, -34, 1, 1.3],
    [14, -30, 2, 1],
    [-24, 18, 1, 0.9],
  ];
  spots.forEach((s) => tree(kit, mats, garden, s[0], s[1], s[2], s[3]));

  kit.box(mats.leafC, 0.9, 0.7, 8, -46, 0.38, -12, garden);
  kit.box(mats.leafC, 0.9, 0.7, 8, -46, 0.38, 8, garden);
  kit.box(mats.leafC, 0.9, 0.7, 7, 46, 0.38, -16, garden);
  kit.box(mats.leafA, 8, 0.65, 0.85, -28, 0.36, 42, garden);
  kit.box(mats.leafB, 7, 0.65, 0.85, 18, 0.36, 42, garden);

  const bed = kit.group(-12, 0, 22, garden);
  kit.box(mats.woodDark, 8.4, 0.4, 3.2, 0, 0.2, 0, bed);
  kit.box(mats.soil, 7.8, 0.28, 2.6, 0, 0.28, 0, bed);
  for (let i = 0; i < 18; i++) {
    const m = mats.flowerMats[i % mats.flowerMats.length];
    kit.sph(m, 0.16 + (i % 3) * 0.03, -3.4 + (i % 6) * 1.25, 0.55, -0.7 + Math.floor(i / 6) * 0.7, bed, 0.8);
  }

  [[-34, 28, 1.1], [18, 8, 0.8], [6, -22, 0.95], [-30, -18, 0.7]].forEach((r) => {
    kit.sph(mats.stone, r[2], r[0], r[2] * 0.35, r[1], garden, 0.65);
  });

  const lamps: [number, number][] = [
    [-8, 12],
    [6, 14],
    [-20, 8],
    [18, 22],
    [-16, -16],
    [24, -4],
  ];
  lamps.forEach((p) => {
    kit.cyl(mats.metalDark, 0.05, 1.35, p[0], 0.68, p[1], garden, 8);
    kit.box(mats.lamp, 0.22, 0.22, 0.22, p[0], 1.45, p[1], garden, { cast: false });
    const L = new THREE.PointLight("#ffc98a", 0, 7);
    L.position.set(p[0], 1.5, p[1]);
    garden.add(L);
    lights.push(L);
  });

  const fount = kit.group(-34, 0, 26, garden);
  kit.cyl(mats.stone, 2.1, 0.45, 0, 0.25, 0, fount, 22);
  const fg = new THREE.CircleGeometry(1.7, 22);
  fg.rotateX(-Math.PI / 2);
  const fw = new THREE.Mesh(fg, mats.water);
  fw.position.y = 0.48;
  fount.add(fw);
  kit.cyl(mats.stone, 0.18, 0.9, 0, 0.7, 0, fount, 10);

  const frontPlant: [number, number, number][] = [
    [-10, 6.2, 0.9],
    [-8.2, 6.4, 1.1],
    [-1.2, 7.2, 0.85],
    [1.4, 7.4, 1],
    [4.2, 7.2, 0.8],
    [7.6, 6.8, 0.95],
    [11.2, 6.2, 0.85],
    [-26, 8.5, 1.05],
    [-22, -2, 0.9],
    [20, 20, 0.8],
    [12, 12, 0.75],
    [-6, 18, 0.9],
  ];
  frontPlant.forEach((p) => shrub(kit, mats, garden, p[0], p[1], p[2]));
}

function buildLounge(kit: Kit, mats: Materials, zones: Record<string, THREE.Object3D>) {
  const lounge = kit.group(2, 0, 22);
  zones.lounge = lounge;
  kit.box(mats.deck, 7.5, 0.12, 5.2, 0, 0.08, 0, lounge);
  sofa(kit, mats, lounge, -1.2, 0.12, 0.4, Math.PI / 2);
  kit.box(mats.stone, 1.1, 0.28, 0.6, 0.8, 0.28, 0.2, lounge);
  umbrella(kit, mats, lounge, 1.6, -0.8);
  chair(kit, mats, lounge, 1.8, 0.12, 1.3, -0.6);
}

function buildBbq(kit: Kit, mats: Materials, zones: Record<string, THREE.Object3D>) {
  const bbq = kit.group(16, 0, 16);
  zones.bbq = bbq;
  kit.box(mats.deck, 9, 0.14, 6.5, 0, 0.08, 0, bbq);
  [
    [-3.6, -2.6],
    [3.6, -2.6],
    [-3.6, 2.6],
    [3.6, 2.6],
  ].forEach((p) => kit.cyl(mats.woodDark, 0.1, 2.7, p[0], 1.45, p[1], bbq, 8));
  kit.box(mats.wood, 8, 0.16, 0.16, 0, 2.75, -2.6, bbq);
  kit.box(mats.wood, 8, 0.16, 0.16, 0, 2.75, 2.6, bbq);
  for (let i = 0; i < 8; i++) kit.box(mats.wood, 8.2, 0.06, 0.18, 0, 2.9, -2.4 + i * 0.68, bbq);

  kit.box(mats.stone, 2.2, 1.05, 0.8, -2.6, 0.65, 1.4, bbq);
  kit.box(mats.metalDark, 1.5, 0.12, 0.7, -2.6, 1.2, 1.4, bbq);
  kit.box(mats.metal, 1.2, 0.45, 0.08, -2.6, 1.55, 1.05, bbq);
  kit.box(mats.paintRed, 0.28, 0.08, 0.16, -2.9, 1.32, 1.5, bbq, { cast: false });
  kit.box(mats.woodDark, 0.22, 0.08, 0.16, -2.5, 1.32, 1.5, bbq, { cast: false });

  kit.box(mats.wood, 2.4, 0.08, 1.05, 1.1, 0.8, 0.2, bbq);
  kit.cyl(mats.woodDark, 0.06, 0.74, 0.2, 0.4, 0.2, bbq, 8);
  kit.cyl(mats.woodDark, 0.06, 0.74, 2.0, 0.4, 0.2, bbq, 8);
  chair(kit, mats, bbq, 0.3, 0.1, -0.7, 0);
  chair(kit, mats, bbq, 1.1, 0.1, -0.7, 0);
  chair(kit, mats, bbq, 1.9, 0.1, -0.7, 0);
  chair(kit, mats, bbq, 0.3, 0.1, 1.1, Math.PI);
  chair(kit, mats, bbq, 1.1, 0.1, 1.1, Math.PI);
  chair(kit, mats, bbq, 1.9, 0.1, 1.1, Math.PI);
  kit.box(mats.lamp, 0.16, 0.5, 0.16, 0, 2.4, 0, bbq, { cast: false });
}
