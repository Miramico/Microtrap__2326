import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Droplets, Recycle, Sprout, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Section } from "@/components/howitworks/shared";
import { computeImpact, DEFAULT_IMPACT, type ImpactInputs } from "@/lib/impact";

const FIELDS: { k: keyof ImpactInputs; label: string; min: number; max: number; step: number; unit: string }[] = [
  { k: "households", label: "Households", min: 1, max: 1000, step: 1, unit: "" },
  { k: "washesPerWeek", label: "Washes per week", min: 1, max: 14, step: 1, unit: "" },
  { k: "syntheticShare", label: "Share of synthetic loads", min: 0, max: 100, step: 5, unit: "%" },
  { k: "gramsPerLoad", label: "Fibre shed per load", min: 0.01, max: 1, step: 0.01, unit: " g" },
  { k: "capturePct", label: "Capture efficiency", min: 0, max: 100, step: 5, unit: "%" },
  { k: "gramsPerTile", label: "Fibre needed per tile", min: 50, max: 500, step: 10, unit: " g" },
];
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(2)} kg` : `${n.toFixed(1)} g`);

export function Calculator() {
  const [v, setV] = useState<ImpactInputs>(DEFAULT_IMPACT);
  const r = computeImpact(v);
  const max = Math.max(r.shedGrams, 1);
  return (
    <Section id="calculator" eyebrow="Yield & impact" title="How many tiles could we make?" intro={<span className="font-semibold text-warn">Illustrative assumptions, not measured results.</span>}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5 rounded-2xl border bg-card p-5">
          {FIELDS.map((f) => (
            <div key={f.k}>
              <div className="flex justify-between text-sm"><span>{f.label}</span><span className="font-mono font-semibold">{v[f.k]}{f.unit}</span></div>
              <Slider className="mt-2" min={f.min} max={f.max} step={f.step} value={[v[f.k]]} onValueChange={(vals: number[]) => setV((p) => ({ ...p, [f.k]: vals[0] ?? p[f.k] }))} aria-label={f.label} />
            </div>
          ))}
        </div>
        <div className="space-y-4 rounded-2xl border bg-card p-5">
          <div className="grid grid-cols-3 gap-3 text-center">
            {[["Captured / month", fmt(r.capturedGrams / 12)], ["Captured / year", fmt(r.capturedGrams)], ["Tiles / year", String(r.tiles)]].map(([a, b]) => <div key={a} className="rounded-xl bg-mint/40 p-3"><p className="text-[11px] text-muted-foreground">{a}</p><p className="mt-1 font-mono text-lg font-bold text-deep">{b}</p></div>)}
          </div>
          {[["Released without filter", r.shedGrams, "bg-critical"], ["Kept out of water", r.capturedGrams, "bg-leaf"]].map(([l, n, c]) => (
            <div key={l as string}><div className="flex justify-between text-sm"><span>{l}</span><span className="font-mono">{fmt(n as number)}/yr</span></div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-muted"><motion.div className={`h-full ${c}`} animate={{ width: `${((n as number) / max) * 100}%` }} /></div></div>
          ))}
          <pre className="overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{`grams/yr = households × washes/week × 52
         × synthetic share × g/load × capture %
tiles/yr = floor(grams/yr ÷ g per tile)`}</pre>
        </div>
      </div>
    </Section>
  );
}

const WHY = [
  { icon: Droplets, t: "Reduces microfibre pollution in water bodies" },
  { icon: Recycle, t: "Gives waste a second life" },
  { icon: Sprout, t: "Brings greenery to your workspace" },
  { icon: Lightbulb, t: "Simple idea. Real impact." },
];

export function WhyItMatters() {
  return (
    <Section id="why" eyebrow="Why it matters" title="Small changes. Big impact.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{WHY.map(({ icon: Icon, t }) => <div key={t} className="rounded-2xl border bg-card p-5"><Icon className="h-7 w-7 text-deep" /><h3 className="mt-3 font-semibold">{t}</h3></div>)}</div>
      <p className="mt-6 text-center text-2xl font-bold text-deep">Small changes. Big impact.</p>
      <div className="mt-6 rounded-2xl border bg-card p-5">
        <h3 className="font-semibold">How this closes the loop</h3>
        <p className="mt-2 text-sm text-muted-foreground">Micro Trap keeps fibres out of the drain, the sensors tell you when to clean, and the brush moves the fibres into the collection chamber. Turning that collected material into a desk tile means the waste becomes something useful instead of going to landfill or water. Read more in the <Link to="/how-it-works" hash="sustainability" className="font-semibold text-deep underline">sustainability section</Link>.</p>
      </div>
    </Section>
  );
}

export function Disclaimer() {
  return (
    <div className="my-8 rounded-2xl border-2 border-warn bg-warn/10 p-5">
      <h2 className="flex items-center gap-2 font-semibold text-warn"><AlertTriangle className="h-5 w-5" />Honest disclaimer</h2>
      <p className="mt-2 font-medium">Conceptual reuse proposal. Material strength, fibre retention, durability and safety must be evaluated before practical use.</p>
      <p className="mt-2 text-sm text-muted-foreground">Laundry fibre waste is a mixed stream (polyester, nylon, acrylic) with detergent residues, so characterisation comes first.</p>
    </div>
  );
}

export function FooterBand() {
  return (
    <div className="mb-12 rounded-2xl bg-brand p-8 text-center text-primary-foreground">
      <p className="text-sm font-bold tracking-[0.3em]">CIRCULAR · SUSTAINABLE · FUTURE READY</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Button variant="secondary" asChild><Link to="/">Dashboard<ArrowRight /></Link></Button>
        <Button variant="outline" className="bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" asChild><Link to="/demo">3D Live Demo<ArrowRight /></Link></Button>
      </div>
    </div>
  );
}
