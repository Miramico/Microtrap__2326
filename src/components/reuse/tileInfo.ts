/** Browser-safe shared data for the desk-tile scene and its page panels (no three.js imports). */
export type CalloutId = "phone" | "pen" | "planter" | "plant" | "lining" | "tile";
export type TileView = "front" | "top" | "side" | "threeQuarter";

export const CALLOUTS: Record<CalloutId, { title: string; text: string }> = {
  phone: { title: "Phone stand slot", text: "A recessed channel on the left holds a phone upright at a comfortable viewing angle." },
  pen: { title: "Pen slot", text: "A long, narrow groove along the front edge keeps a pen or stylus within reach." },
  planter: { title: "Removable planter insert", text: "A separate ceramic or bioplastic pot sits in a square socket, so it can be lifted out for watering or replaced." },
  plant: { title: "Plant", text: "A small succulent needs little water, which suits a desk and keeps moisture away from the tile." },
  lining: { title: "Waterproof lining (inside planter)", text: "A sealed lining keeps water inside the planter so it never touches the fibre composite. It must be tested for leaks." },
  tile: { title: "Composite desk tile (from recycled microfibres)", text: "Captured microfibres bound with a plant-based resin and pressed into a 25 × 15 × 2.5 cm tile (approx.). Strength and fibre retention still need testing." },
};

export const TILE_VIEWS: Record<TileView, { label: string; pos: [number, number, number] }> = {
  front: { label: "Front", pos: [0, 1.5, 4.4] },
  top: { label: "Top", pos: [0, 5, 0.01] },
  side: { label: "Side", pos: [4.6, 1.1, 0] },
  threeQuarter: { label: "3/4", pos: [3.1, 2.6, 3.4] },
};

/** Grey-brown recycled-fibre speckle drawn on a 2D canvas. */
export function drawSpeckle(c: HTMLCanvasElement, size = 512, seed = 7) {
  c.width = size; c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = "#8d8780"; g.fillRect(0, 0, size, size);
  const flecks = ["#6b655f", "#a9a39b", "#5b6b7d", "#7a5f4a", "#c4beb5", "#4a4f57", "#8a9bb0"];
  for (let i = 0; i < size * 14; i++) {
    g.fillStyle = flecks[Math.floor(rnd() * flecks.length)] ?? "#777";
    g.globalAlpha = 0.35 + rnd() * 0.6;
    const x = rnd() * size, y = rnd() * size, l = 1 + rnd() * 5, a = rnd() * Math.PI;
    g.save(); g.translate(x, y); g.rotate(a); g.fillRect(0, 0, l, 1 + rnd()); g.restore();
  }
  g.globalAlpha = 1;
  return c;
}
