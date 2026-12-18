import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, AlertTriangle, Brush, Droplets, Gauge, History, Info, Layers, Package, RefreshCw, Sparkles, Waves, Weight } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useSim } from "@/store/simulation";
import { Buzzer, Leds, Oled, StateChip, toneClasses } from "@/components/common";
import { KpiCard, Panel, RadialGauge } from "@/components/dashboard/widgets";
import { ControlPanel } from "@/components/dashboard/ControlPanel";
import { CreditsStrip } from "@/components/Layout";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard · HydroFiber AI × Micro Trap" },
      { name: "description", content: "Live IoT dashboard for the HydroFiber AI × Micro Trap microfibre filter: flow, turbidity, pressure, filter load and AI insights." },
      { property: "og:title", content: "HydroFiber AI × Micro Trap — Live Dashboard" },
      { property: "og:description", content: "Capture the Fibres. Recover the Material. Reuse the Resource." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const sevBadge = { info: toneClasses.ocean, warning: toneClasses.warn, critical: toneClasses.critical };

function LiveChart({ dataKey, color, unit, threshold, domain }: { dataKey: "flow" | "turbidity" | "pressure"; color: string; unit: string; threshold: number; domain: [number, number] }) {
  const { history } = useSim();
  return (
    <div className="h-40">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={history} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={14} stroke="var(--muted-foreground)" />
          <YAxis domain={domain} tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 12 }} formatter={(v: number) => [`${v} ${unit}`, dataKey]} />
          <ReferenceLine y={threshold} stroke="var(--warn)" strokeDasharray="4 4" label={{ value: "threshold", fontSize: 9, fill: "var(--muted-foreground)", position: "insideTopRight" }} />
          <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function Dashboard() {
  const s = useSim();
  const r = s.reading;
  const h = s.history;
  const spark = (k: "flow" | "turbidity" | "pressure" | "load") => h.slice(-30).map((p) => p[k]);
  return (
    <div className="bg-hero">
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:py-8">
        {/* Status banner */}
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className={cn("relative overflow-hidden rounded-3xl border bg-card p-5 shadow-soft sm:p-6", r.state === "FILTER FULL" && "border-critical/60")}>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Inline microfibre filter · Unit #01</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Control Dashboard</h1>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <StateChip state={r.state} size="lg" />
                {s.washing && <span className="text-sm text-muted-foreground">Wash in progress · {(s.washProgress * 100).toFixed(0)}%</span>}
                {r.brushActive && <span className="text-sm font-medium text-ocean">Cleaning in progress…</span>}
              </div>
              {s.washing && <Progress value={s.washProgress * 100} className="mt-3 h-1.5 max-w-sm" />}
            </div>
            <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-muted/70 p-3">
              <Oled />
              <Leds state={r.state} />
              <Buzzer active={r.state === "FILTER FULL"} />
            </div>
          </div>
        </motion.section>

        {/* KPIs */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <KpiCard icon={<Waves className="h-4 w-4" />} label="Flow rate" value={r.flow} unit="L/min" spark={spark("flow")} color="var(--ocean)" />
          <KpiCard icon={<Droplets className="h-4 w-4" />} label="Turbidity" value={r.turbidity} unit="NTU" decimals={0} spark={spark("turbidity")} color="var(--teal)" />
          <KpiCard icon={<Gauge className="h-4 w-4" />} label="Back-pressure" value={r.pressure} unit="kPa" spark={spark("pressure")} color="var(--warn)" />
          <KpiCard icon={<Layers className="h-4 w-4" />} label="Filter load" value={r.filterLoad} unit="%" decimals={0} spark={spark("load")} color="var(--critical)" />
          <KpiCard icon={<Package className="h-4 w-4" />} label="Collection chamber" value={r.collectionLevel} unit="%" decimals={0}>
            <p className="mt-2 font-display text-2xl font-bold sm:text-3xl">{r.collectionLevel.toFixed(0)}<span className="ml-1 text-sm text-muted-foreground">%</span></p>
            <Progress value={r.collectionLevel} className="mt-3 h-2" />
          </KpiCard>
          <KpiCard icon={<Weight className="h-4 w-4" />} label="Fibre captured" value={s.totalGrams} unit="g" decimals={2} note="estimated" />
          <KpiCard icon={<RefreshCw className="h-4 w-4" />} label="Wash cycles" value={s.cycleCount} decimals={0} />
          <KpiCard icon={<Brush className="h-4 w-4" />} label="Brush motor">
            <p className={cn("mt-2 font-display text-2xl font-bold", r.brushActive ? "text-ocean" : "text-muted-foreground")}>{r.brushActive ? "RUNNING" : "IDLE"}</p>
            <p className="text-[11px] text-muted-foreground">Geared motor + brush</p>
          </KpiCard>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <Panel title="Filter load gauge" icon={<Layers className="h-4 w-4 text-deep" />}>
            <div className="flex flex-col items-center">
              <RadialGauge value={r.filterLoad} />
              <div className="mt-1 flex gap-3 text-[11px] text-muted-foreground">
                <span>● &lt;40 Normal</span><span>● 40–75 Clean soon</span><span>● &gt;75 Full</span>
              </div>
              <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-center font-mono text-[11px] text-muted-foreground">load = 0.4·flowDrop + 0.3·pressure + 0.3·turbidity</p>
            </div>
          </Panel>
          <Panel title="Live sensor readings · last 60 s" icon={<Activity className="h-4 w-4 text-deep" />} className="lg:col-span-2">
            <div className="grid gap-3 md:grid-cols-3">
              <div><p className="text-xs font-semibold text-ocean">Flow (L/min)</p><LiveChart dataKey="flow" color="var(--ocean)" unit="L/min" threshold={7.2} domain={[0, 13]} /></div>
              <div><p className="text-xs font-semibold text-deep">Turbidity (NTU)</p><LiveChart dataKey="turbidity" color="var(--teal)" unit="NTU" threshold={170} domain={[0, 400]} /></div>
              <div><p className="text-xs font-semibold text-foreground">Pressure (kPa)</p><LiveChart dataKey="pressure" color="var(--warn)" unit="kPa" threshold={19} domain={[0, 42]} /></div>
            </div>
            {!s.washing && h.length < 5 && <p className="mt-2 text-center text-xs text-muted-foreground">Press <b>Start wash</b> to see readings change.</p>}
          </Panel>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <Panel title="Controls" icon={<Gauge className="h-4 w-4 text-deep" />}><ControlPanel /></Panel>
          <Panel title="AI insights" icon={<Sparkles className="h-4 w-4 text-deep" />}>
            <ul className="space-y-2" aria-live="polite">
              <AnimatePresence initial={false}>
                {s.insights.map((i) => (
                  <motion.li key={i.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                    className="flex items-start gap-2 rounded-xl border p-3">
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase", sevBadge[i.severity])}>{i.severity}</span>
                    <span className="text-sm">{i.message}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <p className="mt-3 flex items-start gap-1.5 text-[11px] text-muted-foreground"><Info className="mt-0.5 h-3 w-3 shrink-0" />AI-assisted trend & anomaly detection — not a direct fibre measurement.</p>
          </Panel>
          <Panel title="Fibre per wash cycle" icon={<History className="h-4 w-4 text-deep" />}>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={s.cycles} margin={{ top: 5, right: 5, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="cycle" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: number) => [`${v} g (est.)`, "Captured"]} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="grams" fill="var(--teal)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-muted-foreground">Estimated grams captured per cycle (simulated).</p>
          </Panel>
        </div>

        <Panel title="Event log" icon={<AlertTriangle className="h-4 w-4 text-deep" />}>
          <div className="max-h-72 overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card text-left text-xs uppercase text-muted-foreground">
                <tr><th className="py-2 pr-3">Time</th><th className="pr-3">Event</th><th>Details</th></tr>
              </thead>
              <tbody>
                {s.events.length === 0 && <tr><td colSpan={3} className="py-6 text-center text-muted-foreground">No events yet — start a wash cycle.</td></tr>}
                {s.events.map((e) => (
                  <tr key={e.id} className="border-t">
                    <td className="py-2 pr-3 font-mono text-xs">{new Date(e.time).toLocaleTimeString([], { hour12: false })}</td>
                    <td className="pr-3"><span className={cn("whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold", sevBadge[e.severity])}>{e.type}</span></td>
                    <td className="text-muted-foreground">{e.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <CreditsStrip />
      </div>
    </div>
  );
}
