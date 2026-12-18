import { Component, useEffect, useState, type ReactNode } from "react";
import { Box, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SceneSkeleton() {
  return <div className="absolute inset-0 grid place-items-center bg-muted" role="status"><div className="flex flex-col items-center gap-3 text-muted-foreground"><Box className="h-9 w-9 motion-safe:animate-pulse" /><span className="text-sm">Loading device…</span></div></div>;
}

function SceneFallback({ retry }: { retry?: () => void }) {
  return <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted px-6 text-center"><Box className="h-10 w-10 text-deep" /><h2 className="text-lg font-semibold">3D view unavailable</h2><p className="max-w-sm text-sm text-muted-foreground">This browser could not start WebGL. Try another browser or enable hardware acceleration. The simulation controls and readings are still available below.</p>{retry && <Button variant="outline" onClick={retry}><RotateCcw />Try again</Button>}</div>;
}

export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean; attempt: number }> {
  override state = { failed: false, attempt: 0 };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() {
    if (this.state.failed) return <SceneFallback retry={() => this.setState(({ attempt }) => ({ failed: false, attempt: attempt + 1 }))} />;
    return <div key={this.state.attempt} className="absolute inset-0">{this.props.children}</div>;
  }
}

export function WebGLGate({ children }: { children: ReactNode }) {
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2");
      setAvailable(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch { setAvailable(false); }
  }, []);
  if (available === null) return <SceneSkeleton />;
  if (!available) return <SceneFallback />;
  return children;
}