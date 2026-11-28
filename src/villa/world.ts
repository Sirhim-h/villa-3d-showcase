import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildScene } from "./buildScene";
import { ZONES, type EnvName } from "./content";
import { createMaterials } from "./materials";

type Fly = {
  t: number;
  dur: number;
  fromC: THREE.Vector3;
  toC: THREE.Vector3;
  fromT: THREE.Vector3;
  toT: THREE.Vector3;
};

type EnvState = {
  t: number;
  from: EnvSnap;
  to: EnvSnap;
  name: EnvName;
};

type EnvSnap = {
  top: THREE.Color;
  hor: THREE.Color;
  bot: THREE.Color;
  sun: THREE.Color;
  sunI: number;
  hemi: number;
  amb: number;
  exp: number;
  inL: number;
  garden: number;
  pool: number;
  lamp: number;
};

const PRESETS: Record<EnvName, EnvSnap & { sunPos: THREE.Vector3 }> = {
  day: {
    top: new THREE.Color("#9eb6d4"),
    hor: new THREE.Color("#e7efe8"),
    bot: new THREE.Color("#c9d4c4"),
    sun: new THREE.Color("#fff3dd"),
    sunI: 3.5,
    hemi: 0.36,
    amb: 0.15,
    exp: 1.02,
    inL: 0,
    garden: 0,
    pool: 0,
    lamp: 0.08,
    sunPos: new THREE.Vector3(22, 36, 30),
  },
  dusk: {
    top: new THREE.Color("#3d4e78"),
    hor: new THREE.Color("#e39a62"),
    bot: new THREE.Color("#c46a45"),
    sun: new THREE.Color("#ff8a3d"),
    sunI: 1.7,
    hemi: 0.32,
    amb: 0.16,
    exp: 0.98,
    inL: 6,
    garden: 4,
    pool: 6,
    lamp: 1.4,
    sunPos: new THREE.Vector3(-48, 16, 18),
  },
  night: {
    top: new THREE.Color("#070d18"),
    hor: new THREE.Color("#152238"),
    bot: new THREE.Color("#0c1424"),
    sun: new THREE.Color("#9eb6e8"),
    sunI: 0.22,
    hemi: 0.12,
    amb: 0.05,
    exp: 0.9,
    inL: 10,
    garden: 7,
    pool: 12,
    lamp: 2.2,
    sunPos: new THREE.Vector3(-20, 40, -30),
  },
};

