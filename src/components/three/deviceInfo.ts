export type PartId = "washer" | "inlet" | "flow" | "housing" | "mesh" | "support" | "chamber" | "pressure" | "motor" | "electronics" | "oled" | "turbidity" | "outlet";

export const PARTS: Record<PartId, { name: string; what: string; measures: string; iface: string }> = {
  washer: { name: "Washing machine outlet", what: "Source of laundry wastewater loaded with polyester, nylon & acrylic microfibres.", measures: "—", iface: "Standard outlet hose (no modification to machine)" },
  inlet: { name: "Stage 1 · Inlet", what: "Wastewater with microfibres enters the transparent outer housing.", measures: "Carries the flow to the filter", iface: "Hose fittings + clamps" },
  flow: { name: "Hall-effect flow sensor", what: "Counts pulses from a turbine to compute flow. A drop means the mesh is filling/clogging.", measures: "Flow rate (L/min)", iface: "Digital pulse → ESP32 GPIO interrupt" },
  housing: { name: "Transparent outer housing", what: "Clear cylinder so users can see the captured fibres — visible feedback encourages behaviour change.", measures: "—", iface: "Mechanical, inline between hose and drain" },
  mesh: { name: "Stage 2 · Fine nylon mesh", what: "Reusable mesh cylinder (~50–100 µm) that traps microfibres from the water.", measures: "Load estimated from sensors", iface: "Removable cartridge (not disposable)" },
  support: { name: "Stage 3 · Support layer", what: "Keeps the mesh in shape and maintains flow under pressure.", measures: "—", iface: "Mechanical" },
  chamber: { name: "Stage 4 · Collection chamber", what: "Removable base where brushed fibres collect and dry. Tool-free emptying.", measures: "Collection level (%)", iface: "Level indicator → ESP32" },
  pressure: { name: "Pressure sensor", what: "Back-pressure rises as the mesh clogs.", measures: "Pressure (kPa)", iface: "Analog → ESP32 ADC" },
  motor: { name: "Geared motor + brush", what: "Sweeps the mesh to release trapped fibres down into the collection chamber.", measures: "Motor status", iface: "GPIO → motor driver / transistor" },
  electronics: { name: "ESP32 electronics unit", what: "Samples sensors, computes filter load, classifies NORMAL / CLEAN SOON / FILTER FULL, drives LEDs, buzzer & OLED. Optional microSD / Wi-Fi logging.", measures: "All sensor data", iface: "ESP32 dev board, 5V USB supply" },
  oled: { name: "OLED display + LEDs + buzzer", what: "Shows flow, turbidity and status. Green/yellow/red LEDs; buzzer on FILTER FULL.", measures: "Output", iface: "OLED via I2C (SDA/SCL) · LEDs & buzzer via GPIO" },
  turbidity: { name: "Turbidity sensor", what: "Measures cloudiness of outgoing water — proxy for saturation & filtration effectiveness.", measures: "Turbidity (NTU)", iface: "Analog → ESP32 ADC" },
  outlet: { name: "Outlet to drain", what: "Cleaner filtered water flows to the drain.", measures: "—", iface: "Hose fittings + clamps" },
};

export const TOUR: { id: PartId; caption: string; pos: [number, number, number]; target: [number, number, number] }[] = [
  { id: "inlet", caption: "Inlet — wastewater with microfibres enters from the washing machine hose.", pos: [-4, 4.5, 4], target: [-2.5, 3.2, 0] },
  { id: "mesh", caption: "Fine nylon mesh (50–100 µm) traps the fibres. It darkens as the load rises.", pos: [1.5, 3, 3], target: [0, 2.6, 0] },
  { id: "support", caption: "Support layer keeps structure and flow under back-pressure.", pos: [2, 1.6, 2.6], target: [0, 1.1, 0] },
  { id: "chamber", caption: "Removable collection chamber — fibres brushed off the mesh settle here.", pos: [2.4, 0.8, 3], target: [0, 0.5, 0] },
  { id: "pressure", caption: "Sensors: flow on the inlet, pressure on the housing, turbidity on the outlet.", pos: [0.5, 3, 5], target: [0, 2.2, 1] },
  { id: "electronics", caption: "ESP32 unit with OLED, LEDs and buzzer — computes load & state every cycle.", pos: [3.8, 5.6, 3.6], target: [2.6, 4.3, 0] },
  { id: "outlet", caption: "Outlet — cleaner filtered water to the drain.", pos: [5, 2.4, 4], target: [3.8, 1, 0] },
];

export const VIEWS = {
  front: { pos: [0, 3, 11] as [number, number, number], target: [0, 2.2, 0] as [number, number, number] },
  top: { pos: [0, 13, 0.01] as [number, number, number], target: [0, 1, 0] as [number, number, number] },
  side: { pos: [10, 3, 0] as [number, number, number], target: [0, 2.2, 0] as [number, number, number] },
  inside: { pos: [1.4, 2.8, 2.2] as [number, number, number], target: [0, 2.3, 0] as [number, number, number] },
};
export type ViewName = keyof typeof VIEWS;

/** Label / focus anchor for each labelled part (scene coordinates). */
export const ANCHORS: Partial<Record<PartId, [number, number, number]>> = {
  flow: [-3.4, 4.2, 0.4], mesh: [-1.6, 2.9, 1], pressure: [0.4, 2.6, 1.7], support: [-1.6, 1.35, 0.4], chamber: [-1.6, 0.35, 0.7],
  motor: [0, 5.5, 0], electronics: [2.6, 5.25, 0], turbidity: [3.2, 2.2, 0.4], outlet: [5.3, 0.95, 0.7],
  washer: [-6.45, 1.3, 0], inlet: [-4.5, 2.5, 0], housing: [0, 2.5, 0], oled: [2.3, 4.3, 0.7],
};
/** Camera goal that frames a part while keeping the device in view. */
export function focusOn(id: PartId): { pos: [number, number, number]; target: [number, number, number] } {
  const a = ANCHORS[id] ?? [0, 2.2, 0];
  const target: [number, number, number] = [a[0] * 0.6, a[1] * 0.6 + 1, a[2] * 0.6];
  return { target, pos: [target[0] + 2.5, target[1] + 2.2, target[2] + 8.5] };
}
