import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, Line, OrbitControls, RoundedBox } from "@react-three/drei";
import type { OrbitControls as Impl } from "three-stdlib";
import * as THREE from "three";
import { damp } from "@/components/three/shared";
import { cn } from "@/lib/utils";
import { CALLOUTS, TILE_VIEWS, drawSpeckle, type CalloutId, type TileView } from "./tileInfo";

export interface TileSceneProps {
  exploded: boolean; dimensions: boolean; autoRotate: boolean; quality: "low" | "high";
  view: { name: TileView; nonce: number }; selected: CalloutId | null; onSelect: (id: CalloutId) => void;
}

function useTex(make: () => HTMLCanvasElement, repeat = 1) {
  const t = useMemo(() => { const tx = new THREE.CanvasTexture(make()); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(repeat, repeat); tx.anisotropy = 4; return tx; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => t.dispose(), [t]);
  return t;
}
const makeWood = () => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d");
  if (!g) return c;
  g.fillStyle = "#b98a5e"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) { const v = Math.sin(y * 0.05 + Math.sin(y * 0.013) * 4) * 0.5 + 0.5; g.fillStyle = `rgba(110,70,40,${0.06 + v * 0.14})`; g.fillRect(0, y, 512, 2); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(90,55,30,.12)"; g.fillRect(0, (i * 53) % 512, 512, 1); }
  return c;
};

function Label({ id, position, selected, onSelect }: { id: CalloutId; position: [number, number, number]; selected: boolean; onSelect: (id: CalloutId) => void }) {
  return (
    <Html position={position} center zIndexRange={[20, 0]}>
      <button onClick={(e) => { e.stopPropagation(); onSelect(id); }}
        className={cn("whitespace-nowrap rounded-full border bg-card/85 px-2 py-0.5 text-[10px] font-semibold text-foreground shadow-sm backdrop-blur-sm transition hover:bg-card", selected && "ring-2 ring-ocean")}>
        {CALLOUTS[id].title.replace(/ \(.*\)$/, "")}
      </button>
    </Html>
  );
}

function Dim({ a, b, text, at }: { a: [number, number, number]; b: [number, number, number]; text: string; at: [number, number, number] }) {
  return <group><Line points={[a, b]} color="#0f766e" lineWidth={1.5} /><Html position={at} center><span className="rounded bg-deep px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary-foreground">{text}</span></Html></group>;
}

function Succulent() {
  const leaves = useMemo(() => {
    const out: { pos: [number, number, number]; rot: [number, number, number]; s: number }[] = [];
    const rings = [{ n: 9, tilt: 1.15, s: 1 }, { n: 7, tilt: 0.75, s: 0.78 }, { n: 5, tilt: 0.35, s: 0.55 }];
    rings.forEach((r, ri) => { for (let i = 0; i < r.n; i++) { const a = (i / r.n) * Math.PI * 2 + ri * 0.4; out.push({ pos: [0, 0.02 + ri * 0.03, 0], rot: [0, -a, r.tilt], s: r.s }); } });
    return out;
  }, []);
  return <group>{leaves.map((l, i) => (
    <group key={i} position={l.pos} rotation={new THREE.Euler(...l.rot, "YXZ")}>
      <mesh position={[0, 0.12 * l.s, 0]} scale={[0.05 * l.s, 0.13 * l.s, 0.025 * l.s]} castShadow><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color={i % 3 ? "#5e9b6a" : "#7fb48a"} roughness={0.55} /></mesh>
    </group>))}
  </group>;
}

