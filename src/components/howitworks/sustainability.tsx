import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Droplets, Fish, Gauge, Leaf, Recycle, ShieldAlert, Sprout, TrendingUp, Zap } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CreditsStrip } from "@/components/Layout";
import { computeImpact, DEFAULT_IMPACT, type ImpactInputs } from "@/lib/impact";
import { cn } from "@/lib/utils";

function Flow({ steps, tone }: { steps: string[]; tone: "bad" | "good" }) {
  const reduce = useReducedMotion();
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((s, i) => (
        <motion.li key={s} initial={reduce ? false : { opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}
          className={cn("flex items-center gap-2 rounded-xl border px-3 py-2 text-sm", tone === "bad" ? "border-critical/30 bg-critical/10" : "border-leaf/40 bg-leaf/10")}>
          <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>{s}
        </motion.li>
      ))}
    </ol>
  );
}

const PILLARS = [
  { icon: Fish, t: "Cleaner water & aquatic life", sdg: "SDG 6 · SDG 14", what: "Capture microfibres at the washing-machine outlet.", why: "Fewer plastic fibres in rivers and oceans means less harm to aquatic life and the food chain.", measure: "Grams of dried fibre captured per load; outlet turbidity with vs without filter." },
  { icon: Recycle, t: "Responsible consumption & circular material", sdg: "SDG 12", what: "Recover captured fibre and test it as a composite (desk tiles).", why: "Captured fibre becomes a product instead of waste.", measure: "Fibre mass per tile; tile strength and durability tests." },
  { icon: Leaf, t: "Reusable, not disposable", sdg: "SDG 12", what: "Reusable mesh and chamber — no cartridges.", why: "Less plastic waste from the filter itself.", measure: "Number of wash cycles the mesh lasts; zero cartridges discarded." },
  { icon: Gauge, t: "Right-sized maintenance", sdg: "SDG 6 · SDG 9", what: "Monitoring tells you exactly when to clean.", why: "Filters are used consistently — not ignored or cleaned wastefully.", measure: "Cleaning events vs load; flow recovery after each clean." },
  { icon: Zap, t: "Low-cost, low-energy, retrofit", sdg: "SDG 9", what: "Fits existing washing machines; ESP32 is a low-power MCU.", why: "Extends the life of existing machines — no replacement needed.", measure: "Power draw (W) and parts cost per unit." },
  { icon: TrendingUp, t: "Data & behaviour change", sdg: "SDG 11 · SDG 12", what: "Visible feedback and logged data show households what they prevented.", why: "Scalable to hostels, laundromats and industrial laundries; can support policy and standards.", measure: "Logged grams prevented per household per month." },
];

const SDGS = [
  ["SDG 6", "Clean Water and Sanitation", "Keeps plastic fibres out of wastewater at source."],
  ["SDG 9", "Industry, Innovation and Infrastructure", "Low-cost smart retrofit for existing machines."],
  ["SDG 12", "Responsible Consumption and Production", "Recovers fibre for reuse instead of disposal."],
  ["SDG 14", "Life Below Water", "Reduces microplastic reaching rivers and oceans."],
];

const FIELDS: { k: keyof ImpactInputs; l: string; step: number }[] = [
  { k: "households", l: "Households", step: 1 },
  { k: "washesPerWeek", l: "Washes per week", step: 1 },
  { k: "syntheticShare", l: "Share of synthetic loads (%)", step: 5 },
  { k: "gramsPerLoad", l: "Fibre shed per load (g)", step: 0.01 },
  { k: "capturePct", l: "Capture efficiency (%)", step: 5 },
  { k: "gramsPerTile", l: "Fibre per desk tile (g)", step: 10 },
];

function Estimator() {
  const [v, setV] = useState<ImpactInputs>(DEFAULT_IMPACT);
  const r = computeImpact(v);
  const chart = [{ n: "Without filter", g: Math.round(r.shedGrams) }, { n: "With filter", g: Math.round(r.releasedWithGrams) }];
  return (
    <Card className="border-deep/40 shadow-soft"><CardContent className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xl font-semibold">Impact estimator</h3><Badge variant="outline" className="border-warn">Illustrative assumptions, not measured results</Badge></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FIELDS.map((f) => (
          <div key={f.k}><Label htmlFor={`imp-${f.k}`} className="text-xs">{f.l}</Label>
            <Input id={`imp-${f.k}`} type="number" min={0} step={f.step} value={v[f.k]}
              onChange={(e) => setV({ ...v, [f.k]: Math.max(0, Number(e.target.value) || 0) })} /></div>
        ))}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[["Kept out of water / yr", `${Math.round(r.capturedGrams).toLocaleString()} g`], ["In kilograms", `${r.capturedKg.toFixed(2)} kg`], ["Equivalent desk tiles", r.tiles.toLocaleString()]].map(([l, x]) => (
          <div key={l} className="rounded-2xl bg-mint p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="font-display text-2xl font-bold text-deep">{x}</p></div>
        ))}
      </div>
      <div className="mt-4 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart} layout="vertical" margin={{ left: 20 }}>
            <XAxis type="number" tick={{ fontSize: 10 }} /><YAxis type="category" dataKey="n" tick={{ fontSize: 11 }} width={90} /><Tooltip formatter={(x) => `${x} g released`} />
            <Bar dataKey="g" fill="var(--ocean)" radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 rounded-xl bg-muted p-3 font-mono text-xs">grams/yr = households × washes/week × 52 × synthetic share × g/load × capture efficiency · tiles = grams ÷ g per tile</p>
    </CardContent></Card>
  );
}

