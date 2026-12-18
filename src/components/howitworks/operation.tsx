import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Activity, AlertTriangle, Box, Brush, ChevronLeft, ChevronRight, Droplets, Filter, Gauge, HeartPulse, Pause, Play, Recycle, Search, Sparkles } from "lucide-react";
import { Area, AreaChart, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Section } from "./shared";

/* ---------- 7. Cleaning ---------- */
const CLEAN = ["Detect CLEAN SOON", "Motor driver enables geared motor", "Brush sweeps the mesh", "Fibres fall to collection chamber", "Flow sensor confirms recovery", "Status returns to NORMAL"];
export function Cleaning() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => { if (reduce) return; const t = setInterval(() => setI((x) => (x + 1) % CLEAN.length), 1800); return () => clearInterval(t); }, [reduce]);
  return (
    <Section id="cleaning" eyebrow="07 · Automated Cleaning" title="Self-cleaning, on cue"
      intro="The same mesh that filters is cleaned in place by the brush, so there is no cartridge to remove and rinse — less manual work, and fibres go into the chamber instead of the sink.">
      <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {CLEAN.map((s, k) => (
          <li key={s} onClick={() => setI(k)} className={cn("cursor-pointer rounded-2xl border p-4 transition", k === i ? "border-deep bg-secondary shadow-glow" : k < i ? "bg-mint" : "bg-card")}>
            <span className="font-mono text-xs text-muted-foreground">0{k + 1}</span>
            <p className="mt-1 text-sm font-medium">{s}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- 8. AI ---------- */
const AI_CARDS = [
  { icon: Activity, t: "Flow-rate trends", a: "Flow down 18% over last 5 washes — mesh loading." },
  { icon: Filter, t: "Filter status", a: "Load 62% — CLEAN SOON." },
  { icon: Brush, t: "Cleaning status", a: "Brush cycle restored flow to 11.4 L/min." },
  { icon: Box, t: "Collection level", a: "Chamber 80% full — empty this week." },
  { icon: HeartPulse, t: "Sensor health", a: "Turbidity sensor reading flat — check wiring." },
  { icon: AlertTriangle, t: "Anomaly alerts", a: "Sudden flow drop mid-wash — possible blockage." },
];
export function AiMonitoring() {
  const data = useMemo(() => Array.from({ length: 30 }, (_, i) => ({ t: i, flow: +(12 - i * 0.12 + Math.sin(i) * 0.3 - (i === 19 ? 3.2 : 0)).toFixed(2) })), []);
  return (
    <Section id="ai" eyebrow="08 · AI-Assisted Monitoring" title="Insight, not guesswork">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {AI_CARDS.map((c) => (
          <Card key={c.t}><CardContent className="p-4">
            <div className="flex items-center gap-2"><c.icon className="h-5 w-5 text-deep" /><h3 className="font-semibold">{c.t}</h3></div>
            <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-xs">“{c.a}”</p>
          </CardContent></Card>
        ))}
      </div>
      <Card className="mt-6"><CardContent className="p-4">
        <p className="mb-2 text-sm font-semibold">Flow over one wash · anomaly highlighted</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ left: -20, right: 8 }}>
              <XAxis dataKey="t" tick={{ fontSize: 10 }} /><YAxis domain={[6, 13]} tick={{ fontSize: 10 }} /><Tooltip />
              <Area dataKey="flow" stroke="var(--ocean)" fill="var(--ocean)" fillOpacity={0.15} name="Flow L/min" />
              <ReferenceDot x={19} y={data[19]?.flow ?? 0} r={7} fill="var(--critical)" stroke="var(--card)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent></Card>
      <p className="mt-4 rounded-xl border-l-4 border-warn bg-card p-4 text-sm">AI assists with trend/anomaly detection and insight — it does not directly measure fibre concentration.</p>
    </Section>
  );
}

/* ---------- 9. Stepper ---------- */
const STEPS = [
  { t: "Water input", icon: Droplets, c: "Wash water leaves the machine through the outlet hose into our unit." },
  { t: "Microfibre capture", icon: Filter, c: "The nylon mesh traps fibres while water passes through." },
  { t: "Monitoring", icon: Gauge, c: "Sensors estimate filter load and show status on OLED and LEDs." },
  { t: "Automated cleaning", icon: Brush, c: "At CLEAN SOON the brush sweeps the mesh clear." },
  { t: "Material recovery", icon: Box, c: "Fibres collect in the removable chamber and are dried." },
  { t: "Reuse investigation", icon: Recycle, c: "Recovered fibre is tested as a composite, e.g. desk tiles." },
];
export function Stepper() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  useEffect(() => { if (!playing) return; const t = setInterval(() => setI((x) => (x + 1) % STEPS.length), 3500); return () => clearInterval(t); }, [playing]);
  const S = STEPS[i] ?? STEPS[0]!;
  return (
    <Section id="steps" eyebrow="09 · Step by Step" title="How it works in six steps">
      <Card><CardContent className="p-5">
        <Progress value={((i + 1) / STEPS.length) * 100} aria-label="Step progress" />
        <div className="mt-5 grid items-center gap-6 sm:grid-cols-[160px_1fr]">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="relative mx-auto">
              <svg viewBox="0 0 120 120" className="h-32 w-32" aria-hidden>
                <circle cx="60" cy="60" r="54" fill="var(--secondary)" />
                <motion.circle cx="60" cy="60" r="54" fill="none" stroke="var(--teal)" strokeWidth="4" strokeDasharray="340" initial={{ strokeDashoffset: 340 }} animate={{ strokeDashoffset: 0 }} transition={{ duration: 1.2 }} />
                
              </svg>
              <S.icon className="absolute left-1/2 top-1/2 h-[50px] w-[50px] -translate-x-1/2 -translate-y-1/2 text-deep" aria-hidden />
            </motion.div>
          </AnimatePresence>
          <div>
            <p className="font-mono text-xs text-muted-foreground">Step {i + 1} / {STEPS.length}</p>
            <h3 className="text-xl font-semibold">{S.t}</h3>
            <p className="mt-1 text-muted-foreground" aria-live="polite">{S.c}</p>
            <div className="mt-4 flex gap-2">
              <Button size="icon" variant="outline" aria-label="Previous step" onClick={() => setI((i + STEPS.length - 1) % STEPS.length)}><ChevronLeft /></Button>
              <Button size="icon" variant="outline" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</Button>
              <Button size="icon" variant="outline" aria-label="Next step" onClick={() => setI((i + 1) % STEPS.length)}><ChevronRight /></Button>
            </div>
          </div>
        </div>
      </CardContent></Card>
    </Section>
  );
}

/* ---------- 10. Compare ---------- */
const ROWS = [
  ["Guppyfriend-style bags", "Inside the drum", "None", "No", "Manual pick-out", "User must bag clothes each wash"],
  ["Cora Ball-style balls", "Inside the drum", "None", "No", "No", "Captures a small fraction"],
  ["Filtrol-style installed filters", "Outlet hose", "None", "No", "Binned", "Clogs silently; manual cleaning"],
  ["Municipal treatment upgrades", "Treatment plant", "Plant-level", "Partial", "Sludge, often spread on land", "Expensive; fibres already dispersed"],
  ["HydroFiber AI × Micro Trap", "Outlet hose (source)", "Real-time sensors", "Yes — brush", "Yes — reuse investigated", "Prototype; to be tested"],
];
export function Compare() {
  return (
    <Section id="compare" eyebrow="10 · Existing Work vs Ours" title="Where we fit">
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <Table>
          <TableHeader><TableRow>{["Approach", "Where it acts", "Monitoring", "Automatic cleaning", "Material recovery", "Limitation"].map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
          <TableBody>{ROWS.map((r, k) => (
            <TableRow key={r[0]} className={cn(k === ROWS.length - 1 && "bg-secondary font-medium")}>{r.map((c, j) => <TableCell key={j} className="min-w-[120px]">{c}</TableCell>)}</TableRow>
          ))}</TableBody>
        </Table>
      </div>
      <p className="mt-4 rounded-xl bg-mint p-4 text-sm"><Sparkles className="mr-2 inline h-4 w-4 text-deep" /><b>The gap:</b> none combine physical capture + real-time sensing + automated cleaning + material reuse.</p>
    </Section>
  );
}

/* ---------- 11. Components & skills ---------- */
const PARTS_LIST = [
  ["ESP32 dev board", "Electronics"], ["Hall-effect flow sensor", "Sensors"], ["Turbidity sensor", "Sensors"], ["Pressure sensor", "Sensors"],
  ["SSD1306 OLED", "Outputs"], ["Green/Yellow/Red LEDs", "Outputs"], ["Active buzzer", "Outputs"], ["Motor driver", "Electronics"],
  ["Geared DC motor", "Mechanical"], ["Nylon brush", "Mechanical"], ["Nylon mesh 50–100 µm", "Mechanical"], ["Transparent housing", "Mechanical"],
  ["Collection chamber", "Mechanical"], ["Hose fittings & clamps", "Mechanical"], ["microSD module", "Electronics"], ["5 V supply", "Electronics"],
] as const;
const CATS = ["All", "Sensors", "Electronics", "Outputs", "Mechanical"] as const;
const SKILLS = ["Embedded C/C++ (Arduino)", "Circuit design", "Signal smoothing & thresholds", "Plumbing / mechanical assembly", "3D printing (optional)", "IoT dashboards (optional)", "Testing & calibration"];
export function ComponentsSkills() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const list = PARTS_LIST.filter(([n, c]) => (cat === "All" || c === cat) && n.toLowerCase().includes(q.toLowerCase()));
  return (
    <Section id="components" eyebrow="11 · Components & Skills" title="What it takes to build">
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search components" className="pl-9" aria-label="Search components" /></div>
          <div className="mt-3 flex flex-wrap gap-2">{CATS.map((c) => <Button key={c} size="sm" variant={cat === c ? "default" : "outline"} className="rounded-full" onClick={() => setCat(c)}>{c}</Button>)}</div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {list.map(([n, c]) => <li key={n} className="flex justify-between rounded-xl border bg-card px-3 py-2 text-sm"><span>{n}</span><span className="text-xs text-muted-foreground">{c}</span></li>)}
            {list.length === 0 && <li className="text-sm text-muted-foreground">No components match.</li>}
          </ul>
        </div>
        <Card><CardContent className="p-5"><h3 className="font-semibold">Skills required</h3>
          <ul className="mt-3 space-y-2">{SKILLS.map((s) => <li key={s} className="flex items-center gap-2 text-sm"><span className="h-2 w-2 rounded-full bg-leaf" />{s}</li>)}</ul>
        </CardContent></Card>
      </div>
    </Section>
  );
}

/* ---------- 12. Timeline ---------- */
const GANTT = [ // start day, duration days
  ["Planning & design", 0, 7], ["Procurement", 7, 4], ["Mechanical build", 11, 7], ["Electronics & firmware", 11, 12], ["Integration & testing", 23, 7], ["Documentation & refinement", 30, 4],
] as const;
export function Timeline() {
  const total = 35;
  return (
    <Section id="timeline" eyebrow="12 · Build Timeline" title="About 5–6 weeks, part-time">
      <Card><CardContent className="space-y-3 p-5">
        <div className="ml-[40%] flex justify-between text-[10px] text-muted-foreground sm:ml-[30%]">{[1, 2, 3, 4, 5].map((w) => <span key={w}>Wk {w}</span>)}</div>
        {GANTT.map(([l, s, d]) => (
          <div key={l} className="flex items-center gap-2">
            <span className="w-[40%] shrink-0 text-xs sm:w-[30%] sm:text-sm">{l}</span>
            <div className="relative h-6 flex-1 rounded-full bg-muted">
              <motion.div className="absolute h-full rounded-full bg-brand" style={{ left: `${(s / total) * 100}%` }} initial={{ width: 0 }} whileInView={{ width: `${(d / total) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} />
            </div>
          </div>
        ))}
      </CardContent></Card>
    </Section>
  );
}

/* ---------- 13. Testing ---------- */
const TESTS = [
  ["Known flow rates", "Timed bucket fill vs sensor L/min", "Flow error %"],
  ["Turbidity standards", "Prepared NTU reference samples", "Calibration curve, R²"],
  ["Controlled clogging", "Add measured fibre loads", "Load % vs fibre mass"],
  ["Repeat wash cycles", "Multiple real loads", "Threshold reliability, false alarms"],
  ["Capture efficiency", "Weigh dried captured fibre", "% captured (g/load)"],
  ["With vs without filter", "Compare outlet samples", "Turbidity & fibre count difference"],
];
export function Testing() {
  return (
    <Section id="testing" eyebrow="13 · Testing & Calibration Plan" title="How we will validate it" intro="Planned work — these are not claimed results.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TESTS.map(([t, h, m]) => (
          <Card key={t}><CardContent className="p-4"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{h}</p><p className="mt-2 text-xs"><span className="font-semibold text-deep">Metric:</span> {m}</p></CardContent></Card>
        ))}
      </div>
    </Section>
  );
}
