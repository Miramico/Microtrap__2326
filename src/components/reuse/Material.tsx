import { useEffect, useRef, useState } from "react";
import { Feather, Layers, Recycle, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Section } from "@/components/howitworks/shared";
import { cn } from "@/lib/utils";
import { drawSpeckle } from "./tileInfo";

const PROPS = [
  { icon: Feather, t: "Lightweight but strong", p: "Target: survives daily desk use" },
  { icon: Layers, t: "Textured natural finish", p: "Target: even speckle, smooth to touch" },
  { icon: Recycle, t: "Made from recycled microfibres", p: "Target: high fibre share by weight" },
  { icon: ShieldCheck, t: "Durable & long-lasting", p: "Target: no visible shedding over time" },
];
const TESTS = [
  ["Flexural strength", "3-point bend on small bars", "Holds expected desk loads without cracking"],
  ["Water absorption", "Weigh before/after 24 h soak", "Low mass gain; no swelling"],
  ["Fibre shedding / abrasion", "Rub test, then inspect cloth and rinse water", "No loose fibres released"],
  ["Binder cure", "Hardness and tack check over time", "Fully cured within the planned time"],
  ["Planter water-tightness", "Fill insert, leave 24 h on paper", "No leaks or damp marks"],
];

export function MaterialSection() {
  const swatch = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (swatch.current) drawSpeckle(swatch.current, 256); }, []);
  return (
    <Section id="material" eyebrow="The material" title="Recycled-microfibre composite" intro="Target properties for the tile. None of these are measured results yet.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_180px]">
        {PROPS.map(({ icon: Icon, t, p }) => (
          <div key={t} className="rounded-2xl border bg-card p-4">
            <div className="flex items-start justify-between"><Icon className="h-6 w-6 text-deep" /><Badge variant="outline" className="border-warn text-[10px] text-warn">To be tested</Badge></div>
            <h3 className="mt-3 font-semibold">{t}</h3>
            <p className="mt-1 text-xs text-muted-foreground"><span className="font-semibold">Target property · </span>{p.replace("Target: ", "")}</p>
          </div>
        ))}
        <figure className="rounded-2xl border bg-card p-3"><canvas ref={swatch} className="aspect-square w-full rounded-lg" aria-label="Speckled composite texture swatch" /><figcaption className="mt-2 text-xs text-muted-foreground">Speckle swatch (illustration)</figcaption></figure>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Planned test</TableHead><TableHead>Method</TableHead><TableHead>Acceptance idea</TableHead></TableRow></TableHeader>
          <TableBody>{TESTS.map(([a, b, c]) => <TableRow key={a}><TableCell className="font-medium">{a}</TableCell><TableCell>{b}</TableCell><TableCell className="text-muted-foreground">{c}</TableCell></TableRow>)}</TableBody>
        </Table>
      </div>
    </Section>
  );
}

const LAYERS = [
  { id: "plant", label: "Plant", y: 10 },
  { id: "lining", label: "Waterproof lining", y: 70 },
  { id: "insert", label: "Planter insert", y: 115 },
  { id: "tile", label: "Composite desk tile", y: 185 },
] as const;

export function Structure() {
  const [hl, setHl] = useState<string | null>(null);
  const cls = (id: string) => cn("transition-opacity", hl && hl !== id && "opacity-30");
  return (
    <Section id="structure" eyebrow="Product structure" title="What it is made of">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border bg-card p-4">
          <svg viewBox="0 0 360 240" className="w-full" role="img" aria-label="Exploded view of the desk tile">
            <g className={cls("plant")}><path d="M200 60 q-18 -30 0 -48 q18 18 0 48 M200 60 q-30 -14 -34 -36 q22 4 34 36 M200 60 q30 -14 34 -36 q-22 4 -34 36" className="fill-leaf" /></g>
            <g className={cls("lining")}><rect x="172" y="70" width="56" height="34" rx="4" className="fill-teal/40 stroke-teal" strokeWidth="2" /></g>
            <g className={cls("insert")}><rect x="164" y="115" width="72" height="46" rx="8" className="fill-card stroke-muted-foreground" strokeWidth="2" /></g>
            <g className={cls("tile")}><rect x="30" y="185" width="300" height="34" rx="8" className="fill-muted-foreground/50 stroke-foreground/40" strokeWidth="2" /><rect x="46" y="185" width="12" height="8" className="fill-foreground/60" /><rect x="164" y="185" width="72" height="6" className="fill-foreground/60" /></g>
            {LAYERS.map((l) => (
              <g key={l.id} onMouseEnter={() => setHl(l.id)} onMouseLeave={() => setHl(null)} onClick={() => setHl(hl === l.id ? null : l.id)} className="cursor-pointer">
                <line x1="250" x2="290" y1={l.y + 18} y2={l.y + 18} className="stroke-deep" strokeDasharray="3 3" />
                <text x="294" y={l.y + 22} className="fill-foreground text-[10px] font-semibold">{l.label}</text>
              </g>
            ))}
          </svg>
          <div className="mt-2 flex flex-wrap gap-1.5">{LAYERS.map((l) => <button key={l.id} onClick={() => setHl(hl === l.id ? null : l.id)} className={cn("rounded-full border px-2 py-0.5 text-xs", hl === l.id && "bg-deep text-primary-foreground")}>{l.label}</button>)}</div>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <h3 className="font-semibold">Dimensions (approx.)</h3>
          <p className="mt-3 text-xs font-semibold text-muted-foreground">Top view</p>
          <svg viewBox="0 0 260 170" className="w-full" aria-label="Top view, 25 by 15 centimetres">
            <rect x="10" y="10" width="220" height="132" rx="8" className="fill-muted stroke-foreground/50" strokeWidth="2" />
            <rect x="22" y="22" width="12" height="108" className="fill-foreground/50" /><rect x="50" y="122" width="110" height="8" rx="4" className="fill-foreground/50" /><rect x="160" y="30" width="60" height="60" rx="8" className="fill-card stroke-deep" strokeWidth="2" />
            <line x1="10" x2="230" y1="158" y2="158" className="stroke-deep" /><text x="120" y="168" textAnchor="middle" className="fill-deep text-[10px] font-bold">25 cm</text>
            <line x1="245" x2="245" y1="10" y2="142" className="stroke-deep" /><text x="252" y="80" className="fill-deep text-[10px] font-bold" transform="rotate(90 252 80)">15 cm</text>
          </svg>
          <p className="mt-3 text-xs font-semibold text-muted-foreground">Side view</p>
          <svg viewBox="0 0 260 50" className="w-full" aria-label="Side view, 2.5 centimetres thick">
            <rect x="10" y="20" width="220" height="18" rx="4" className="fill-muted stroke-foreground/50" strokeWidth="2" />
            <line x1="245" x2="245" y1="20" y2="38" className="stroke-deep" /><text x="200" y="14" className="fill-deep text-[10px] font-bold">2.5 cm</text>
          </svg>
        </div>
      </div>
    </Section>
  );
}
