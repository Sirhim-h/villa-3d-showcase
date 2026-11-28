import * as THREE from "three";

const boxCache = new Map<string, THREE.BufferGeometry>();

function sizedBox(w: number, h: number, d: number) {
  const rw = Math.max(0.02, Math.round(w * 200) / 200);
  const rh = Math.max(0.02, Math.round(h * 200) / 200);
  const rd = Math.max(0.02, Math.round(d * 200) / 200);
  const key = `${rw}|${rh}|${rd}`;
  const hit = boxCache.get(key);
  if (hit) return hit;
  const g = new THREE.BoxGeometry(rw, rh, rd);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  const scales: [number, number][] = [
    [rd, rh],
    [rd, rh],
    [rw, rd],
    [rw, rd],
    [rw, rh],
    [rw, rh],
  ];
  const tile = 0.32;
  for (let f = 0; f < 6; f++) {
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i;
      uv.setXY(idx, uv.getX(idx) * scales[f][0] * tile, uv.getY(idx) * scales[f][1] * tile);
    }
  }
  boxCache.set(key, g);
  return g;
}

export type BoxOpts = { cast?: boolean; receive?: boolean; rotY?: number; zone?: string };

export function createKit(parent: THREE.Object3D) {
  function add<T extends THREE.Object3D>(obj: T, to?: THREE.Object3D, zone?: string) {
    (to ?? parent).add(obj);
    if (zone) obj.userData.zone = zone;
    return obj;
  }

  function box(
    mat: THREE.Material,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    to?: THREE.Object3D,
    o?: BoxOpts,
  ) {
    const m = new THREE.Mesh(sizedBox(w, h, d), mat);
    m.position.set(x, y, z);
    if (o?.rotY) m.rotation.y = o.rotY;
    m.castShadow = o?.cast !== false;
    m.receiveShadow = o?.receive !== false;
    if (o?.zone) m.userData.zone = o.zone;
    return add(m, to);
  }

  function cyl(
    mat: THREE.Material,
    r: number,
    h: number,
    x: number,
    y: number,
    z: number,
    to?: THREE.Object3D,
    seg = 14,
    o?: BoxOpts,
  ) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
    m.position.set(x, y, z);
    m.castShadow = o?.cast !== false;
    m.receiveShadow = o?.receive !== false;
    if (o?.rotY) m.rotation.y = o.rotY;
    return add(m, to, o?.zone);
  }

  function sph(
    mat: THREE.Material,
    r: number,
    x: number,
    y: number,
    z: number,
    to?: THREE.Object3D,
    sy = 1,
  ) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat);
    m.position.set(x, y, z);
    m.scale.y = sy;
    m.castShadow = true;
    m.receiveShadow = true;
    return add(m, to);
  }

  function cone(mat: THREE.Material, r: number, h: number, x: number, y: number, z: number, to?: THREE.Object3D) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    return add(m, to);
  }

  function group(x = 0, y = 0, z = 0, to?: THREE.Object3D) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    return add(g, to);
  }

  function tag(obj: THREE.Object3D, zone: string) {
    obj.traverse((c: THREE.Object3D) => {
      c.userData.zone = zone;
    });
  }

  return { box, cyl, sph, cone, group, tag, add };
}

export type Kit = ReturnType<typeof createKit>;
