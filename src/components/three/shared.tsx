import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { FilterState, Reading } from "@/lib/esp32";
import type { PartId } from "./deviceInfo";
import { cn } from "@/lib/utils";

export type Quality = "low" | "medium" | "high";
export type LabelMode = "off" | "minimal" | "full";

export interface SceneOptions {
  labels: LabelMode;
  exploded: boolean;
  xray: boolean;
  cutaway: boolean;
  quality: Quality;
  autoRotate: boolean;
  timeScale: number;
  camGoal: { pos: [number, number, number]; target: [number, number, number]; nonce: number } | null;
  selected: PartId | null;
  onSelect: (p: PartId) => void;
  onDeselect?: () => void;
}

export interface QualityParams {
  water: number; fibres: number; bristles: number; fuzz: number; clumps: number;
  shadow: number; post: boolean; ao: boolean; transmission: boolean; dpr: [number, number]; seg: number; hoseSeg: number;
}

export const QUALITY: Record<Quality, QualityParams> = {
  low: { water: 2000, fibres: 70, bristles: 160, fuzz: 180, clumps: 110, shadow: 512, post: false, ao: false, transmission: false, dpr: [1, 1.25], seg: 32, hoseSeg: 360 },
  medium: { water: 3600, fibres: 150, bristles: 320, fuzz: 380, clumps: 220, shadow: 1024, post: true, ao: false, transmission: true, dpr: [1, 1.5], seg: 48, hoseSeg: 640 },
  high: { water: 6000, fibres: 260, bristles: 560, fuzz: 700, clumps: 360, shadow: 2048, post: true, ao: true, transmission: true, dpr: [1, 2], seg: 72, hoseSeg: 900 },
};

/* ---------- Flow path ---------- */
export const INLET_PORT = new THREE.Vector3(-1.55, 3.6, 0.7); // tangential entry
export const OUTLET_PORT = new THREE.Vector3(1.5, 1.3, 0);
export const ELEC_POS = new THREE.Vector3(2.6, 4.3, 0);

export const inletCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-5.35, 1.2, 0), new THREE.Vector3(-4.7, 1.3, 0.1), new THREE.Vector3(-4.0, 3.2, 0.35),
  new THREE.Vector3(-2.6, 3.62, 0.62), INLET_PORT.clone(),
]);
export const outletCurve = new THREE.CatmullRomCurve3([
  OUTLET_PORT.clone(), new THREE.Vector3(3, 1.3, 0), new THREE.Vector3(4.6, 1.3, 0), new THREE.Vector3(5.25, 1.05, 0), new THREE.Vector3(5.35, 0.78, 0),
]);

export interface LUT { pts: Float32Array; n: number }
export function makeLUT(c: THREE.Curve<THREE.Vector3>, n = 240): LUT {
  const pts = new Float32Array((n + 1) * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, v); pts[i * 3] = v.x; pts[i * 3 + 1] = v.y; pts[i * 3 + 2] = v.z; }
  return { pts, n };
}
export function lutAt(l: LUT, u: number, out: Float32Array) {
  const f = Math.min(Math.max(u, 0), 1) * l.n;
  const i = Math.min(Math.floor(f), l.n - 1);
  const t = f - i;
  for (let k = 0; k < 3; k++) out[k] = (l.pts[i * 3 + k] ?? 0) * (1 - t) + (l.pts[(i + 1) * 3 + k] ?? 0) * t;
}
export const INLET_LUT = makeLUT(inletCurve);
export const OUTLET_LUT = makeLUT(outletCurve);

/** Find curve parameter closest to a given x. */
export function uAtX(c: THREE.Curve<THREE.Vector3>, x: number) {
  let best = 0, d = Infinity;
  for (let i = 0; i <= 200; i++) { const p = c.getPointAt(i / 200); const dd = Math.abs(p.x - x); if (dd < d) { d = dd; best = i / 200; } }
  return best;
}

/* ---------- helpers ---------- */
export const damp = (cur: number, target: number, k: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-k * dt));
export const noise3 = (x: number, y: number, z: number, t: number) =>
  Math.sin(x * 1.9 + t * 1.1 + Math.cos(z * 1.3 - t * 0.7)) * Math.cos(y * 2.3 - t * 0.9 + Math.sin(x * 1.1));
export const stateColor = (s: FilterState) =>
  s === "FILTER FULL" ? "#EF4444" : s === "CLEAN SOON" ? "#F59E0B" : s === "CLEANING" ? "#0EA5E9" : s === "NORMAL" ? "#22C55E" : "#94A3B8";
export const FIBRE_COLORS = ["#2563eb", "#dc2626", "#eab308"]; // polyester, nylon, acrylic

