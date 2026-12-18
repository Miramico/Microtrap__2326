import { Brush, Bug, Gauge, Play, RotateCcw, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useSim, type Overrides } from "@/store/simulation";
import { cn } from "@/lib/utils";

export function SimButtons({ compact }: { compact?: boolean }) {
  const s = useSim();
  return (
    <div className={cn("grid gap-2", compact ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3")}>
      <Button onClick={s.startWash} disabled={s.washing}><Play className="h-4 w-4" />Start wash</Button>
      <Button variant="outline" onClick={s.stopWash} disabled={!s.washing}><Square className="h-4 w-4" />Stop</Button>
      <Button variant="secondary" onClick={s.runCleaning} disabled={s.reading.brushActive}><Brush className="h-4 w-4" />Brush clean</Button>
      <Button variant="secondary" onClick={s.emptyChamber}><Trash2 className="h-4 w-4" />Empty chamber</Button>
      {!compact && <Button variant={s.fault ? "destructive" : "outline"} onClick={s.injectFault}><Bug className="h-4 w-4" />{s.fault ? "Clear fault" : "Inject fault"}</Button>}
      {!compact && <Button variant="ghost" onClick={s.reset}><RotateCcw className="h-4 w-4" />Reset</Button>}
    </div>
  );
}

export function SpeedSelect() {
  const { speed, setSpeed } = useSim();
  return (
    <div className="flex items-center gap-2">
      <Gauge className="h-4 w-4 text-muted-foreground" />
      <span className="text-sm">Speed</span>
      <div className="flex rounded-full bg-muted p-0.5" role="radiogroup" aria-label="Simulation speed">
        {[1, 2, 5].map((n) => (
          <button key={n} role="radio" aria-checked={speed === n} onClick={() => setSpeed(n)}
            className={cn("rounded-full px-3 py-1 text-xs font-semibold", speed === n ? "bg-card shadow-soft" : "text-muted-foreground")}>{n}x</button>
        ))}
      </div>
    </div>
  );
}

const ov: { k: keyof Overrides; label: string; min: number; max: number; step: number; unit: string; def: number }[] = [
  { k: "flow", label: "Flow", min: 0, max: 12, step: 0.1, unit: "L/min", def: 10 },
  { k: "turbidity", label: "Turbidity", min: 0, max: 400, step: 5, unit: "NTU", def: 60 },
  { k: "pressure", label: "Pressure", min: 0, max: 40, step: 0.5, unit: "kPa", def: 8 },
];

export function ControlPanel() {
  const s = useSim();
  return (
    <div className="space-y-5">
      <SimButtons />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SpeedSelect />
        <div className="flex items-center gap-2">
          <Switch id="auto" checked={s.autoClean} onCheckedChange={s.setAutoClean} />
          <Label htmlFor="auto">Auto brush cleaning</Label>
        </div>
      </div>
      <div className="space-y-4 rounded-xl bg-muted/60 p-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Manual sensor override (demo)</p>
        {ov.map((o) => {
          const val = s.overrides[o.k];
          return (
            <div key={o.k} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Switch aria-label={`Override ${o.label}`} checked={val !== null} onCheckedChange={(c) => s.setOverride(o.k, c ? o.def : null)} />
                  <span>{o.label}</span>
                </div>
                <span className="font-mono text-xs">{val !== null ? `${val} ${o.unit}` : "auto"}</span>
              </div>
              <Slider disabled={val === null} min={o.min} max={o.max} step={o.step} value={[val ?? o.def]} onValueChange={([v]) => { if (v !== undefined) s.setOverride(o.k, v); }} aria-label={`${o.label} override`} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
