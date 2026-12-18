import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

export const SECTIONS = [
  { id: "problem", label: "Problem" },
  { id: "solution", label: "Solution" },
  { id: "mechanical", label: "Mechanics" },
  { id: "electronics", label: "Electronics" },
  { id: "logic", label: "Logic" },
  { id: "cleaning", label: "Cleaning" },
  { id: "ai", label: "AI" },
  { id: "steps", label: "Steps" },
  { id: "compare", label: "Compare" },
  { id: "components", label: "Parts" },
  { id: "timeline", label: "Timeline" },
  { id: "testing", label: "Testing" },
  { id: "sustainability", label: "Sustainability" },
] as const;

export function MiniNav() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [active, setActive] = useState<string>("");
  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);
  return (
    <div className="sticky top-16 z-30 glass">
      <nav aria-label="Page sections" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2 [scrollbar-width:none]">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`}
            className={cn("shrink-0 rounded-full px-3 py-1 text-xs font-medium text-muted-foreground transition hover:bg-muted",
              active === s.id && "bg-secondary text-secondary-foreground",
              s.id === "sustainability" && "font-semibold text-deep")}>
            {s.label}
          </a>
        ))}
      </nav>
      <motion.div style={{ scaleX }} className="h-0.5 origin-left bg-brand" aria-hidden />
    </div>
  );
}

export function Section({ id, eyebrow, title, intro, children, className }: { id: string; eyebrow: string; title: string; intro?: ReactNode; children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.section id={id} className={cn("scroll-mt-32 py-12 sm:py-16", className)}
      initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.5 }}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-deep">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h2>
      {intro && <div className="mt-3 max-w-3xl text-muted-foreground">{intro}</div>}
      <div className="mt-8">{children}</div>
    </motion.section>
  );
}
