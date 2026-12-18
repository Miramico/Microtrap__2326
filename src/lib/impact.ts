export interface ImpactInputs {
  households: number;
  washesPerWeek: number;
  syntheticShare: number; // 0-100 %
  gramsPerLoad: number;
  capturePct: number; // 0-100 %
  gramsPerTile: number;
}

/** grams/yr = households × washes/week × 52 × synthetic share × g/load × capture efficiency */
export function computeImpact(i: ImpactInputs) {
  const syntheticLoads = i.households * i.washesPerWeek * 52 * (i.syntheticShare / 100);
  const shedGrams = syntheticLoads * i.gramsPerLoad;
  const capturedGrams = shedGrams * (i.capturePct / 100);
  return {
    syntheticLoads,
    shedGrams,
    capturedGrams,
    capturedKg: capturedGrams / 1000,
    releasedWithGrams: shedGrams - capturedGrams,
    tiles: i.gramsPerTile > 0 ? Math.floor(capturedGrams / i.gramsPerTile) : 0,
  };
}

export const DEFAULT_IMPACT: ImpactInputs = {
  households: 100, washesPerWeek: 4, syntheticShare: 60, gramsPerLoad: 0.1, capturePct: 70, gramsPerTile: 150,
};
