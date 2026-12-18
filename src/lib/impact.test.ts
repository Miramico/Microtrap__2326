import { describe, expect, it } from "vitest";
import { computeImpact, DEFAULT_IMPACT } from "./impact";

describe("impact estimator", () => {
  it("uses default 0.1 g/load and 70% capture", () => {
    const r = computeImpact(DEFAULT_IMPACT);
    // 100 × 4 × 52 × 0.6 = 12480 loads; × 0.1 g = 1248 g; × 0.7 = 873.6 g
    expect(r.capturedGrams).toBeCloseTo(873.6, 5);
    expect(r.tiles).toBe(5); // 150 g per tile
  });
  it("captures nothing at 0% efficiency", () => {
    expect(computeImpact({ ...DEFAULT_IMPACT, capturePct: 0 }).capturedGrams).toBe(0);
  });
});
