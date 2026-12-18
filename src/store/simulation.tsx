import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BASE_FLOW, BASE_PRESSURE, BASE_TURB, MAX_PRESSURE, classify, clamp, computeFilterLoad, fetchReading, parseReading,
  type FilterState, type Reading,
} from "@/lib/esp32";

export type Mode = "simulation" | "live";
export type ConnStatus = "simulated" | "live" | "disconnected";
export type Severity = "info" | "warning" | "critical";

export interface HistoryPoint { t: number; label: string; flow: number; turbidity: number; pressure: number; load: number }
export interface LogEvent { id: number; time: number; type: string; message: string; severity: Severity }
export interface Insight { id: string; message: string; severity: Severity }
export interface CycleRecord { cycle: string; grams: number }
export interface Settings { mode: Mode; url: string; wsUrl: string }
export interface Overrides { flow: number | null; turbidity: number | null; pressure: number | null }

interface Ctx {
  reading: Reading;
  history: HistoryPoint[];
  events: LogEvent[];
  insights: Insight[];
  cycles: CycleRecord[];
  washing: boolean;
  washProgress: number;
  speed: number;
  autoClean: boolean;
  fault: boolean;
  totalGrams: number;
  cycleCount: number;
  overrides: Overrides;
  settings: Settings;
  status: ConnStatus;
  lastError: string | null;
  startWash: () => void;
  stopWash: () => void;
  runCleaning: () => void;
  emptyChamber: () => void;
  injectFault: () => void;
  reset: () => void;
  setSpeed: (n: number) => void;
  setAutoClean: (b: boolean) => void;
  setOverride: (k: keyof Overrides, v: number | null) => void;
  setClogging: (pct: number) => void;
  setSettings: (s: Settings) => void;
}

const SimCtx = createContext<Ctx | null>(null);
const WASH_SECONDS = 120;
const CLEAN_SECONDS = 6;
const SETTINGS_KEY = "hydrofiber.settings";

const fmt = (t: number) => new Date(t).toLocaleTimeString([], { hour12: false, minute: "2-digit", second: "2-digit" });

interface Engine {
  fouling: number; collection: number; washing: boolean; washT: number; cleaningT: number;
  grams: number; cycleGrams: number; cycleCount: number; fault: boolean; lastState: FilterState;
  reading: Reading; history: HistoryPoint[]; events: LogEvent[]; cycles: CycleRecord[]; evtId: number;
  autoTriggered: boolean;
}

const initialReading = (): Reading => ({
  flow: 0, turbidity: BASE_TURB, pressure: BASE_PRESSURE, filterLoad: 0, state: "IDLE",
  brushActive: false, collectionLevel: 12, timestamp: 0,
});

const seedCycles = (): CycleRecord[] => [
  { cycle: "C1", grams: 0.42 }, { cycle: "C2", grams: 0.55 }, { cycle: "C3", grams: 0.38 },
  { cycle: "C4", grams: 0.61 }, { cycle: "C5", grams: 0.47 },
];

function newEngine(): Engine {
  return {
    fouling: 8, collection: 12, washing: false, washT: 0, cleaningT: 0, grams: 2.43, cycleGrams: 0,
    cycleCount: 5, fault: false, lastState: "IDLE", reading: initialReading(), history: [], events: [],
    cycles: seedCycles(), evtId: 1, autoTriggered: false,
  };
}

