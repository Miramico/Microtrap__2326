import { Brush, Camera, ChevronDown, Play, RotateCcw, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useSim } from "@/store/simulation";
import { VIEWS, type ViewName } from "./deviceInfo";

export interface ViewerSettings { autoRotate: boolean; exploded: boolean; xray: boolean; cutaway: boolean; labels: "off" | "minimal" | "full"; quality: "low" | "medium" | "high" }

export function DemoControls({ settings, update, onView, clogging, onClogging, mobile, open, setOpen }: {
  settings: ViewerSettings; update: (settings: Partial<ViewerSettings>) => void;
  onView: (view: ViewName) => void; clogging: number; onClogging: (value: number) => void;
  mobile: boolean; open: boolean; setOpen: (open: boolean) => void;
}) {
  const s = useSim();
  const disabled = s.settings.mode === "live";
  return <Collapsible open={!mobile || open} onOpenChange={setOpen} className="border-t bg-card lg:border-t-0">
    {mobile ? <CollapsibleTrigger asChild><button className="flex w-full flex-col items-center gap-1 py-2" aria-label={open ? "Collapse controls" : "Expand controls"}><span className="h-1 w-10 rounded-full bg-muted-foreground/40" /><span className="flex items-center gap-1 text-sm font-semibold">Controls<ChevronDown className={open ? "h-4 w-4 rotate-180" : "h-4 w-4"} /></span></button></CollapsibleTrigger> : <div className="px-5 py-4"><h2 className="font-semibold">Device controls</h2></div>}
    <CollapsibleContent className="space-y-5 px-5 pb-5">
      <div className="grid grid-cols-2 gap-2">
        <Button disabled={disabled} onClick={s.washing ? s.stopWash : s.startWash}>{s.washing ? <Square /> : <Play />}{s.washing ? "Stop wash" : "Start wash"}</Button>
        <Button variant="secondary" disabled={disabled || s.reading.brushActive} onClick={s.runCleaning}><Brush />Brush cleaning</Button>
        <Button variant="outline" disabled={disabled} onClick={s.emptyChamber}><Trash2 />Empty chamber</Button>
        <Button variant="outline" onClick={() => onView("front")}><RotateCcw />Reset camera</Button>
      </div>
      <div className="flex items-center justify-between text-sm"><label htmlFor="demo-auto-clean">Auto brush cleaning</label><Switch id="demo-auto-clean" disabled={disabled} checked={s.autoClean} onCheckedChange={s.setAutoClean} /></div>
      <div className="space-y-3 border-t pt-4">
        <div className="flex justify-between text-sm"><label id="clog-label">Clogging level</label><span className="font-mono text-xs">{clogging}%</span></div>
        <Slider aria-labelledby="clog-label" disabled={disabled} value={[clogging]} min={0} max={100} step={1} onValueChange={([v]) => { if (v !== undefined) onClogging(v); }} />
        <div className="flex justify-between text-[10px] text-muted-foreground"><span>Normal &lt;40%</span><span>Clean soon 40–75%</span><span>Full &gt;75%</span></div>
      </div>
      <div className="space-y-3"><div className="flex justify-between text-sm"><label id="time-label">Time scale</label><span className="font-mono text-xs">{s.speed.toFixed(2)}×</span></div><Slider aria-labelledby="time-label" disabled={disabled} value={[s.speed]} min={0.25} max={2} step={0.25} onValueChange={([v]) => { if (v !== undefined) s.setSpeed(v); }} /></div>
      <div className="space-y-2 border-t pt-4"><p className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground"><Camera className="h-4 w-4" />View presets</p><div className="grid grid-cols-4 gap-1">{Object.keys(VIEWS).map((view) => <Button key={view} variant="outline" size="sm" onClick={() => onView(view as ViewName)} className="px-1 capitalize">{view}</Button>)}</div></div>
      <div className="space-y-3">{([['autoRotate', 'Auto-rotate'], ['exploded', 'Exploded view'], ['xray', 'X-ray'], ['cutaway', 'Cutaway']] as const).map(([key, label]) => <div key={key} className="flex items-center justify-between text-sm"><label htmlFor={`demo-${key}`}>{label}</label><Switch id={`demo-${key}`} checked={settings[key]} onCheckedChange={(value) => update({ [key]: value })} /></div>)}</div>
      <div className="flex items-center justify-between"><span className="text-sm">Labels</span><ToggleGroup type="single" value={settings.labels} aria-label="Labels" onValueChange={(value) => { if (value === "off" || value === "minimal" || value === "full") update({ labels: value }); }}><ToggleGroupItem value="off" size="sm">Off</ToggleGroupItem><ToggleGroupItem value="minimal" size="sm">Minimal</ToggleGroupItem><ToggleGroupItem value="full" size="sm">Full</ToggleGroupItem></ToggleGroup></div>
      <div className="flex items-center justify-between border-t pt-4"><span className="text-sm">Quality</span><ToggleGroup type="single" value={settings.quality} aria-label="Render quality" onValueChange={(value) => { if (value === "low" || value === "medium" || value === "high") update({ quality: value }); }}><ToggleGroupItem value="low" size="sm">Low</ToggleGroupItem><ToggleGroupItem value="medium" size="sm">Medium</ToggleGroupItem><ToggleGroupItem value="high" size="sm">High</ToggleGroupItem></ToggleGroup></div>
    </CollapsibleContent>
  </Collapsible>;
}