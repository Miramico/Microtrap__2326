import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Section } from "./shared";

/* ---------- 4. Mechanical path ---------- */
const STAGES = [
  { id: "inlet", y: 40, name: "Stage 1 · Inlet", purpose: "Wastewater enters the transparent outer housing.", material: "Clear acrylic/PVC housing, hose fittings", wrong: "Leaks at clamps; air pockets.", tip: "Check clamps monthly; keep hose free of kinks." },
  { id: "mesh", y: 110, name: "Stage 2 · Fine nylon mesh", purpose: "Cylinder of ~50–100 micron mesh traps microfibres.", material: "Nylon mesh, reusable", wrong: "Clogs over time, cutting flow.", tip: "Let the brush clean it; rinse into the chamber, never the drain." },
  { id: "support", y: 170, name: "Stage 3 · Support layer", purpose: "Keeps flow and structure under back-pressure.", material: "Rigid perforated frame (PVC/3D print)", wrong: "Deformation if pressure gets too high.", tip: "Inspect for cracks when the cartridge is out." },
  { id: "chamber", y: 225, name: "Stage 4 · Collection chamber", purpose: "Removable base where brushed fibres settle — tool-free emptying.", material: "Twist-off container", wrong: "Overfilling; wet fibre clumping.", tip: "Empty when the level reads high; dry fibres before handling." },
  { id: "outlet", y: 280, name: "Outlet to drain", purpose: "Filtered water leaves to the drain.", material: "Hose fittings + clamps", wrong: "Back-flow if drain is blocked.", tip: "Keep outlet lower than inlet for gravity flow." },
] as const;
const SENSORS = [{ n: "Flow", x: 60, y: 40 }, { n: "Pressure", x: 200, y: 120 }, { n: "Turbidity", x: 200, y: 280 }];

