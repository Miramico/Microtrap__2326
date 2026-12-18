import { lazy, Suspense, useEffect, useState } from "react";
import { Box, Info, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { SceneBoundary, SceneSkeleton, WebGLGate } from "@/components/three/SceneBoundary";
import { cn } from "@/lib/utils";
import { CALLOUTS, TILE_VIEWS, type CalloutId, type TileView } from "./tileInfo";

const TileScene = lazy(() => import("./TileScene"));
const CHIPS = ["Capture Microfibres", "AI Predicts Clogging", "Auto Cleaning", "Reuse & Upcycle"];

export function Hero() {
  const [exploded, setExploded] = useState(false);
  const [dimensions, setDimensions] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [quality, setQuality] = useState<"low" | "high">("high");
  const [view, setView] = useState<{ name: TileView; nonce: number }>({ name: "threeQuarter", nonce: 0 });
  const [selected, setSelected] = useState<CalloutId | null>(null);
  useEffect(() => { if (window.matchMedia("(max-width: 1023px)").matches) setQuality("low"); }, []);
  const toggles = [
    { id: "exploded", label: "Exploded view", v: exploded, set: setExploded },
    { id: "dims", label: "Dimensions", v: dimensions, set: setDimensions },
    { id: "rotate", label: "Auto-rotate", v: autoRotate, set: setAutoRotate },
    { id: "hq", label: "High quality", v: quality === "high", set: (b: boolean) => setQuality(b ? "high" : "low") },
  ];
  const info = selected ? CALLOUTS[selected] : null;
  return (
    <section className="pt-8 sm:pt-12">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-deep">Reuse & Upcycle</p>
      <h1 className="mt-2 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">From Waste to Wellness — Microfibre to Desk Tile with Removable Planter</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Cleaner oceans. Greener spaces. A circular solution for a sustainable tomorrow.</p>
      <div className="mt-4 flex flex-wrap gap-2">{CHIPS.map((c) => <span key={c} className="rounded-full border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{c}</span>)}</div>
      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="relative h-[58vh] min-h-[340px] overflow-hidden rounded-2xl border bg-muted shadow-soft lg:h-[560px]" data-testid="tile-canvas">
          <WebGLGate><SceneBoundary><Suspense fallback={<SceneSkeleton />}>
            <TileScene exploded={exploded} dimensions={dimensions} autoRotate={autoRotate} quality={quality} view={view} selected={selected} onSelect={setSelected} />
          </Suspense></SceneBoundary></WebGLGate>
          <div className="pointer-events-none absolute inset-x-2 top-2 flex flex-wrap gap-1">
            {(Object.keys(TILE_VIEWS) as TileView[]).map((k) => <Button key={k} size="sm" variant={view.name === k ? "default" : "secondary"} className="pointer-events-auto h-7 px-2.5 text-xs" onClick={() => setView({ name: k, nonce: Date.now() })}>{TILE_VIEWS[k].label}</Button>)}
          </div>
        </div>
        <aside className="space-y-4">
          <div className="rounded-2xl border bg-card p-4">
            <h2 className="text-sm font-semibold">View options</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-1">
              {toggles.map((t) => <div key={t.id} className="flex items-center gap-2"><Switch id={`tile-${t.id}`} checked={t.v} onCheckedChange={t.set} /><Label htmlFor={`tile-${t.id}`} className="text-sm">{t.label}</Label></div>)}
            </div>
          </div>
          <div className="rounded-2xl border bg-card p-4" aria-live="polite">
            {info ? <><h2 className="flex items-center gap-2 text-sm font-semibold"><Info className="h-4 w-4 text-deep" />{info.title}</h2><p className="mt-2 text-sm text-muted-foreground">{info.text}</p></>
              : <p className="flex gap-2 text-sm text-muted-foreground"><Box className="h-4 w-4 shrink-0 text-deep" />Drag to rotate, pinch to zoom. Turn on Exploded view, then tap a label to read about each part.</p>}
            <div className="mt-3 flex flex-wrap gap-1.5">{(Object.keys(CALLOUTS) as CalloutId[]).map((k) => <button key={k} onClick={() => setSelected(k)} className={cn("rounded-full border px-2 py-0.5 text-[11px]", selected === k ? "bg-deep text-primary-foreground" : "hover:bg-muted")}>{CALLOUTS[k].title.replace(/ \(.*\)$/, "")}</button>)}</div>
          </div>
          <p className="flex gap-2 text-xs text-muted-foreground"><Leaf className="h-4 w-4 shrink-0 text-leaf" />Concept model. Sizes are approximate.</p>
        </aside>
      </div>
    </section>
  );
}