export function Sustainability() {
  return (
    <section id="sustainability" className="scroll-mt-32 -mx-4 bg-mint px-4 py-14 sm:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-deep">14 · Sustainability</p>
      <h2 className="mt-2 text-3xl font-bold sm:text-5xl">How is this making the world <span className="text-brand">more sustainable?</span></h2>
      <p className="mt-3 text-lg font-medium">Sustainability is not one feature — it's the whole design.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Card><CardContent className="p-5"><h3 className="mb-3 font-semibold text-critical">Linear today</h3><Flow tone="bad" steps={["Wash", "Fibres to drain", "Rivers & oceans", "Food chain"]} /></CardContent></Card>
        <Card><CardContent className="p-5"><h3 className="mb-3 font-semibold text-deep">Circular with our system</h3><Flow tone="good" steps={["Wash", "Capture at source", "Monitor", "Clean", "Recover", "Reuse as desk tile → fewer fibres released"]} /></CardContent></Card>
      </div>

      <Card className="mt-6"><CardContent className="flex gap-4 p-5">
        <Droplets className="h-8 w-8 shrink-0 text-ocean" />
        <div><h3 className="font-semibold">Source capture beats cleanup</h3>
          <p className="mt-1 text-sm text-muted-foreground">At the washing-machine outlet, fibres are concentrated in a small volume of water. Once they enter sewers they are diluted across millions of litres and mixed with other waste, where removal is far harder and costlier — and what plants do catch often ends up in sludge spread on land. Prevention at the source is the most effective point to act.</p></div>
      </CardContent></Card>

      <h3 className="mt-10 text-xl font-semibold">Six pillars</h3>
      <Accordion type="multiple" className="mt-3 grid gap-3 md:grid-cols-2">
        {PILLARS.map((p, i) => (
          <AccordionItem key={p.t} value={p.t} className="rounded-2xl border bg-card px-4">
            <AccordionTrigger className="text-left">
              <span className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-primary-foreground"><p.icon className="h-4 w-4" /></span>
                <span><span className="block font-semibold">{i + 1}. {p.t}</span><span className="text-xs text-muted-foreground">{p.sdg}</span></span></span>
            </AccordionTrigger>
            <AccordionContent className="space-y-2">
              {([["What we do", p.what], ["Why it matters", p.why], ["How we will measure it", p.measure]] as const).map(([k, x]) => (
                <p key={k} className="text-sm"><span className="font-semibold text-deep">{k}:</span> {x}</p>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SDGS.map(([n, name, line]) => (
          <div key={n} className="rounded-2xl border bg-card p-4"><Badge className="bg-brand text-primary-foreground">{n}</Badge><p className="mt-2 text-sm font-semibold">{name}</p><p className="mt-1 text-xs text-muted-foreground">{line}</p></div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Also supports SDG 11 (Sustainable Cities and Communities) and SDG 13 (Climate Action) as secondary benefits.</p>

      <div className="mt-10"><Estimator /></div>

      <Card className="mt-6 border-warn/50"><CardContent className="p-5">
        <h3 className="flex items-center gap-2 font-semibold"><ShieldAlert className="h-5 w-5 text-warn" />Being honest about our footprint</h3>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>The device itself uses materials and a little electricity.</li>
          <li>Captured fibres must be handled safely — dry them, avoid inhaling dust — and must never be rinsed back into drains.</li>
          <li>Capture efficiency, binder choice and reuse strength are still to be tested.</li>
          <li>Benefits depend on prototype performance, testing and successful material evaluation.</li>
        </ul>
      </CardContent></Card>

      <div className="mt-10 grid gap-3 md:grid-cols-3">
        {[["Now", "Prototype & testing"], ["Next", "Calibrated thresholds, Wi-Fi dashboard, phone reminders"], ["Later", "Scale to hostels, laundromats and industrial laundries; aggregated anonymised data to support standards and regulation"]].map(([w, t], i) => (
          <div key={w} className="relative rounded-2xl border bg-card p-5"><Sprout className={cn("h-5 w-5", i === 0 ? "text-leaf" : i === 1 ? "text-teal" : "text-ocean")} /><p className="mt-2 font-display text-lg font-bold">{w}</p><p className="text-sm text-muted-foreground">{t}</p></div>
        ))}
      </div>

      <div className="mt-10 rounded-3xl bg-brand p-6 text-primary-foreground shadow-glow sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-80">Our answer</p>
        <p className="mt-3 font-display text-xl font-bold leading-snug sm:text-3xl">“We stop pollution where it starts, keep the filter working so it is actually used, and turn what we catch into something useful — closing the loop from waste to wellness.”</p>
      </div>
    </section>
  );
}

export function FooterCta() {
  return (
    <section className="py-12">
      <h2 className="text-2xl font-bold">Keep exploring</h2>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button asChild><Link to="/">Dashboard<ArrowRight /></Link></Button>
        <Button asChild variant="outline"><Link to="/demo">3D Live Demo</Link></Button>
        <Button asChild variant="outline"><Link to="/reuse">Reuse & Upcycle</Link></Button>
      </div>
      <div className="mt-8"><CreditsStrip /></div>
    </section>
  );
}