export function Mechanical() {
  const [sel, setSel] = useState<string>("mesh");
  const [layers, setLayers] = useState({ water: true, sensors: true, cleaning: true });
  const reduce = useReducedMotion();
  const s = STAGES.find((x) => x.id === sel)!;
  return (
    <Section id="mechanical" eyebrow="04 · Detailed Mechanical Path" title="Inside the filter, stage by stage">
      <div className="mb-4 flex flex-wrap gap-4">
        {([["water", "Water path"], ["sensors", "Sensors"], ["cleaning", "Cleaning"]] as const).map(([k, l]) => (
          <div key={k} className="flex items-center gap-2"><Switch id={`l-${k}`} checked={layers[k]} onCheckedChange={(v) => setLayers({ ...layers, [k]: v })} /><Label htmlFor={`l-${k}`}>{l}</Label></div>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-[minmax(0,320px)_1fr]">
        <svg viewBox="0 0 260 320" className="mx-auto w-full max-w-xs" role="img" aria-label="Filter cross-section">
          <rect x="70" y="20" width="120" height="270" rx="16" fill="var(--secondary)" stroke="var(--ocean)" strokeWidth="2" opacity="0.8" />
          <rect x="95" y="75" width="70" height="120" rx="8" fill="none" stroke="var(--deep)" strokeWidth="3" strokeDasharray="3 3" />
          <rect x="88" y="160" width="84" height="30" fill="none" stroke="var(--muted-foreground)" strokeWidth="2" />
          <rect x="80" y="205" width="100" height="50" rx="8" fill="var(--muted)" stroke="var(--border)" strokeWidth="2" />
          <line x1="10" y1="40" x2="70" y2="40" stroke="var(--ocean)" strokeWidth="8" strokeLinecap="round" />
          <line x1="190" y1="280" x2="250" y2="280" stroke="var(--ocean)" strokeWidth="8" strokeLinecap="round" />
          {layers.water && (
            <motion.path d="M10 40 H130 V260 H250" fill="none" stroke="var(--teal)" strokeWidth="3" strokeDasharray="8 8"
              animate={reduce ? {} : { strokeDashoffset: [0, -32] }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
          )}
          {layers.cleaning && (
            <g>
              <rect x="120" y="5" width="20" height="14" rx="3" fill="var(--deep)" />
              <motion.rect x="100" y="80" width="60" height="5" rx="2" fill="var(--warn)" animate={reduce ? {} : { y: [80, 185, 80] }} transition={{ duration: 4, repeat: Infinity }} />
              <text x="146" y="15" fontSize="9" fill="var(--foreground)">Brush motor</text>
            </g>
          )}
          {layers.sensors && SENSORS.map((x) => (
            <g key={x.n}><circle cx={x.x} cy={x.y} r="8" fill="var(--leaf)" stroke="var(--card)" strokeWidth="2" /><text x={x.x - 18} y={x.y - 12} fontSize="9" fill="var(--foreground)">{x.n}</text></g>
          ))}
          {STAGES.map((st, i) => (
            <g key={st.id} role="button" tabIndex={0} aria-label={st.name} className="cursor-pointer" onClick={() => setSel(st.id)} onKeyDown={(e) => e.key === "Enter" && setSel(st.id)}>
              <circle cx="30" cy={st.y + (i === 0 ? 20 : 0)} r="11" fill={sel === st.id ? "var(--primary)" : "var(--card)"} stroke="var(--primary)" strokeWidth="2" />
              <text x="30" y={st.y + (i === 0 ? 24 : 4)} fontSize="11" textAnchor="middle" fill={sel === st.id ? "var(--primary-foreground)" : "var(--primary)"}>{i < 4 ? i + 1 : "→"}</text>
            </g>
          ))}
        </svg>
        <Card><CardContent className="space-y-3 p-5">
          <h3 className="text-lg font-semibold">{s.name}</h3>
          {([["Purpose", s.purpose], ["Material", s.material], ["What can go wrong", s.wrong], ["Maintenance tip", s.tip]] as const).map(([k, v]) => (
            <div key={k}><p className="text-xs font-semibold uppercase tracking-widest text-deep">{k}</p><p className="text-sm">{v}</p></div>
          ))}
          <div className="flex flex-wrap gap-2 pt-2">{STAGES.map((st) => <Button key={st.id} size="sm" variant={sel === st.id ? "default" : "outline"} onClick={() => setSel(st.id)}>{st.name.split(" · ")[0]}</Button>)}</div>
        </CardContent></Card>
      </div>
    </Section>
  );
}

/* ---------- 5. Electronics ---------- */
const BLOCKS = [
  { id: "wm", x: 10, y: 20, l: "Washing machine", d: "Source of wastewater. Not modified." },
  { id: "fc", x: 140, y: 20, l: "Filter chamber", d: "Mesh, support layer, collection chamber." },
  { id: "dr", x: 270, y: 20, l: "Drain", d: "Filtered water exits here." },
  { id: "fl", x: 10, y: 110, l: "Flow (L/min)", d: "Hall-effect pulses → GPIO interrupt." },
  { id: "tu", x: 10, y: 160, l: "Turbidity (NTU)", d: "Analog voltage → ADC." },
  { id: "pr", x: 10, y: 210, l: "Pressure (kPa)", d: "Analog voltage → ADC." },
  { id: "esp", x: 140, y: 150, l: "ESP32", d: "Samples, smooths, computes load, classifies state." },
  { id: "ol", x: 270, y: 100, l: "OLED", d: "I2C display of readings and state." },
  { id: "led", x: 270, y: 140, l: "LEDs G/Y/R", d: "GPIO status indicators." },
  { id: "bz", x: 270, y: 180, l: "Buzzer", d: "GPIO alarm on FILTER FULL." },
  { id: "log", x: 270, y: 220, l: "microSD / Wi-Fi", d: "SPI card log or Wi-Fi JSON endpoint." },
  { id: "md", x: 140, y: 240, l: "Motor driver → brush", d: "PWM speed control of geared motor." },
];
const COMPONENTS = [
  ["ESP32 dev board", "Main controller", "GPIO/ADC/I2C/Wi-Fi", "3.3 V logic", "Low power, built-in Wi-Fi, cheap"],
  ["YF-S201 flow sensor", "Flow rate", "GPIO (pulse)", "~7.5 Hz per L/min", "Simple pulse counting"],
  ["Turbidity sensor", "Water cloudiness", "ADC", "0–4.5 V analog", "Proxy for filter saturation"],
  ["Pressure transducer", "Back-pressure", "ADC", "0.5–4.5 V analog", "Detects clogging directly"],
  ["0.96\" OLED SSD1306", "Local display", "I2C", "SDA/SCL", "Readable, tiny, low power"],
  ["LEDs G/Y/R", "Status", "GPIO", "Digital high/low", "Instant at-a-glance status"],
  ["Active buzzer", "Alarm", "GPIO", "Digital", "Audible FILTER FULL warning"],
  ["L298N / TB6612 driver", "Motor control", "PWM + GPIO", "PWM 1–20 kHz", "Drives the brush motor safely"],
  ["Geared DC motor + brush", "Mesh cleaning", "Via driver", "6–12 V", "High torque, slow sweep"],
  ["microSD module", "Data log", "SPI", "CSV lines", "Offline record of every wash"],
];

export function Electronics() {
  const [hover, setHover] = useState<string>("esp");
  const b = BLOCKS.find((x) => x.id === hover)!;
  return (
    <Section id="electronics" eyebrow="05 · Electronics & Embedded System" title="The brain of the filter">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card><CardContent className="p-3">
          <svg viewBox="0 0 390 280" className="w-full" role="img" aria-label="Block diagram">
            <g stroke="var(--deep)" strokeWidth="1.5" fill="none">
              <path d="M110 35 H140 M240 35 H270" /><path d="M110 125 H140 V165 M110 175 H140 M110 225 H140 V185" />
              <path d="M240 165 H255 V115 H270 M255 155 H270 M255 165 V195 H270 M255 195 V235 H270" /><path d="M190 190 V240" /><path d="M190 50 V150" strokeDasharray="4 3" />
            </g>
            {BLOCKS.map((x) => (
              <g key={x.id} tabIndex={0} onMouseEnter={() => setHover(x.id)} onFocus={() => setHover(x.id)} onClick={() => setHover(x.id)} className="cursor-pointer">
                <rect x={x.x} y={x.y} width={x.id === "esp" ? 100 : x.id === "md" ? 110 : 100} height={x.id === "esp" ? 40 : 30} rx="8"
                  fill={hover === x.id ? "var(--primary)" : x.id === "esp" ? "var(--secondary)" : "var(--card)"} stroke="var(--primary)" strokeWidth="1.5" />
                <text x={x.x + 8} y={x.y + 19} fontSize="10" fill={hover === x.id ? "var(--primary-foreground)" : "var(--foreground)"}>{x.l}</text>
              </g>
            ))}
          </svg>
          <p className="px-2 pb-2 text-sm"><span className="font-semibold">{b.l}:</span> {b.d}</p>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <h3 className="font-semibold">Signal chain</h3>
          <ol className="mt-3 space-y-2">
            {["Raw sensor (pulses / voltage)", "ADC sampling or pulse counting", "Smoothing — moving average / low-pass", "Compare with thresholds", "State: NORMAL · CLEAN SOON · FILTER FULL"].map((t, i) => (
              <li key={t} className="flex items-center gap-3 text-sm"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-primary-foreground">{i + 1}</span>{t}</li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">Smoothing stops a single splash or bubble from triggering a false alarm.</p>
        </CardContent></Card>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
        <Table>
          <TableHeader><TableRow>{["Component", "Purpose", "Interface", "Typical signal", "Why we chose it"].map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
          <TableBody>{COMPONENTS.map((r) => <TableRow key={r[0]}>{r.map((c, i) => <TableCell key={i} className={cn(i === 0 && "font-medium", "min-w-[110px]")}>{i === 2 ? <Badge variant="secondary">{c}</Badge> : c}</TableCell>)}</TableRow>)}</TableBody>
        </Table>
      </div>
    </Section>
  );
}

/* ---------- 6. Decision logic ---------- */
const PSEUDO = `void loop() {
  readSensors();                  // flow pulses, turbidity ADC, pressure ADC
  smooth();                       // moving average of last N samples
  float load = 0.4*flowDropPct + 0.3*pressureNormPct + 0.3*turbidityNormPct;
  if (load > 75)       state = FILTER_FULL;   // red LED + buzzer
  else if (load >= 40) state = CLEAN_SOON;    // yellow LED, run brush
  else                 state = NORMAL;        // green LED
  updateOLED(); updateLEDs(); updateBuzzer(); logData();
  delay(1000);
}`;

export function DecisionLogic() {
  const [flowDrop, setFlowDrop] = useState(20);
  const [turb, setTurb] = useState(25);
  const [press, setPress] = useState(20);
  const [copied, setCopied] = useState(false);
  const load = Math.round(0.4 * flowDrop + 0.3 * press + 0.3 * turb);
  const state = load > 75 ? "FILTER FULL" : load >= 40 ? "CLEAN SOON" : "NORMAL";
  const tone = state === "NORMAL" ? "bg-leaf" : state === "CLEAN SOON" ? "bg-warn" : "bg-critical";
  const copy = async () => { await navigator.clipboard?.writeText(PSEUDO); setCopied(true); toast.success("Code copied"); setTimeout(() => setCopied(false), 1500); };
  const node = (label: string, on = true) => <span className={cn("rounded-xl border px-3 py-2 text-xs font-medium sm:text-sm", on ? "border-deep bg-secondary" : "opacity-40")}>{label}</span>;
  return (
    <Section id="logic" eyebrow="06 · Filter-State Decision Logic" title="From readings to a decision">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardContent className="space-y-5 p-5">
          {([["Flow drop", flowDrop, setFlowDrop], ["Turbidity (normalised)", turb, setTurb], ["Pressure (normalised)", press, setPress]] as const).map(([l, v, set]) => (
            <div key={l}><div className="mb-2 flex justify-between text-sm"><span>{l}</span><span className="font-mono">{v}%</span></div>
              <Slider value={[v]} max={100} step={1} onValueChange={(vals: number[]) => set(vals[0] ?? 0)} aria-label={l} /></div>
          ))}
          <div className="rounded-xl bg-muted p-3 font-mono text-xs sm:text-sm">filterLoad% = 0.4×{flowDrop} + 0.3×{press} + 0.3×{turb} = <b>{load}%</b></div>
          <Badge variant="outline">Illustrative — thresholds to be calibrated</Badge>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <div className="flex flex-wrap items-center gap-2">{node("Sample")}→{node("Compute load")}→{node("Classify")}</div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {[["NORMAL", "<40 · green LED", "bg-leaf"], ["CLEAN SOON", "40–75 · yellow LED, brush", "bg-warn"], ["FILTER FULL", ">75 · red LED + buzzer", "bg-critical"]].map(([s, d, c]) => (
              <motion.div key={s} animate={{ scale: state === s ? 1.04 : 1 }} className={cn("rounded-xl border p-3", state === s ? "border-foreground/30 shadow-glow" : "opacity-50")}>
                <span className={cn("mb-1 inline-block h-3 w-3 rounded-full", c)} /><p className="text-sm font-semibold">{s}</p><p className="text-xs text-muted-foreground">{d}</p>
              </motion.div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">{node("Update OLED / LEDs / buzzer / log")}→{node("Loop ↺")}</div>
          <div className="mt-4 flex items-center gap-3"><span className={cn("h-5 w-5 rounded-full shadow-glow", tone)} /><span className="font-display text-xl font-bold">{state}</span></div>
        </CardContent></Card>
      </div>
      <div className="relative mt-6">
        <Button size="sm" variant="secondary" className="absolute right-3 top-3" onClick={copy}>{copied ? <Check /> : <Copy />}Copy</Button>
        <pre className="overflow-x-auto rounded-2xl bg-oled p-5 pr-24 text-xs text-oled-text sm:text-sm"><code>{PSEUDO}</code></pre>
      </div>
    </Section>
  );
}
