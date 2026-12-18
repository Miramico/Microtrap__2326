import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Ban, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Section } from "@/components/howitworks/shared";
import { cn } from "@/lib/utils";

const STEPS = [
  { t: "Collect Microfibres", c: "Fibres captured from the washing-machine filter and collection chamber.", check: "Empty the chamber into a sealed container; never rinse it into a drain." },
  { t: "Clean & Dry", c: "Remove dirt and large particles, rinse, dry.", check: "Dry fully before mixing. Wear a dust mask when handling dry fibres." },
  { t: "Prepare Composite", c: "Mix microfibres with eco-friendly binder (e.g. plant-based resin).", check: "Test binder compatibility and cure time on small samples first; record the fibre-to-binder ratio." },
  { t: "Mould & Press", c: "Place mixture in a mould and compress using heat and pressure.", check: "Record temperature, pressure and time for every sample so results can be repeated." },
  { t: "Create Planter Insert", c: "Make a separate waterproof planter insert (ceramic / bioplastic).", check: "Confirm the insert material is suitable for soil and water contact." },
  { t: "Assemble", c: "Fit the planter into the tile, add finishing touches (slots, edges).", check: "Check that the planter lining is waterproof with a 24-hour water test." },
  { t: "Final Product", c: "Sustainable desk tile with a removable planter insert.", check: "Inspect edges for loose fibres; seal surfaces if shedding is found." },
  { t: "Use & Enjoy", c: "A functional, aesthetic and eco-friendly addition to your space.", check: "Keep watering inside the planter only; wipe spills off the tile." },
];

function StepArt({ i, active }: { i: number; active: boolean }) {
  const reduce = useReducedMotion();
  const a = active && !reduce;
  const loop = { duration: 2, repeat: Infinity, ease: "easeInOut" } as const;
  return (
    <svg viewBox="0 0 120 80" className="h-24 w-full" aria-hidden>
      <rect x="2" y="2" width="116" height="76" rx="12" className="fill-mint/40" />
      {i === 0 && <><rect x="40" y="30" width="40" height="38" rx="6" className="fill-card stroke-deep" strokeWidth="2" />{[0, 1, 2, 3].map((k) => <motion.line key={k} x1={48 + k * 8} x2={52 + k * 8} y1={12} y2={18} className="stroke-ocean" strokeWidth="2" strokeLinecap="round" animate={a ? { y: [0, 36] } : {}} transition={{ ...loop, delay: k * 0.3 }} />)}</>}
      {i === 1 && <><motion.circle cx="60" cy="40" r="18" className="fill-warn/60" animate={a ? { scale: [1, 1.15, 1] } : {}} transition={loop} />{[0, 1, 2].map((k) => <motion.path key={k} d={`M${44 + k * 14} 70 q4 -6 0 -12`} className="stroke-ocean" strokeWidth="2" fill="none" animate={a ? { opacity: [0, 1, 0], y: [0, -8] } : {}} transition={{ ...loop, delay: k * 0.4 }} />)}</>}
      {i === 2 && <><path d="M35 30 h50 l-6 38 h-38z" className="fill-card stroke-deep" strokeWidth="2" /><motion.line x1="60" y1="10" x2="60" y2="55" className="stroke-deep" strokeWidth="3" strokeLinecap="round" style={{ originX: "60px", originY: "10px" }} animate={a ? { rotate: [-15, 15, -15] } : {}} transition={loop} /></>}
      {i === 3 && <><rect x="30" y="52" width="60" height="16" rx="3" className="fill-muted-foreground/40" /><motion.rect x="34" y="14" width="52" height="14" rx="3" className="fill-deep" animate={a ? { y: [0, 22, 0] } : {}} transition={loop} /></>}
      {i === 4 && <><motion.path d="M42 28 h36 l-4 40 h-28z" className="fill-card stroke-deep" strokeWidth="2" animate={a ? { y: [4, 0, 4] } : {}} transition={loop} /><path d="M44 34 h32" className="stroke-teal" strokeWidth="3" /></>}
      {i === 5 && <><rect x="20" y="50" width="80" height="16" rx="4" className="fill-muted-foreground/40" /><motion.rect x="62" y="20" width="24" height="26" rx="4" className="fill-card stroke-deep" strokeWidth="2" animate={a ? { y: [0, 14, 0] } : {}} transition={loop} /></>}
      {i === 6 && <><rect x="20" y="50" width="80" height="16" rx="4" className="fill-muted-foreground/40" /><rect x="62" y="38" width="24" height="18" rx="4" className="fill-card stroke-deep" strokeWidth="2" /><motion.path d="M74 38 q-8 -12 0 -18 q8 6 0 18" className="fill-leaf" animate={a ? { scale: [1, 1.12, 1] } : {}} transition={loop} /></>}
      {i === 7 && <><rect x="20" y="50" width="80" height="16" rx="4" className="fill-muted-foreground/40" /><rect x="28" y="22" width="10" height="30" rx="2" className="fill-foreground/80" /><path d="M74 38 q-8 -12 0 -18 q8 6 0 18" className="fill-leaf" /><motion.path d="M52 26 l4 -4 l4 4" className="stroke-critical" strokeWidth="2" fill="none" animate={a ? { y: [0, -6, 0], opacity: [1, 0.4, 1] } : {}} transition={loop} /></>}
    </svg>
  );
}

