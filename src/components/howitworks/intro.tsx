import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Box, Brush, Droplets, Factory, Filter, Gauge, Recycle, Shirt, Trash2, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TEAM } from "@/components/Layout";
import { cn } from "@/lib/utils";
import { Section } from "./shared";

export function Hero() {
  return (
    <header className="bg-hero -mx-4 px-4 pb-10 pt-10 sm:pt-16">
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <Badge variant="secondary">How It Works</Badge>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">
            <span className="text-brand">HydroFiber AI × Micro Trap</span> — Intelligent Microfibre Capture, Monitoring & Reuse
          </h1>
          <p className="mt-4 text-lg font-medium text-deep">Capture the Fibres. Recover the Material. Reuse the Resource.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/">Open Dashboard<ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/demo">3D Live Demo</Link></Button>
          </div>
        </div>
        <Card className="shadow-soft">
          <CardContent className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-deep">Team Harmonic Four</p>
            <ul className="mt-3 flex flex-wrap gap-2">{TEAM.map((n) => <li key={n} className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">{n}</li>)}</ul>
            <p className="mt-3 text-sm text-muted-foreground">2nd Year ECE · Government SKSJTI, Bengaluru, Karnataka</p>
          </CardContent>
        </Card>
      </div>
    </header>
  );
}

function WasherSvg() {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 320 160" className="h-auto w-full" role="img" aria-label="Microfibres leaving a washing machine towards a river">
      <rect x="10" y="20" width="100" height="120" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="3" />
      <circle cx="60" cy="85" r="32" fill="var(--secondary)" stroke="var(--ocean)" strokeWidth="4" />
      <rect x="22" y="30" width="40" height="8" rx="4" fill="var(--muted)" />
      <path d="M110 110 C160 110 170 130 220 130 L310 130" stroke="var(--ocean)" strokeWidth="10" fill="none" opacity="0.35" strokeLinecap="round" />
      <path d="M230 145 q20 -8 40 0 t40 0" stroke="var(--ocean)" strokeWidth="3" fill="none" />
      {Array.from({ length: 10 }).map((_, i) => (
        <motion.path key={i} d="M0 0 q4 -3 8 0 t8 0" stroke={i % 3 === 0 ? "var(--critical)" : i % 3 === 1 ? "var(--warn)" : "var(--deep)"} strokeWidth="2" fill="none"
          initial={{ x: 110, y: 108, opacity: 0 }}
          animate={reduce ? { x: 150 + i * 15, y: 112 + (i % 3) * 6, opacity: 1 } : { x: [110, 200, 300], y: [108, 126, 128 + (i % 3) * 4], opacity: [0, 1, 0] }}
          transition={reduce ? {} : { duration: 3, repeat: Infinity, delay: i * 0.3, ease: "linear" }} />
      ))}
      <text x="245" y="120" fontSize="10" fill="var(--muted-foreground)">to rivers</text>
    </svg>
  );
}

const PROBLEMS = [
  { icon: Shirt, title: "Synthetics shed every wash", text: "Polyester, nylon and acrylic textiles shed microfibres each wash — a single synthetic load can release hundreds of thousands to millions of fibres." },
  { icon: Factory, title: "They slip through", text: "Fibres pass through washing machines and municipal treatment, reaching rivers, oceans and soil, and entering the food chain." },
  { icon: Gauge, title: "Filters clog blindly", text: "Filter clogging reduces performance, and manual cleaning is guesswork — no one knows when it is needed." },
  { icon: Trash2, title: "Captured fibre is binned", text: "Whatever is captured is usually thrown away, not recovered or reused." },
];

export function Problem() {
  return (
    <Section id="problem" eyebrow="01 · The Problem" title="Invisible plastic, every laundry day">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="grid gap-4 sm:grid-cols-2">
          {PROBLEMS.map((p, i) => (
            <Card key={p.title}><CardContent className="p-5">
              <div className="flex items-center gap-2"><span className="font-mono text-sm text-muted-foreground">0{i + 1}</span><p.icon className="h-5 w-5 text-deep" /></div>
              <h3 className="mt-2 font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.text}</p>
            </CardContent></Card>
          ))}
        </div>
        <div className="space-y-4">
          <Card><CardContent className="p-4"><WasherSvg /></CardContent></Card>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {["No source-level capture", "Invisible filter status", "Low adoption of passive solutions", "Cumulative harm"].map((b) => (
              <li key={b} className="rounded-xl border bg-muted px-3 py-2">{b}</li>
            ))}
          </ul>
        </div>
      </div>
      <blockquote className="mt-6 rounded-2xl border-l-4 border-deep bg-mint p-5 font-display text-lg">
        Research question: “Can we capture microfibres, maintain filter performance, and investigate ways to reuse the recovered material?”
      </blockquote>
    </Section>
  );
}

const PIPE = [
  { id: "capture", label: "Capture", icon: Filter, what: "A reusable 50–100 µm nylon mesh traps fibres from wash water.", why: "Stops fibres at the source before they reach the sewer.", how: "Installed in-line between the outlet hose and drain." },
  { id: "monitor", label: "Monitor", icon: Gauge, what: "Flow, turbidity and pressure sensors track filter condition.", why: "Makes invisible clogging visible.", how: "ESP32 computes an estimated filter load every cycle." },
  { id: "clean", label: "Clean", icon: Brush, what: "A motor-driven brush sweeps the mesh.", why: "Restores flow without guesswork manual cleaning.", how: "Triggered automatically at CLEAN SOON." },
  { id: "recover", label: "Recover", icon: Box, what: "Fibres collect in a removable chamber.", why: "Keeps the material instead of rinsing it away.", how: "Tool-free emptying; fibres are dried safely." },
  { id: "reuse", label: "Reuse", icon: Recycle, what: "Recovered fibre is investigated as a composite (e.g. desk tiles).", why: "Turns waste into a resource.", how: "Mixed with a binder and pressed — to be tested." },
] as const;

export function Solution() {
  const [sel, setSel] = useState<(typeof PIPE)[number]["id"]>("capture");
  const cur = PIPE.find((p) => p.id === sel)!;
  return (
    <Section id="solution" eyebrow="02 · Our Solution" title="One integrated system"
      intro="A retrofit unit installed in-line between the washing-machine outlet hose and the drain. No modification to the machine, and a reusable filter — no disposable cartridges.">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {PIPE.map((p, i) => (
          <div key={p.id} className="flex flex-1 items-center gap-2 sm:flex-col sm:gap-0 lg:flex-row">
            <button onClick={() => setSel(p.id)} aria-pressed={sel === p.id}
              className={cn("flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left transition hover:shadow-soft",
                sel === p.id && "border-deep bg-secondary shadow-glow")}>
              <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", sel === p.id ? "bg-brand text-primary-foreground" : "bg-muted text-deep")}><p.icon className="h-5 w-5" /></span>
              <span className="font-semibold">{p.label}</span>
            </button>
            {i < PIPE.length - 1 && <ArrowRight className="hidden h-4 w-4 shrink-0 text-deep lg:block" aria-hidden />}
          </div>
        ))}
      </div>
      <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 grid gap-3 rounded-2xl border bg-card p-5 sm:grid-cols-3">
        {(["what", "why", "how"] as const).map((k) => (
          <div key={k}><p className="text-xs font-semibold uppercase tracking-widest text-deep">{k}</p><p className="mt-1 text-sm">{cur[k]}</p></div>
        ))}
      </motion.div>
      <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Droplets className="h-4 w-4" />Click a node to see what it does, why, and how.<Waves className="h-4 w-4" /></p>
    </Section>
  );
}