/* ---------- shared live dynamics (mutable, read in useFrame) ---------- */
export interface FX {
  flowK: number; level: number; load: number; collection: number; brush: number; turb: number; pressure: number;
  full: number; offline: boolean; exploded: boolean; timeScale: number; waterColor: THREE.Color; reading: Reading;
}
const FXContext = createContext<FX | null>(null);
export const FXProvider = ({ value, children }: { value: FX; children: ReactNode }) => <FXContext.Provider value={value}>{children}</FXContext.Provider>;
export function useFX() {
  const fx = useContext(FXContext);
  if (!fx) throw new Error("useFX outside FXProvider");
  return fx;
}

/* ---------- procedural canvas textures ---------- */
function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  if (!g) throw new Error("Canvas 2D unavailable");
  return { c, g };
}
function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
export function useCanvasTexture(make: () => THREE.Texture, repeat?: [number, number]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const t = useMemo(make, []);
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  useEffect(() => () => t.dispose(), [t]);
  return t;
}

/** Woven nylon: over/under threads. alpha=true returns the matching alpha map. */
export const makeWeave = (alpha: boolean) => () => {
  const { c, g } = canvas(64, 64);
  g.fillStyle = "#000"; g.fillRect(0, 0, 64, 64);
  const thread = (x: number, y: number, w: number, h: number, horiz: boolean) => {
    if (alpha) { g.fillStyle = "#fff"; g.fillRect(x, y, w, h); return; }
    const grad = horiz ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, "#9fb4b2"); grad.addColorStop(0.5, "#f4fbfa"); grad.addColorStop(1, "#8ea3a1");
    g.fillStyle = grad; g.fillRect(x, y, w, h);
  };
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const over = (i + j) % 2 === 0;
    const drawH = () => thread(i * 32, j * 32 + 6, 32, 20, true);
    const drawV = () => thread(i * 32 + 6, j * 32, 20, 32, false);
    if (over) { drawV(); drawH(); } else { drawH(); drawV(); }
  }
  return tex(c, !alpha);
};

/** Hex perforation alpha map (white = solid, black = hole). */
export const makeHex = () => {
  const { c, g } = canvas(128, 128);
  g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#000";
  const r = 13, w = Math.sqrt(3) * r;
  for (let row = -1; row < 7; row++) for (let col = -1; col < 7; col++) {
    const cx = col * 32 + (row % 2 ? 16 : 0), cy = row * 32 * 0.5 * 2 * 0.866 * 1.155;
    g.beginPath();
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * Math.PI) / 3; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    g.closePath(); g.fill();
    void w;
  }
  return tex(c, false);
};

export const makeBrushed = () => {
  const { c, g } = canvas(256, 256);
  g.fillStyle = "#a7b0b8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const l = 140 + Math.random() * 90;
    g.fillStyle = `rgba(${l},${l + 4},${l + 8},${0.05 + Math.random() * 0.12})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 30 + Math.random() * 160, 1);
  }
  return tex(c);
};

export const makePCB = () => {
  const { c, g } = canvas(512, 320);
  g.fillStyle = "#0d4f33"; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = "#1d7a4e"; g.lineWidth = 4; g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    let x = Math.random() * 512, y = Math.random() * 320;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 3; k++) { if (k % 2) y += (Math.random() - 0.5) * 160; else x += (Math.random() - 0.5) * 220; g.lineTo(x, y); }
    g.stroke();
  }
  g.fillStyle = "#d9b45a";
  for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(Math.random() * 512, Math.random() * 320, 4 + Math.random() * 3, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#e8f5ee"; g.font = "bold 18px monospace";
  g.fillText("HYDROFIBER AI  v1.2", 18, 300); g.fillText("ESP32  MICRO TRAP", 300, 26);
  return tex(c);
};

export const makeKnurl = () => {
  const { c, g } = canvas(64, 64);
  g.fillStyle = "#808080"; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = "#fff"; g.lineWidth = 3;
  for (let i = -64; i < 128; i += 12) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke();
    g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke();
  }
  return tex(c, false);
};

export const makeGrid = () => {
  const { c, g } = canvas(1024, 1024);
  g.fillStyle = "#e7edef"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,140,150,${Math.random() * 0.04})`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
  for (let i = 0; i <= 1024; i += 32) {
    g.fillStyle = i % 128 === 0 ? "rgba(110,140,150,0.35)" : "rgba(140,165,175,0.18)";
    g.fillRect(i, 0, i % 128 === 0 ? 2 : 1, 1024); g.fillRect(0, i, 1024, i % 128 === 0 ? 2 : 1);
  }
  return tex(c);
};

