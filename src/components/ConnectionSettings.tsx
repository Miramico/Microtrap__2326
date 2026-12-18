import { useState } from "react";
import { Check, ChevronDown, Copy, Settings2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useSim } from "@/store/simulation";
import { ARDUINO_SKETCH, EXAMPLE_JSON } from "@/lib/esp32";
import { cn } from "@/lib/utils";

function CopyBlock({ code, label }: { code: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="relative">
      <button
        aria-label={`Copy ${label}`}
        onClick={() => { navigator.clipboard?.writeText(code); setDone(true); setTimeout(() => setDone(false), 1500); }}
        className="absolute right-2 top-2 rounded-md bg-card/90 p-1.5 text-foreground shadow-soft hover:bg-card"
      >
        {done ? <Check className="h-4 w-4 text-leaf" /> : <Copy className="h-4 w-4" />}
      </button>
      <pre className="max-h-72 overflow-auto rounded-lg bg-oled p-3 pr-10 font-mono text-[11px] leading-relaxed text-oled-text whitespace-pre-wrap break-all">{code}</pre>
    </div>
  );
}

export function StatusBadge() {
  const { status } = useSim();
  const map = {
    simulated: { t: "Simulated", c: "bg-ocean/12 text-ocean border-ocean/30", d: "bg-ocean" },
    live: { t: "Live", c: "bg-leaf/15 text-deep border-leaf/40", d: "bg-leaf" },
    disconnected: { t: "Disconnected", c: "bg-critical/12 text-critical border-critical/40", d: "bg-critical" },
  }[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold", map.c)} aria-label={`Connection ${map.t}`}>
      <span className={cn("h-1.5 w-1.5 rounded-full", map.d, status !== "simulated" && "animate-pulse")} />
      {map.t}
    </span>
  );
}

export function ConnectionSettings() {
  const { settings, setSettings, status, lastError } = useSim();
  const [draft, setDraft] = useState(settings);
  return (
    <Sheet onOpenChange={(o) => o && setDraft(settings)}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Device connection settings"><Settings2 className="h-5 w-5" /></Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Device connection</SheetTitle>
          <SheetDescription>Use the built-in simulation or poll a real ESP32 on your network.</SheetDescription>
        </SheetHeader>
        <div className="space-y-5 px-4 pb-8">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
            {(["simulation", "live"] as const).map((m) => (
              <button key={m} onClick={() => setDraft({ ...draft, mode: m })}
                className={cn("rounded-lg py-2 text-sm font-semibold transition", draft.mode === m ? "bg-card shadow-soft text-foreground" : "text-muted-foreground")}>
                {m === "simulation" ? "Simulation" : "Live ESP32"}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <Label htmlFor="url">ESP32 HTTP endpoint</Label>
            <Input id="url" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="http://192.168.1.50/data" />
            <Label htmlFor="ws">WebSocket URL (optional)</Label>
            <Input id="ws" value={draft.wsUrl} onChange={(e) => setDraft({ ...draft, wsUrl: e.target.value })} placeholder="ws://192.168.1.50:81" />
            <p className="text-xs text-muted-foreground">Polled every 1.5 s. If unreachable (network/CORS), the app shows <b>Disconnected</b> and keeps running on simulation.</p>
          </div>
          <div className="flex items-center justify-between rounded-xl border p-3">
            <span className="text-sm">Status</span><StatusBadge />
          </div>
          {status === "disconnected" && lastError && <p className="text-xs text-critical">Last error: {lastError}. Tip: open the page over http (not https) and ensure the ESP32 sends an Access-Control-Allow-Origin header.</p>}
          <Button className="w-full" onClick={() => setSettings(draft)}>Save & apply</Button>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold">Expected JSON schema</h4>
            <CopyBlock code={EXAMPLE_JSON} label="JSON example" />
          </div>
          <Collapsible>
            <CollapsibleTrigger className="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm font-semibold">
              ESP32 setup guide <ChevronDown className="h-4 w-4" />
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-3 space-y-2 text-sm text-muted-foreground">
              <ol className="list-decimal space-y-1 pl-5">
                <li>Install the ESP32 board package in Arduino IDE.</li>
                <li>Paste the sketch, set your Wi-Fi SSID/password, upload.</li>
                <li>Read the IP from Serial Monitor and enter <code>http://IP/data</code> above.</li>
              </ol>
              <CopyBlock code={ARDUINO_SKETCH} label="Arduino sketch" />
            </CollapsibleContent>
          </Collapsible>
        </div>
      </SheetContent>
    </Sheet>
  );
}