export function ReuseProcess() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduce = useReducedMotion();
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { if (reduce) setPlaying(false); }, [reduce]);
  useEffect(() => { if (!playing) return; const t = setInterval(() => setI((x) => (x + 1) % STEPS.length), 4000); return () => clearInterval(t); }, [playing]);
  useEffect(() => { const el = row.current?.children[i] as HTMLElement | undefined; const r = row.current; if (el && r) r.scrollTo({ left: el.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" }); }, [i, reduce]);
  const go = (n: number) => { setPlaying(false); setI((n + STEPS.length) % STEPS.length); };
  const S = STEPS[i] ?? STEPS[0]!;
  return (
    <Section id="process" eyebrow="Step by step" title="The Reuse Process" intro="Eight steps from captured fibres to a finished desk tile.">
      <div className="flex items-center gap-2">
        <Button size="icon" variant="outline" onClick={() => go(i - 1)} aria-label="Previous step"><ChevronLeft /></Button>
        <Button size="icon" variant="outline" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause /> : <Play />}</Button>
        <Button size="icon" variant="outline" onClick={() => go(i + 1)} aria-label="Next step"><ChevronRight /></Button>
        <span className="ml-2 text-sm text-muted-foreground">Step {i + 1} of {STEPS.length}</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><motion.div className="h-full bg-brand" animate={{ width: `${((i + 1) / STEPS.length) * 100}%` }} /></div>
      <div className="mt-3 flex gap-2">{STEPS.map((s, k) => <button key={s.t} onClick={() => go(k)} aria-label={`Go to step ${k + 1}: ${s.t}`} className={cn("h-2.5 rounded-full transition-all", k === i ? "w-6 bg-deep" : "w-2.5 bg-muted-foreground/30")} />)}</div>
      <div ref={row} className="mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 lg:grid lg:grid-cols-4 lg:overflow-visible">
        {STEPS.map((s, k) => (
          <button key={s.t} onClick={() => go(k)} className={cn("w-56 shrink-0 snap-start rounded-2xl border bg-card p-3 text-left transition lg:w-auto", k === i ? "w-72 border-deep shadow-soft lg:w-auto" : "opacity-80 hover:opacity-100")}>
            <StepArt i={k} active={k === i} />
            <p className="mt-2 text-xs font-semibold text-deep">Step {k + 1}</p>
            <h3 className="font-semibold">{s.t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{s.c}</p>
          </button>
        ))}
      </div>
      <Accordion type="single" collapsible className="mt-3 rounded-2xl border bg-card px-4">
        <AccordionItem value="check" className="border-0"><AccordionTrigger>What to check — step {i + 1}: {S.t}</AccordionTrigger><AccordionContent className="text-muted-foreground">{S.check}</AccordionContent></AccordionItem>
      </Accordion>
    </Section>
  );
}

const FLOW = ["Filter collection chamber", "Sealed container", "Clean & dry", "Characterise (fibre type, contamination)", "Composite sample", "Test", "Desk tile / planter"];
const DONTS = ["Do not rinse captured fibres back into the drain.", "Do not put them in compost.", "Do not use them in food-contact items.", "Avoid inhaling dry dust — wear a mask.", "Keep them sealed until processed.", "Follow local waste rules if reuse is not validated."];

export function MaterialFlow() {
  const reduce = useReducedMotion();
  return (
    <Section id="flow" eyebrow="Disposal & recovery" title="How the collected material flows">
      <ol className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
        {FLOW.map((f, k) => (
          <li key={f} className="flex items-center gap-2 lg:contents">
            <motion.span initial={reduce ? false : { opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: k * 0.12 }}
              className={cn("rounded-xl border bg-card px-3 py-2 text-sm font-medium", k === FLOW.length - 1 && "border-leaf bg-mint/50")}>{k + 1}. {f}</motion.span>
            {k < FLOW.length - 1 && <ArrowRight className="hidden h-4 w-4 text-deep lg:block" aria-hidden />}
          </li>
        ))}
      </ol>
      <div className="mt-6 rounded-2xl border border-critical/40 bg-critical/5 p-5">
        <h3 className="flex items-center gap-2 font-semibold text-critical"><Ban className="h-5 w-5" />Do NOT</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">{DONTS.map((d) => <li key={d} className="flex gap-2 text-sm"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-critical" />{d}</li>)}</ul>
      </div>
    </Section>
  );
}