export const makePlate = () => {
  const { c, g } = canvas(512, 128);
  g.fillStyle = "#3b4650"; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "#7d8a95"; g.lineWidth = 4; g.strokeRect(6, 6, 500, 116);
  g.fillStyle = "#dfe7ec"; g.font = "bold 40px sans-serif"; g.textAlign = "center";
  g.fillText("MICRO TRAP · HYDROFIBER AI", 256, 62);
  g.font = "22px monospace"; g.fillStyle = "#9fb0bb"; g.fillText("HARMONIC FOUR · GOVT SKSJTI", 256, 100);
  return tex(c);
};

export const makeGradientBg = () => {
  const { c, g } = canvas(4, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#cdeef5"); grad.addColorStop(0.55, "#e4f6f3"); grad.addColorStop(1, "#f4faf7");
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/* ---------- interaction ---------- */
export function Part({ id, children, onSelect, position }: { id: PartId; children: ReactNode; onSelect: (p: PartId) => void; position?: [number, number, number] }) {
  return (
    <group position={position ?? [0, 0, 0]} onClick={(e) => { e.stopPropagation(); onSelect(id); }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { document.body.style.cursor = ""; }}>
      {children}
    </group>
  );
}

const CENTER = new THREE.Vector3(0, 2.4, 0);
/** Always mounted (hidden with CSS) so drei's Html roots never unmount during render.
 *  Fades on the far side of the model and when the camera is far away. */
export function Label({ position, title, value, color, mode, onClick, active }: { position: [number, number, number]; title: string; value?: string | undefined; color: string; mode: LabelMode; onClick: () => void; active?: boolean }) {
  const { gl, camera } = useThree();
  const portal = useMemo(() => ({ current: gl.domElement.parentElement as HTMLElement }), [gl]);
  const box = useRef<HTMLDivElement>(null);
  const tmp = useMemo(() => ({ p: new THREE.Vector3(...position), a: new THREE.Vector3(), b: new THREE.Vector3() }), [position]);
  useFrame(() => {
    const el = box.current; if (!el) return;
    let o = 0;
    if (mode !== "off") {
      const toPart = tmp.a.copy(tmp.p).sub(CENTER).setY(0).normalize();
      const toCam = tmp.b.copy(camera.position).sub(CENTER).setY(0).normalize();
      const facing = toPart.lengthSq() ? toPart.dot(toCam) : 1; // -1 back side, 1 front
      const dist = camera.position.distanceTo(tmp.p);
      const far = mode === "minimal" ? 16 : 22;
      o = Math.min(1, Math.max(0, (facing + 0.35) / 0.5)) * Math.min(1, Math.max(0, (far + 4 - dist) / 4));
      if (active) o = 1;
    }
    const v = o.toFixed(2);
    if (el.style.opacity !== v) { el.style.opacity = v; el.style.pointerEvents = o > 0.4 ? "auto" : "none"; }
  });
  const short = title.replace(/^Stage \d · /, "").replace(/ (sensor|unit|outlet|display.*)$/i, "");
  return (
    <Html portal={portal} position={position} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
      <div ref={box} style={{ opacity: 0, transition: "opacity .2s", pointerEvents: "none" }}>
        <button onClick={(e) => { e.stopPropagation(); onClick(); }} onPointerDown={(e) => e.stopPropagation()} tabIndex={mode === "off" ? -1 : 0} aria-hidden={mode === "off"}
          className={cn("whitespace-nowrap rounded-md border bg-card/75 px-1.5 py-0.5 text-left backdrop-blur-sm transition hover:bg-card", active && "ring-2 ring-ocean")}
          style={{ borderLeft: `2px solid ${color}` }}>
          <span className="block text-[8px] font-semibold uppercase tracking-wide text-muted-foreground">{mode === "full" ? title : short}</span>
          {value && <span className="block font-mono text-[10px] font-bold leading-tight text-foreground">{value}</span>}
        </button>
      </div>
    </Html>
  );
}

/** Pulsing halo around the selected part. */
export function Highlight({ position }: { position: [number, number, number] | null }) {
  const m = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const mesh = m.current; if (!mesh) return;
    mesh.visible = !!position;
    if (!position) return;
    mesh.position.set(...position);
    const k = 1 + Math.sin(clock.elapsedTime * 3) * 0.12;
    mesh.scale.setScalar(k);
    (mesh.material as THREE.MeshBasicMaterial).opacity = 0.18 + Math.sin(clock.elapsedTime * 3) * 0.08;
  });
  return <mesh ref={m} visible={false} renderOrder={10}><sphereGeometry args={[0.55, 24, 16]} /><meshBasicMaterial color="#0ea5e9" transparent opacity={0.2} depthWrite={false} toneMapped={false} /></mesh>;
}

/** Orient a group so local +Z follows a curve tangent. */
export function frameAt(c: THREE.Curve<THREE.Vector3>, u: number) {
  const p = c.getPointAt(u);
  const t = c.getTangentAt(u);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), t);
  return { p, q, t };
}