export function SimulationProvider({ children }: { children: ReactNode }) {
  const eng = useRef<Engine>(newEngine());
  const [, force] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [autoClean, setAutoClean] = useState(true);
  const [overrides, setOverrides] = useState<Overrides>({ flow: null, turbidity: null, pressure: null });
  const [settings, setSettingsState] = useState<Settings>({ mode: "simulation", url: "http://192.168.1.50/data", wsUrl: "" });
  const [status, setStatus] = useState<ConnStatus>("simulated");
  const [lastError, setLastError] = useState<string | null>(null);
  const liveReading = useRef<Reading | null>(null);
  const opts = useRef({ speed, autoClean, overrides });
  opts.current = { speed, autoClean, overrides };

  useEffect(() => {
    try {
      const s = localStorage.getItem(SETTINGS_KEY);
      if (s) setSettingsState((p) => ({ ...p, ...JSON.parse(s) }));
    } catch { /* ignore */ }
  }, []);

  const log = useCallback((type: string, message: string, severity: Severity = "info") => {
    const e = eng.current;
    e.events = [{ id: e.evtId++, time: Date.now(), type, message, severity }, ...e.events].slice(0, 40);
  }, []);

  // Live ESP32 polling / websocket
  useEffect(() => {
    if (settings.mode !== "live") { setStatus("simulated"); liveReading.current = null; return; }
    let alive = true;
    let ws: WebSocket | null = null;
    const ok = (r: Reading) => { liveReading.current = r; setStatus("live"); setLastError(null); };
    const fail = (msg: string) => { liveReading.current = null; setStatus("disconnected"); setLastError(msg); };
    if (settings.wsUrl) {
      try {
        ws = new WebSocket(settings.wsUrl);
        ws.onmessage = (m) => { try { const r = parseReading(JSON.parse(m.data)); if (r) ok(r); } catch { fail("Bad WebSocket JSON"); } };
        ws.onerror = () => fail("WebSocket error");
        ws.onclose = () => alive && fail("WebSocket closed");
      } catch { fail("Invalid WebSocket URL"); }
    }
    const poll = async () => {
      if (ws && ws.readyState === WebSocket.OPEN) return;
      const ctrl = new AbortController();
      const to = setTimeout(() => ctrl.abort(), 1500);
      try { const r = await fetchReading(settings.url, ctrl.signal); if (alive) ok(r); }
      catch (err) { if (alive) fail(err instanceof Error ? (err.name === "AbortError" ? "Timeout" : err.message.includes("fetch") ? "Network/CORS error" : err.message) : "Error"); }
      finally { clearTimeout(to); }
    };
    poll();
    const id = setInterval(poll, 1500);
    return () => { alive = false; clearInterval(id); ws?.close(); };
  }, [settings.mode, settings.url, settings.wsUrl]);

  // Simulation loop
  useEffect(() => {
    const id = setInterval(() => {
      const e = eng.current;
      const { speed: sp, autoClean: ac, overrides: ov } = opts.current;
      const dt = 1 * sp;
      const now = Date.now();
      let r: Reading;

      if (liveReading.current) {
        r = { ...liveReading.current };
      } else if (e.fault) {
        r = { ...e.reading }; // frozen: heartbeat lost
      } else {
        if (e.washing) {
          e.washT += dt;
          const add = 0.55 * dt * (0.7 + Math.random() * 0.6);
          e.fouling = clamp(e.fouling + add);
          const g = 0.0042 * dt;
          e.grams += g; e.cycleGrams += g;
          if (e.washT >= WASH_SECONDS) {
            e.washing = false; e.cycleCount += 1;
            e.cycles = [...e.cycles, { cycle: `C${e.cycleCount}`, grams: +e.cycleGrams.toFixed(2) }].slice(-12);
            log("Wash complete", `Cycle ${e.cycleCount} finished · ~${e.cycleGrams.toFixed(2)} g captured (est.)`);
            e.cycleGrams = 0;
          }
        }
        if (e.cleaningT > 0) {
          const step = Math.min(dt, e.cleaningT);
          e.cleaningT -= step;
          const moved = Math.min(e.fouling, 11 * step);
          e.fouling -= moved;
          e.collection = clamp(e.collection + moved * 0.12);
          if (e.cleaningT <= 0) log("Brush cleaning", "Mesh swept — fibres released to collection chamber");
        }
        const f = e.fouling / 100;
        const n = () => Math.random() - 0.5;
        const vFlow = BASE_FLOW * (1 - 0.82 * f) + n() * 0.35;
        const vTurb = BASE_TURB + f * 330 + n() * 10 + (e.cleaningT > 0 ? 40 : 0);
        const vPres = BASE_PRESSURE + (MAX_PRESSURE - BASE_PRESSURE) * f * 0.95 + n() * 0.6;
        const flow = ov.flow ?? vFlow;
        const turbidity = ov.turbidity ?? vTurb;
        const pressure = ov.pressure ?? vPres;
        const load = computeFilterLoad(flow, turbidity, pressure);
        const brush = e.cleaningT > 0;
        const base = classify(load);
        const state: FilterState = brush ? "CLEANING" : !e.washing && load < 40 && ov.flow === null ? "IDLE" : base;
        r = {
          flow: e.washing || ov.flow !== null ? Math.max(0, flow) : 0,
          turbidity: Math.max(0, turbidity), pressure: Math.max(0, e.washing || ov.pressure !== null ? pressure : pressure * 0.4 + 1),
          filterLoad: load, state, brushActive: brush, collectionLevel: e.collection, timestamp: Math.floor(now / 1000),
        };
        if (ac && !brush && load >= 40 && !e.autoTriggered && e.collection < 98) {
          e.autoTriggered = true; e.cleaningT = CLEAN_SECONDS; log("Auto clean", "Load crossed CLEAN SOON — brush cleaning started", "warning");
        }
        if (load < 30) e.autoTriggered = false;
      }

      if (r.state !== e.lastState) {
        if (r.state === "CLEAN SOON") log("Clean soon", `Filter load ${r.filterLoad.toFixed(0)}% — yellow LED`, "warning");
        if (r.state === "FILTER FULL") log("Alert", `FILTER FULL ${r.filterLoad.toFixed(0)}% — red LED + buzzer`, "critical");
        e.lastState = r.state;
      }
      e.reading = r;
      e.history = [...e.history, { t: now, label: fmt(now), flow: +r.flow.toFixed(2), turbidity: +r.turbidity.toFixed(0), pressure: +r.pressure.toFixed(1), load: +r.filterLoad.toFixed(1) }].slice(-60);
      force((x) => x + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [log]);

  const e = eng.current;

  const insights = useMemo<Insight[]>(() => {
    const out: Insight[] = [];
    const h = e.history;
    const r = e.reading;
    if (e.fault) out.push({ id: "hb", message: "Sensor heartbeat lost — readings frozen, check wiring/ESP32 power", severity: "critical" });
    if (status === "disconnected") out.push({ id: "dc", message: "Live ESP32 unreachable — falling back to simulation", severity: "warning" });
    if (h.length > 21) {
      const a = h[h.length - 21], b = h[h.length - 1];
      if (a && b && a.flow > 1) {
        const drop = ((a.flow - b.flow) / a.flow) * 100;
        if (drop > 8) out.push({ id: "fd", message: `Flow dropped ${drop.toFixed(0)}% in 20s — likely clogging`, severity: drop > 25 ? "critical" : "warning" });
      }
      if (a && b && b.pressure - a.pressure > 2.5) out.push({ id: "pr", message: `Pressure rising steadily (+${(b.pressure - a.pressure).toFixed(1)} kPa / 20s)`, severity: "warning" });
    }
    if (r.state === "FILTER FULL") out.push({ id: "ff", message: "Filter full — run brush cleaning now to restore flow", severity: "critical" });
    if (r.collectionLevel > 80) out.push({ id: "cl", message: `Collection chamber ${r.collectionLevel.toFixed(0)}% — empty soon`, severity: r.collectionLevel > 95 ? "critical" : "warning" });
    if (r.turbidity > 250 && !r.brushActive) out.push({ id: "tb", message: "Outgoing turbidity high — mesh near saturation", severity: "warning" });
    if (!out.length) out.push({ id: "ok", message: e.washing ? "All sensors nominal — capture performing as expected" : "System idle — sensors nominal, ready for next wash", severity: "info" });
    return out;
  }, [e.history, e.reading, e.fault, e.washing, status]);

  const api = useMemo(() => ({
    startWash: () => { if (!e.washing) { e.washing = true; e.washT = 0; e.cycleGrams = 0; log("Wash started", "Wastewater flowing through inline filter"); } },
    stopWash: () => { if (e.washing) { e.washing = false; log("Wash stopped", "Cycle stopped by user"); } },
    runCleaning: () => {
      if (e.collection >= 98) { log("Alert", "Collection chamber full — empty before cleaning", "critical"); return; }
      e.cleaningT = CLEAN_SECONDS; log("Brush cleaning", "Manual brush cleaning started — motor ON");
    },
    emptyChamber: () => { e.collection = 0; log("Chamber emptied", "Collection chamber removed & emptied (tool-free)"); },
    injectFault: () => { e.fault = !e.fault; log(e.fault ? "Alert" : "Recovered", e.fault ? "Sensor fault injected — heartbeat lost" : "Sensor heartbeat restored", e.fault ? "critical" : "info"); },
    reset: () => { eng.current = newEngine(); setOverrides({ flow: null, turbidity: null, pressure: null }); setSpeed(1); },
    setClogging: (pct: number) => { e.fouling = clamp(pct); },
  }), [e, log]);

  const setSettings = useCallback((s: Settings) => {
    setSettingsState(s);
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
  }, []);

  const value: Ctx = {
    reading: e.reading, history: e.history, events: e.events, insights, cycles: e.cycles, washing: e.washing,
    washProgress: e.washing ? e.washT / WASH_SECONDS : 0, speed, autoClean, fault: e.fault, totalGrams: e.grams,
    cycleCount: e.cycleCount, overrides, settings, status, lastError,
    ...api, setSpeed, setAutoClean,
    setOverride: (k, v) => setOverrides((o) => ({ ...o, [k]: v })),
    setSettings,
  };
  return <SimCtx.Provider value={value}>{children}</SimCtx.Provider>;
}

export function useSim() {
  const c = useContext(SimCtx);
  if (!c) throw new Error("useSim must be inside SimulationProvider");
  return c;
}

export const stateMeta: Record<FilterState, { label: string; tone: "leaf" | "warn" | "critical" | "ocean" | "muted"; led: "green" | "yellow" | "red" | "none"; oled: string }> = {
  IDLE: { label: "IDLE", tone: "muted", led: "none", oled: "STANDBY" },
  NORMAL: { label: "NORMAL", tone: "leaf", led: "green", oled: "NORMAL" },
  "CLEAN SOON": { label: "CLEAN SOON", tone: "warn", led: "yellow", oled: "CLEAN SOON" },
  "FILTER FULL": { label: "FILTER FULL", tone: "critical", led: "red", oled: "FILTER FULL!" },
  CLEANING: { label: "CLEANING", tone: "ocean", led: "yellow", oled: "CLEANING..." },
};