function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export class VillaWorld {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly scene = new THREE.Scene();
  readonly controls: OrbitControls;
  private fly: Fly | null = null;
  private envAnim: EnvState | null = null;
  private env: EnvName = "day";
  private raf = 0;
  private last = 0;
  private ballBase = 0;
  private readonly sun: THREE.DirectionalLight;
  private readonly hemi: THREE.HemisphereLight;
  private readonly amb: THREE.AmbientLight;
  private readonly skyMat: THREE.ShaderMaterial;
  private readonly built: ReturnType<typeof buildScene>;
  private readonly highlight: THREE.Group;
  private readonly tmp = new THREE.Vector2();
  private down = { x: 0, y: 0 };
  onPick: ((id: string) => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.15, 400);
    this.camera.position.set(32, 16, 34);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(1, 4.2, -1);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 130;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minPolarAngle = 0.08;
    this.controls.update();

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: PRESETS.day.top.clone() },
        uHor: { value: PRESETS.day.hor.clone() },
        uBot: { value: PRESETS.day.bot.clone() },
      },
      vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vP; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot;
        void main(){
          float h = normalize(vP).y;
          vec3 col = mix(uHor, uTop, smoothstep(0.0, 0.62, h));
          col = mix(uBot, col, smoothstep(-0.15, 0.08, h));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 28, 16), this.skyMat);
    this.scene.add(sky);
    this.scene.fog = new THREE.Fog(PRESETS.day.hor.clone(), 90, 210);

    this.hemi = new THREE.HemisphereLight("#d7e6f2", "#6d7a58", 0.36);
    this.scene.add(this.hemi);
    this.amb = new THREE.AmbientLight("#fff4e8", 0.15);
    this.scene.add(this.amb);
    this.sun = new THREE.DirectionalLight("#fff3dd", 3.5);
    this.sun.position.copy(PRESETS.day.sunPos);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -55;
    this.sun.shadow.camera.right = 55;
    this.sun.shadow.camera.top = 55;
    this.sun.shadow.camera.bottom = -55;
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 160;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.sun);
    const fill = new THREE.DirectionalLight("#d5e2f0", 0.7);
    fill.position.set(-28, 18, -16);
    this.scene.add(fill);

    const mats = createMaterials();
    this.built = buildScene(this.scene, mats);
    this.ballBase = this.built.ball.position.y;
    this.highlight = this.makeHighlight();
    this.scene.add(this.highlight);

    canvas.addEventListener("pointerdown", (e) => {
      this.down.x = e.clientX;
      this.down.y = e.clientY;
      this.fly = null;
    });
    canvas.addEventListener("pointerup", (e) => {
      const dx = e.clientX - this.down.x;
      const dy = e.clientY - this.down.y;
      if (dx * dx + dy * dy > 16) return;
      this.pick(e.clientX, e.clientY);
    });

    this.resize();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  select(id: string) {
    const info = ZONES[id];
    if (!info) return;
    this.fly = {
      t: 0,
      dur: 1.15,
      fromC: this.camera.position.clone(),
      toC: new THREE.Vector3(...info.cam),
      fromT: this.controls.target.clone(),
      toT: new THREE.Vector3(...info.tgt),
    };
    const interior = Boolean(info.interior);
    this.built.cutFront.visible = !interior;
    this.built.roof.visible = !interior;
    const focus = this.built.zones[id];
    this.showHighlight(id === "overview" || id.startsWith("view-") ? null : (focus ?? null));
  }

  setEnv(name: EnvName) {
    if (this.env === name && !this.envAnim) return;
    this.env = name;
    const cur = this.snap();
    this.envAnim = { t: 0, from: cur, to: { ...PRESETS[name] }, name };
    this.sun.position.copy(PRESETS[name].sunPos);
  }

  resize() {
    const c = this.renderer.domElement;
    const w = c.clientWidth || window.innerWidth;
    const h = c.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.controls.dispose();
    this.renderer.dispose();
  }

  private snap(): EnvSnap {
    const u = this.skyMat.uniforms;
    return {
      top: (u.uTop.value as THREE.Color).clone(),
      hor: (u.uHor.value as THREE.Color).clone(),
      bot: (u.uBot.value as THREE.Color).clone(),
      sun: this.sun.color.clone(),
      sunI: this.sun.intensity,
      hemi: this.hemi.intensity,
      amb: this.amb.intensity,
      exp: this.renderer.toneMappingExposure,
      inL: this.built.interiorLights[0]?.intensity ?? 0,
      garden: this.built.gardenLights[0]?.intensity ?? 0,
      pool: this.built.poolLight.intensity,
      lamp: this.built.lamp.emissiveIntensity,
    };
  }

  private loop() {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    const t = now / 1000;
    if (this.fly) {
      this.fly.t += dt;
      const k = ease(Math.min(1, this.fly.t / this.fly.dur));
      this.camera.position.lerpVectors(this.fly.fromC, this.fly.toC, k);
      this.controls.target.lerpVectors(this.fly.fromT, this.fly.toT, k);
      if (k >= 1) this.fly = null;
    }
    if (this.envAnim) {
      this.envAnim.t += dt / 1.15;
      const k = ease(Math.min(1, this.envAnim.t));
      const a = this.envAnim.from;
      const b = this.envAnim.to;
      const u = this.skyMat.uniforms;
      (u.uTop.value as THREE.Color).copy(a.top).lerp(b.top, k);
      (u.uHor.value as THREE.Color).copy(a.hor).lerp(b.hor, k);
      (u.uBot.value as THREE.Color).copy(a.bot).lerp(b.bot, k);
      this.sun.color.copy(a.sun).lerp(b.sun, k);
      this.sun.intensity = THREE.MathUtils.lerp(a.sunI, b.sunI, k);
      this.hemi.intensity = THREE.MathUtils.lerp(a.hemi, b.hemi, k);
      this.amb.intensity = THREE.MathUtils.lerp(a.amb, b.amb, k);
      this.renderer.toneMappingExposure = THREE.MathUtils.lerp(a.exp, b.exp, k);
      const inL = THREE.MathUtils.lerp(a.inL, b.inL, k);
      const gL = THREE.MathUtils.lerp(a.garden, b.garden, k);
      this.built.interiorLights.forEach((l) => (l.intensity = inL));
      this.built.gardenLights.forEach((l) => (l.intensity = gL));
      this.built.poolLight.intensity = THREE.MathUtils.lerp(a.pool, b.pool, k);
      this.built.lamp.emissiveIntensity = THREE.MathUtils.lerp(a.lamp, b.lamp, k);
      const fog = this.scene.fog as THREE.Fog;
      fog.color.copy(u.uHor.value as THREE.Color);
      if (k >= 1) this.envAnim = null;
    }
    this.built.waters.forEach((m) => {
      m.uniforms.uTime.value = t;
    });
    this.built.ball.position.y = this.ballBase + Math.abs(Math.sin(t * 2.1)) * 0.28;
    this.built.ball.rotation.z += dt * 1.5;
    if (this.highlight.visible) {
      const m = this.highlight.children[0] as THREE.Mesh;
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.35 + Math.sin(t * 3) * 0.15;
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  private pick(cx: number, cy: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.tmp.x = ((cx - rect.left) / rect.width) * 2 - 1;
    this.tmp.y = -((cy - rect.top) / rect.height) * 2 + 1;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(this.tmp, this.camera);
    const hits = ray.intersectObjects(this.scene.children, true);
    for (const hit of hits) {
      let o: THREE.Object3D | null = hit.object;
      while (o) {
        const id = o.userData.zone as string | undefined;
        if (id && ZONES[id]) {
          this.select(id);
          this.onPick?.(id);
          return;
        }
        o = o.parent;
      }
    }
  }

  private showHighlight(obj: THREE.Object3D | null) {
    if (!obj) {
      this.highlight.visible = false;
      return;
    }
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) {
      this.highlight.visible = false;
      return;
    }
    const c = box.getCenter(new THREE.Vector3());
    const s = box.getSize(new THREE.Vector3());
    const y = Math.max(0.08, box.min.y);
    const x0 = c.x - s.x / 2;
    const x1 = c.x + s.x / 2;
    const z0 = c.z - s.z / 2;
    const z1 = c.z + s.z / 2;
    const bars = this.highlight.children as THREE.Mesh[];
    bars[0].position.set((x0 + x1) / 2, y, z0);
    bars[0].scale.set(Math.max(0.4, s.x), 1, 1);
    bars[1].position.set((x0 + x1) / 2, y, z1);
    bars[1].scale.set(Math.max(0.4, s.x), 1, 1);
    bars[2].position.set(x0, y, (z0 + z1) / 2);
    bars[2].scale.set(1, 1, Math.max(0.4, s.z));
    bars[3].position.set(x1, y, (z0 + z1) / 2);
    bars[3].scale.set(1, 1, Math.max(0.4, s.z));
    this.highlight.visible = true;
  }

  private makeHighlight() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: "#b08a58",
      emissive: "#b08a58",
      emissiveIntensity: 0.4,
      roughness: 0.4,
    });
    const geoA = new THREE.BoxGeometry(1, 0.06, 0.08);
    const geoB = new THREE.BoxGeometry(0.08, 0.06, 1);
    g.add(new THREE.Mesh(geoA, mat));
    g.add(new THREE.Mesh(geoA, mat));
    g.add(new THREE.Mesh(geoB, mat));
    g.add(new THREE.Mesh(geoB, mat));
    g.visible = false;
    return g;
  }
}
