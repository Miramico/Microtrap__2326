import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, Route as TourIcon, Square, X } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip } from "recharts";
import { Button } from "@/components/ui/button";
import { Buzzer, Leds, Oled, StateChip } from "@/components/common";
import { DemoControls, type ViewerSettings } from "@/components/three/DemoControls";
import { SceneBoundary, SceneSkeleton, WebGLGate } from "@/components/three/SceneBoundary";
import { PARTS, TOUR, VIEWS, focusOn, type PartId, type ViewName } from "@/components/three/deviceInfo";
import { useSim } from "@/store/simulation";

const DeviceScene = lazy(() => import("@/components/three/DeviceScene"));
type CameraGoal = { pos: [number, number, number]; target: [number, number, number]; nonce: number };

export const Route = createFileRoute("/demo")({
  ssr: false,
  head: () => ({ meta: [
    { title: "3D Live Demo · HydroFiber AI × Micro Trap" },
    { name: "description", content: "Explore the interactive microfibre filter, simulate a wash and brush cleaning, and follow a guided tour of its sensors and reusable mesh." },
    { property: "og:title", content: "3D Live Demo · HydroFiber AI × Micro Trap" },
    { property: "og:description", content: "An interactive view of microfibre capture, brush cleaning and sensor monitoring." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Demo,
});

function Demo() {
  const s = useSim();
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<ViewerSettings>({ autoRotate: false, exploded: false, xray: false, cutaway: false, labels: "full", quality: "medium" });
  const [selected, setSelected] = useState<PartId | null>(null);
  const [camGoal, setCamGoal] = useState<CameraGoal | null>(null);
  const [tour, setTour] = useState<number | null>(null);
  const [clogging, setClogging] = useState(8);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const sync = () => setMobile(query.matches);
    sync(); setSettings((prev) => ({ ...prev, quality: query.matches ? "low" : "medium", labels: query.matches ? "minimal" : "full" })); query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const update = (patch: Partial<ViewerSettings>) => setSettings((prev) => ({ ...prev, ...patch }));
  const moveCamera = (view: { pos: [number, number, number]; target: [number, number, number] }) => setCamGoal((prev) => ({ ...view, nonce: (prev?.nonce ?? 0) + 1 }));
  const onView = (view: ViewName) => { setTour(null); update({ autoRotate: false }); moveCamera(VIEWS[view]); };
  const visit = (index: number) => {
    const step = TOUR[index];
    if (!step) return;
    setTour(index); setSelected(step.id); update({ autoRotate: false, exploded: false }); moveCamera(step);
  };
  const [details, setDetails] = useState(false);
  const select = (id: PartId) => { setSelected(id); setDetails(false); update({ autoRotate: false }); if (tour === null) moveCamera(focusOn(id)); };
  const close = () => setSelected(null);
  useEffect(() => { const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSelected(null); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, []);
  const step = tour === null ? null : TOUR[tour];
  const part = selected ? PARTS[selected] : null;
  return <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-deep">HydroFiber AI × Micro Trap</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">3D Live Demo</h1><p className="mt-2 text-sm text-muted-foreground">Drag to rotate 360°, pinch/scroll to zoom</p></div><Button variant="outline" onClick={() => visit(0)}><TourIcon />Start guided tour</Button></div>
    <div className="grid overflow-hidden border lg:grid-cols-[minmax(0,68fr)_minmax(320px,32fr)]">
      <div className="relative h-[max(360px,58vh)] min-w-0 bg-muted lg:h-[max(560px,calc(100vh-220px))]" aria-label="Interactive 3D microfibre filter">
        <SceneBoundary><WebGLGate><Suspense fallback={<SceneSkeleton />}><DeviceScene {...settings} timeScale={s.speed} camGoal={camGoal} selected={selected} onSelect={select} onDeselect={close} /></Suspense></WebGLGate></SceneBoundary>
        <div className="pointer-events-none absolute left-3 top-3 z-30"><StateChip state={s.reading.state} size="sm" /></div>
        {step && tour !== null && <div className="absolute inset-x-2 bottom-2 z-30 rounded-lg border bg-card/90 px-3 py-2 backdrop-blur-sm" aria-live="polite"><div className="flex items-center gap-2"><Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label="Previous stop" disabled={tour === 0} onClick={() => visit(tour - 1)}><ArrowLeft /></Button><p className="min-w-0 flex-1 text-xs leading-snug"><span className="font-semibold text-deep">{tour + 1}/{TOUR.length} · </span>{step.caption}</p><Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label="Next stop" disabled={tour === TOUR.length - 1} onClick={() => visit(tour + 1)}><ArrowRight /></Button><Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label="Stop tour" onClick={() => { setTour(null); setSelected(null); moveCamera(VIEWS.front); }}><Square /></Button></div></div>}
      </div>
      <aside className="min-w-0 border-t bg-card lg:max-h-[max(560px,calc(100vh-220px))] lg:overflow-y-auto lg:border-l lg:border-t-0">
        {part && <section className="border-b p-4 lg:p-5" aria-label="Selected part information"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h2 className="text-base font-semibold">{part.name}</h2><p className={details || !mobile ? "mt-1 text-sm text-muted-foreground" : "mt-1 truncate text-sm text-muted-foreground"}>{part.what}</p></div><Button size="icon" variant="ghost" className="shrink-0" aria-label="Close part information" onClick={close}><X /></Button></div>{mobile && <Button variant="link" size="sm" className="h-auto px-0" onClick={() => setDetails((d) => !d)}>{details ? "Less" : "Details"}<ChevronDown className={details ? "rotate-180" : ""} /></Button>}{(details || !mobile) && <dl className="mt-3 space-y-3 text-sm"><div><dt className="text-xs font-semibold uppercase text-deep">What it measures</dt><dd className="mt-1">{part.measures}</dd></div><div><dt className="text-xs font-semibold uppercase text-deep">Interface</dt><dd className="mt-1">{part.iface}</dd></div></dl>}</section>}
        <DemoControls settings={settings} update={update} onView={onView} clogging={clogging} onClogging={(v) => { setClogging(v); s.setClogging(v); }} mobile={mobile} open={open} setOpen={setOpen} />
      </aside>
    </div>
    <section className="mt-4 border-y py-4" aria-label="Live sensor strip"><div className="flex flex-wrap items-center justify-between gap-4"><div className="flex flex-wrap items-center gap-3"><StateChip state={s.reading.state} /><span className="font-mono text-xs text-muted-foreground">Load {s.reading.filterLoad.toFixed(0)}% · Collection {s.reading.collectionLevel.toFixed(0)}%</span></div><div className="flex flex-wrap items-center gap-4"><Oled /><Leds state={s.reading.state} /><Buzzer active={s.reading.state === "FILTER FULL"} /></div></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">{([{ key: "flow", label: "Flow", unit: "L/min", color: "var(--ocean)" }, { key: "turbidity", label: "Turbidity", unit: "NTU", color: "var(--teal)" }, { key: "pressure", label: "Pressure", unit: "kPa", color: "var(--warn)" }] as const).map((sensor) => <div key={sensor.key} className="min-w-0"><div className="flex justify-between text-xs"><span className="font-semibold">{sensor.label}</span><span className="font-mono">{s.reading[sensor.key].toFixed(1)} {sensor.unit}</span></div><div className="h-16"><ResponsiveContainer width="100%" height="100%"><LineChart data={s.history}><Tooltip /><Line dataKey={sensor.key} stroke={sensor.color} strokeWidth={2} dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer></div></div>)}</div>
    </section>
  </div>;
}