function Model({ exploded, dimensions, selected, onSelect, quality }: TileSceneProps) {
  const speckle = useTex(() => drawSpeckle(document.createElement("canvas")), 1.4);
  const planter = useRef<THREE.Group>(null), plant = useRef<THREE.Group>(null), lining = useRef<THREE.Group>(null);
  const sh = quality === "high";
  useFrame((_, d) => {
    const dt = Math.min(d, 0.05);
    if (planter.current) planter.current.position.y = damp(planter.current.position.y, exploded ? 0.95 : 0, 5, dt);
    if (lining.current) { lining.current.position.y = damp(lining.current.position.y, exploded ? 0.55 : 0, 5, dt); lining.current.visible = lining.current.position.y > 0.05; }
    if (plant.current) plant.current.position.y = damp(plant.current.position.y, exploded ? 0.75 : 0, 5, dt);
  });
  const P: [number, number, number] = [0.68, 0, -0.1];
  return (
    <group>
      {/* tile */}
      <RoundedBox args={[2.5, 0.25, 1.5]} radius={0.05} smoothness={4} position={[0, 0.125, 0]} castShadow={sh} receiveShadow onClick={(e) => { e.stopPropagation(); onSelect("tile"); }}>
        <meshStandardMaterial map={speckle} bumpMap={speckle} bumpScale={0.6} roughness={0.85} />
      </RoundedBox>
      {/* phone channel */}
      <mesh position={[-1.0, 0.252, 0]}><boxGeometry args={[0.13, 0.006, 1.2]} /><meshStandardMaterial color="#2c2a28" roughness={0.9} /></mesh>
      <group position={[-1.0, 0.25, 0]} rotation={[0, 0, -0.22]} onClick={(e) => { e.stopPropagation(); onSelect("phone"); }}>
        <RoundedBox args={[0.07, 1.35, 0.68]} radius={0.03} smoothness={3} position={[0, 0.66, 0]} castShadow={sh}><meshStandardMaterial color="#1d2126" metalness={0.4} roughness={0.35} /></RoundedBox>
        <mesh position={[0.037, 0.66, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.6, 1.25]} /><meshStandardMaterial color="#0b1a2a" emissive="#12395a" emissiveIntensity={0.5} roughness={0.15} /></mesh>
      </group>
      {/* pen slot + pen */}
      <mesh position={[-0.2, 0.252, 0.58]}><boxGeometry args={[1.3, 0.006, 0.1]} /><meshStandardMaterial color="#2c2a28" roughness={0.9} /></mesh>
      <group position={[-0.2, 0.27, 0.58]} rotation={[0, 0, Math.PI / 2]} onClick={(e) => { e.stopPropagation(); onSelect("pen"); }}>
        <mesh castShadow={sh}><cylinderGeometry args={[0.03, 0.03, 1.1, 16]} /><meshStandardMaterial color="#141414" roughness={0.3} metalness={0.2} /></mesh>
        <mesh position={[0, -0.6, 0]}><coneGeometry args={[0.03, 0.1, 16]} /><meshStandardMaterial color="#9aa3a8" metalness={0.8} roughness={0.25} /></mesh>
        <mesh position={[0, 0.45, 0.035]}><boxGeometry args={[0.01, 0.25, 0.015]} /><meshStandardMaterial color="#9aa3a8" metalness={0.8} roughness={0.25} /></mesh>
      </group>
      {/* planter socket rim */}
      <mesh position={[P[0], 0.252, P[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.4, 0.44, 4, 1]} /><meshStandardMaterial color="#3a3632" side={THREE.DoubleSide} /></mesh>
      <group position={P}>
        <group ref={planter} onClick={(e) => { e.stopPropagation(); onSelect("planter"); }}>
          <RoundedBox args={[0.74, 0.58, 0.74]} radius={0.06} smoothness={4} position={[0, 0.34, 0]} castShadow={sh}><meshPhysicalMaterial color="#f3f1ec" roughness={0.6} clearcoat={0.4} clearcoatRoughness={0.3} /></RoundedBox>
          <RoundedBox args={[0.78, 0.04, 0.78]} radius={0.02} smoothness={2} position={[0, 0.63, 0]}><meshPhysicalMaterial color="#fbfaf7" roughness={0.25} clearcoat={1} /></RoundedBox>
          <mesh position={[0, 0.64, 0]}><boxGeometry args={[0.64, 0.02, 0.64]} /><meshStandardMaterial color="#3b2a1f" roughness={1} /></mesh>
          {[[0.2, 0.15], [-0.22, 0.1], [0.12, -0.22], [-0.15, -0.18], [0.25, -0.05]].map(([x, z], i) => <mesh key={i} position={[x ?? 0, 0.655, z ?? 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color={i % 2 ? "#8b8580" : "#c9c2b6"} roughness={0.8} /></mesh>)}
          <Label id="planter" position={[0.5, 0.35, 0.3]} selected={selected === "planter"} onSelect={onSelect} />
          <group ref={lining}>
            <mesh position={[0, 0.36, 0]}><boxGeometry args={[0.66, 0.5, 0.66]} /><meshStandardMaterial color="#14b8a6" transparent opacity={0.35} depthWrite={false} /></mesh>
            {exploded && <Label id="lining" position={[-0.55, 0.36, 0.3]} selected={selected === "lining"} onSelect={onSelect} />}
          </group>
          <group ref={plant} position={[0, 0.65, 0]} onClick={(e) => { e.stopPropagation(); onSelect("plant"); }}>
            <Succulent />
            <Label id="plant" position={[0, 0.42, 0]} selected={selected === "plant"} onSelect={onSelect} />
          </group>
        </group>
      </group>
      {exploded && <>
        <Label id="phone" position={[-1.25, 1.55, 0]} selected={selected === "phone"} onSelect={onSelect} />
        <Label id="pen" position={[-0.2, 0.4, 0.85]} selected={selected === "pen"} onSelect={onSelect} />
        <Label id="tile" position={[0.2, 0.05, 0.85]} selected={selected === "tile"} onSelect={onSelect} />
      </>}
      {dimensions && <>
        <Dim a={[-1.25, 0.01, 0.95]} b={[1.25, 0.01, 0.95]} at={[0, 0.01, 1.1]} text="25 cm" />
        <Dim a={[1.45, 0.01, -0.75]} b={[1.45, 0.01, 0.75]} at={[1.6, 0.01, 0]} text="15 cm" />
        <Dim a={[1.4, 0, 0.85]} b={[1.4, 0.25, 0.85]} at={[1.62, 0.13, 0.85]} text="2.5 cm" />
      </>}
    </group>
  );
}

function Rig({ view, autoRotate }: Pick<TileSceneProps, "view" | "autoRotate">) {
  const c = useRef<Impl>(null); const { camera } = useThree(); const goal = useRef<THREE.Vector3 | null>(null);
  useEffect(() => { goal.current = new THREE.Vector3(...TILE_VIEWS[view.name].pos); }, [view]);
  useFrame((_, d) => { const g = goal.current; if (!g || !c.current) return; camera.position.lerp(g, 1 - Math.exp(-4 * Math.min(d, 0.05))); c.current.update(); if (camera.position.distanceTo(g) < 0.02) goal.current = null; });
  return <OrbitControls ref={c} makeDefault enableDamping autoRotate={autoRotate} autoRotateSpeed={1.4} target={[0, 0.4, 0]} minDistance={1.8} maxDistance={10} onStart={() => { goal.current = null; }} />;
}

function Ready() {
  const { gl } = useThree(); const n = useRef(0);
  useFrame(() => { if (++n.current === 3) gl.domElement.parentElement?.parentElement?.setAttribute("data-scene-ready", "true"); });
  return null;
}

export default function TileScene(p: TileSceneProps) {
  const wood = useTex(makeWood, 3);
  const hi = p.quality === "high";
  return (
    <Canvas shadows={hi} dpr={hi ? [1, 1.5] : [1, 1.25]} camera={{ position: TILE_VIEWS.threeQuarter.pos, fov: 38 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }} onPointerMissed={() => undefined}>
      <color attach="background" args={["#e8f4f1"]} />
      <hemisphereLight args={["#fff8ee", "#b5a28c", 0.9]} />
      <directionalLight position={[3, 6, 4]} intensity={2} castShadow={hi} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <directionalLight position={[-4, 3, -2]} intensity={0.7} color="#cdeef0" />
      <Environment resolution={64} frames={1}>
        <Lightformer position={[0, 5, 2]} rotation-x={-Math.PI / 2} scale={[8, 4, 1]} intensity={2} />
        <Lightformer position={[-5, 2, 0]} rotation-y={Math.PI / 2} scale={[4, 4, 1]} intensity={1.2} color="#dff" />
      </Environment>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]} receiveShadow><planeGeometry args={[12, 8]} /><meshStandardMaterial map={wood} roughness={0.7} /></mesh>
      <ContactShadows position={[0, 0.002, 0]} opacity={0.45} scale={7} blur={2.4} far={2} resolution={hi ? 1024 : 512} frames={1} />
      <Model {...p} />
      <Rig view={p.view} autoRotate={p.autoRotate} />
      <Ready />
    </Canvas>
  );
}
