import { useEffect, useRef, useState } from "react";
import {
  Armchair,
  Bath,
  BedDouble,
  Building2,
  Car,
  CarFront,
  Crosshair,
  Dumbbell,
  Eye,
  Flame,
  Home,
  Layers,
  Moon,
  PanelLeft,
  Sofa,
  Sun,
  SunMedium,
  Sunset,
  Trees,
  UtensilsCrossed,
  Warehouse,
  Waves,
  X,
} from "lucide-react";
import { ENVS, NAV, ZONES, type EnvName } from "@/villa/content";
import type { VillaWorld } from "@/villa/world";

const ICONS: Record<string, typeof Home> = {
  home: Home,
  layers: Layers,
  building: Building2,
  sofa: Sofa,
  kitchen: UtensilsCrossed,
  bed: BedDouble,
  gym: Dumbbell,
  roof: SunMedium,
  pool: Waves,
  bath: Bath,
  court: Crosshair,
  bbq: Flame,
  trees: Trees,
  lounge: Armchair,
  garage: Warehouse,
  car: CarFront,
  suv: Car,
  eye: Eye,
  sun: Sun,
  sunset: Sunset,
  moon: Moon,
};

export function VillaShell() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<VillaWorld | null>(null);
  const [zone, setZone] = useState("overview");
  const [env, setEnv] = useState<EnvName>("day");
  const [navOpen, setNavOpen] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const info = ZONES[zone] ?? ZONES.overview;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let dead = false;
    let world: VillaWorld | null = null;
    void import("@/villa/world").then(({ VillaWorld: W }) => {
      if (dead) return;
      try {
        world = new W(canvas);
        world.onPick = (id) => {
          setZone(id);
          setPanelOpen(true);
        };
        worldRef.current = world;
        setReady(true);
      } catch (err) {
        console.error(err);
        setFailed(true);
      }
    });
    const onResize = () => worldRef.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      dead = true;
      window.removeEventListener("resize", onResize);
      world?.dispose();
      worldRef.current = null;
    };
  }, []);

  function choose(id: string) {
    setZone(id);
    setPanelOpen(true);
    worldRef.current?.select(id);
  }

  function chooseEnv(id: EnvName) {
    setEnv(id);
    worldRef.current?.setEnv(id);
  }

  return (
    <main className="stage">
      <canvas ref={canvasRef} />
      <nav className={navOpen ? "nav glass" : "nav glass collapsed"} aria-label="场景导航">
        <div className="nav-head">
          <div className="mark">墅</div>
          <div className="brand">
            <b>ANIME VILLA</b>
            <span>现代豪宅沙盘</span>
          </div>
          <button className="icon-btn" type="button" aria-label="收起导航" onClick={() => setNavOpen((v) => !v)}>
            <PanelLeft size={16} />
          </button>
        </div>
        <div className="nav-scroll">
          {NAV.map((sec) => (
            <div key={sec.title}>
              <div className="sec">{sec.title}</div>
              {sec.items.map((item) => {
                const Icon = ICONS[item.icon] ?? Eye;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={zone === item.id ? "nav-item active" : "nav-item"}
                    onClick={() => choose(item.id)}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
          <div className="sec">环境</div>
          {ENVS.map((item) => {
            const Icon = ICONS[item.icon] ?? Sun;
            return (
              <button
                key={item.id}
                type="button"
                className={env === item.id ? "nav-item active" : "nav-item"}
                onClick={() => chooseEnv(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {panelOpen ? (
        <aside className="panel glass" aria-label="详情">
          <button className="panel-close" type="button" aria-label="关闭详情" onClick={() => setPanelOpen(false)}>
            <X size={16} />
          </button>
          <div className="kicker">{info.tag}</div>
          <h1>{info.title}</h1>
          <p>{info.desc}</p>
          <div>
            {info.specs.map((row) => (
              <div className="spec" key={row[0]}>
                <span>{row[0]}</span>
                <b>{row[1]}</b>
              </div>
            ))}
          </div>
          <div className="actions">
            <button className="btn" type="button" onClick={() => choose(zone)}>
              聚焦
            </button>
            <button className="btn ghost" type="button" onClick={() => choose("overview")}>
              返回总览
            </button>
          </div>
        </aside>
      ) : (
        <button className="panel-open glass" type="button" aria-label="打开详情" onClick={() => setPanelOpen(true)}>
          <Eye size={16} />
        </button>
      )}

      <div className="hint glass">左键旋转 · 滚轮缩放 · 右键平移</div>

      <div className={ready ? "load hide" : "load"}>
        <div className="load-card">
          <b>{failed ? "无法启动场景" : "Anime Villa"}</b>
          <span>{failed ? "当前环境不支持 WebGL" : "正在搭建微缩豪宅"}</span>
          {!failed && (
            <div className="bar">
              <i />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
