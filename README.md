# Microtrap

Build a polished, highly interactive multi-page website (React + TypeScript + Tailwind + shadcn/ui, react-router) for the college project "HYDROFIBER AI × MICRO TRAP — Intelligent Microfibre Capture, Monitoring & Reuse System". Tagline: "Capture the Fibres. Recover the Material. Reuse the Resource." Team: Harmonic Four — Noor Afshar, Madeeha Yamen, Harshit A., Vaibhav Vijaykumar Shinde. 2nd Year Electronics & Communication Engineering (ECE), Government SKSJTI, Bengaluru, Karnataka. Show this in the footer and an About/credits strip.

DESIGN: Light, clean blue-green theme (water + leaf). Soft white/mint backgrounds, aqua/teal/ocean-blue primaries (#0EA5E9, #14B8A6, #0F766E), leaf-green accent (#22C55E), amber for warning, red for critical. Rounded cards, soft shadows, subtle gradients, smooth framer-motion transitions, a water-drop + leaf logo. Fully responsive and mobile-first (many users will view on phones); sticky top nav that collapses to a hamburger on mobile. Friendly modern font (Inter / Poppins).

NAVIGATION (4 pages): 1) Dashboard (home "/"), 2) How It Works ("/how-it-works"), 3) 3D Live Demo ("/demo"), 4) Reuse & Upcycle ("/reuse"). All pages share ONE global simulated-data store (React context) so that the dashboard and the 3D demo always show the same readings.

=== THE MERGED SYSTEM (use these facts exactly) ===
Synthetic laundry (polyester, nylon, acrylic) sheds thousands to millions of microfibres per load; they pass through washing machines and municipal treatment into rivers, oceans, soil and the food chain. Our system is a low-cost retrofit installed in-line between the washing machine outlet hose and the drain. No modification to the machine. Reusable, not disposable cartridges.
Mechanical path: Stage 1 Inlet (wastewater with microfibres enters transparent outer housing) → Stage 2 Fine nylon mesh filter cylinder (~50–100 micron) traps fibres → Stage 3 Support layer (keeps flow and structure) → Stage 4 Removable collection chamber at the base (tool-free emptying) → Outlet (cleaner filtered water to drain).
Automated cleaning (from HydroFiber AI): a geared motor drives a brush that sweeps the mesh and releases trapped fibres down into the collection chamber, where they are collected and dried. Cleaning is triggered when the filter reaches CLEAN SOON / when clogging is detected, and the status shows "Cleaning in progress".
Electronics: ESP32 microcontroller reads: hall-effect FLOW sensor (L/min — a drop means filling/clogging), TURBIDITY sensor (NTU, outgoing water, proxy for saturation/filtration effectiveness), PRESSURE sensor (back-pressure from mesh clogging, in kPa). Outputs: OLED display (flow, turbidity, status), green/yellow/red LEDs, buzzer on FILTER FULL, optional microSD / Wi-Fi dashboard logging. Also a collection-level indicator and motor/brush status. AI-assisted monitoring: trend and anomaly detection on sensor data (e.g. clogging pattern, reduced flow, sensor stopped sending data). IMPORTANT HONESTY NOTE to display: AI assists with anomaly detection and insights — it does NOT directly measure fibre concentration.
Filter-state logic: ESP32 samples the three sensors → computes a combined filter-load estimate → classifies NORMAL (green LED) / CLEAN SOON (yellow LED) / FILTER FULL (red LED + buzzer) → updates OLED, LEDs, buzzer, optional log → loops every sample cycle. Suggested simulated formula: filterLoad% = 0.4*flowDropPct + 0.3*pressureNormPct + 0.3*turbidityNormPct; <40 NORMAL, 40–75 CLEAN SOON, >75 FILTER FULL.
Components list: ESP32 dev board, hall-effect flow sensor, turbidity sensor, pressure sensor, I2C OLED, green/yellow/red LEDs, buzzer, geared motor + brush, transparent outer housing, fine mesh cylinder (50–100 µm), support layer + removable collection chamber, hose fittings/clamps, 5V supply/USB adapter, wiring/PCB, enclosure.
Existing work comparison (table): Guppyfriend-style laundry bags, Cora Ball-style balls, Filtrol-style installed filters, municipal wastewater upgrades — and their limits. Gap: none combine physical capture + real-time sensor monitoring + automated cleaning + material recovery/reuse; ours does.
Skills: embedded C/C++ (Arduino framework), circuit design, signal smoothing & thresholds, plumbing/mechanical assembly, optional 3D printing, optional IoT, testing & calibration.
Timeline (~5–6 weeks part-time): Planning & design 1 wk; Procurement 3–5 days; Mechanical build 1 wk; Electronics & firmware 1.5–2 wks; Integration & testing 1 wk; Documentation & refinement 3–5 days.
Impact: less microplastic pollution, cleaner water bodies, healthier aquatic life, low-cost reusable design, behavioural change through visible feedback. Future: data-driven awareness, scaling to laundromats/hostels/industrial laundries, policy support, smart-home/phone app reminders. Add a clear caveat: potential benefits depend on prototype performance, testing and successful material evaluation.

=== PAGE 1: DASHBOARD ("/") ===
Looks like a real IoT control dashboard. Contains:
- Top status banner with big state chip NORMAL / CLEAN SOON / FILTER FULL / CLEANING (animated colour, pulsing for full) plus a virtual device strip showing the OLED text, the 3 LEDs (lit correctly) and the buzzer (animated when full).
- KPI cards with animated numbers and sparklines: Flow rate (L/min), Turbidity (NTU), Back-pressure (kPa), Filter load (%), Collection chamber level (%), Total fibre captured (estimated grams, labelled "estimated"), Wash cycles completed, Brush motor status.
- Radial gauge for filter load with colour zones (green/yellow/red) and threshold markers.
- Live line charts (recharts) of flow, turbidity, pressure over the last ~60 seconds, auto-updating every second, with threshold lines.
- AI Insights panel: anomaly alerts generated from the simulated data (e.g. "Flow dropped 32% in 20s — likely clogging", "Pressure rising steadily", "Sensor heartbeat lost"), severity badges, and a small "AI-assisted — not direct fibre measurement" note.
- Event log table (timestamped: wash started, clean soon, brush cleaning, chamber emptied, alert).
- Wash-cycle history bar chart (fibre captured per cycle).
- Control panel buttons: Start wash cycle, Stop, Run brush cleaning now, Empty collection chamber, Inject fault (simulate sensor failure), Reset, plus a speed slider (1x/2x/5x) and manual sliders to override flow/turbidity/pressure for demos.
- Simulation engine (shared context): during a wash cycle, fibres accumulate, flow gradually drops, turbidity and pressure rise with noise; when load crosses 40 it becomes CLEAN SOON and auto-clean can trigger (toggle "Auto brush cleaning"); brush cleaning lowers load and fills collection chamber; at >75 FILTER FULL with buzzer; emptying the chamber resets it. Idle state when no wash is running.
- "Device connection" drawer/settings (gear icon): mode toggle Simulation / Live ESP32. In Live mode the user enters the ESP32 URL (e.g. http://192.168.1.50/data) and the app polls it every 1–2 s (also support an optional WebSocket URL), with CORS/error handling and automatic fallback to simulation with a visible "Disconnected" badge. Document the expected JSON schema in the UI with a copyable example: {"flow":8.4,"turbidity":120,"pressure":14.2,"filterLoad":38,"state":"NORMAL","brushActive":false,"collectionLevel":22,"timestamp":1710000000}. Also include a copyable minimal Arduino/ESP32 sketch snippet (WiFi + WebServer returning that JSON with CORS header) in a collapsible "ESP32 setup guide". Persist the settings in localStorage. Show connection status badge (Simulated / Live / Disconnected) in the nav on every page.

=== PAGE 2: HOW IT WORKS ("/how-it-works") ===
A scroll-driven storytelling page with animated sections (framer-motion, sticky progress indicator):
1. Hero: project name, tagline, team and department.
2. The Problem: 4 numbered points with animated icons and a "microfibres in the wash" animated particle illustration.
3. Our Solution: one integrated system — Capture → Monitor → Clean → Recover → Reuse (animated pipeline).
4. Interactive circular-economy workflow ring with 5 clickable nodes (Capture, Monitor, Clean, Recover, Reuse) that reveal a description each.
5. Step-by-step "How it works" — 6 steps (Water input, Microfibre capture, Monitoring, Automated cleaning, Material recovery, Reuse investigation) as a horizontal stepper/timeline with animated SVG per step, tabs for the mechanical path and electronics.
6. Interactive block diagram (SVG): washing machine → filter chamber → drain, ESP32 with flow/turbidity/pressure inputs and OLED/LED/buzzer/microSD-WiFi outputs; hovering a block explains it.
7. Interactive filter-state decision flowchart with a slider that simulates sensor inputs and highlights NORMAL / CLEAN SOON / FILTER FULL.
8. Components table (searchable/filterable by category) and Skills required.
9. Existing work vs ours comparison table highlighting the gap.
10. Project timeline (Gantt-style animated bars, ~5–6 weeks).
11. Impact & Future outcomes cards, with the honest caveat note.
12. Call-to-action buttons to the Demo and Dashboard.

=== PAGE 3: 3D LIVE DEMO ("/demo") ===
Use three.js with @react-three/fiber and @react-three/drei (OrbitControls for full 360° rotate/zoom/pan, Html labels, Environment, ContactShadows). Build the whole device procedurally in code (no external model files): washing machine outlet hose → inline transparent cylindrical housing → inner fine nylon mesh cylinder (wireframe/grid look) → support layer → removable collection chamber at the base → outlet hose to drain. Mounted on top: electronics unit box with ESP32 board, small OLED screen (render live text on it), 3 LEDs, buzzer; geared motor with a rotating brush that sweeps the mesh during cleaning. Sensors placed visibly: flow sensor on the inlet/outlet, turbidity sensor on the outlet, pressure sensor on the chamber.
- Animated water: flowing particle system / animated tube along the pipe path, speed tied to the flow rate from the shared store; water colour gets cloudier with turbidity; coloured microfibre particles in the inlet water that get trapped on the mesh (mesh gradually changes colour/density with filter load) and fall into the collection chamber when the brush cleans; the chamber fill level rises visually.
- Floating glass-style labels (Html) on every component with live readings: flow L/min, turbidity NTU, pressure kPa, filter load %, collection level %, motor status; labels pulse by state colour. Clicking a component opens a side info panel (what it is, what it measures, pin/interface e.g. I2C for OLED).
- Controls panel (collapsible bottom sheet on mobile): Start/Stop wash cycle, Run brush cleaning, Empty chamber, Auto-rotate 360° toggle, Reset camera, view presets (Front, Top, Side, Inside-cutaway), "Exploded view" toggle with smooth animation separating the parts, Slow-motion/speed slider, Show/Hide labels, Wireframe/X-ray toggle for housing, quality toggle (low/high particles for phones). Manual sliders for clogging level to see all states.
- LEDs and buzzer in the 3D model reflect state (green/yellow/red, buzzer vibration ring when FILTER FULL), and the 3D OLED shows NORMAL / CLEAN SOON / FILTER FULL.
- Include a mini live chart strip and the state chip under the canvas. Add a guided "Tour" mode that automatically moves the camera through each stage (Inlet → Mesh → Support → Collection → Sensors → Electronics → Outlet) with a caption. Handle WebGL loading state with a skeleton and a graceful fallback message. Keep it performant on mobile (instancing, capped particle counts).

=== PAGE 4: REUSE & UPCYCLE ("/reuse") ===
Explains how the collected microfibre waste is reused, centred on the Desk Tile with Removable Planter concept (title: "From Waste to Wellness — Microfibre to Desk Tile with Removable Planter", subtitle "Cleaner oceans. Greener spaces. A circular solution for a sustainable tomorrow.").
- Hero showing a 3D (react-three-fiber, rotatable 360°) or beautifully illustrated model of the desk tile: a speckled grey-brown composite rectangular tile with a phone-stand slot, a pen slot, and a removable square white ceramic/bioplastic planter insert holding a small succulent. Dimensions approx 25 cm × 15 cm × 2.5 cm. Callouts: phone stand slot, pen slot, removable planter insert, desk tile made from recycled microfibres. Include an exploded-view toggle (planter insert, plant, waterproof lining, composite tile).
- Interactive 8-step Reuse Process stepper with animated illustrations: 1 Collect microfibres (fibres captured in the filter's collection chamber), 2 Clean & dry (remove dirt/large particles, rinse, dry), 3 Prepare composite (mix microfibres with eco-friendly binder e.g. plant-based resin), 4 Mould & press (mould, compress with heat and pressure), 5 Create planter insert (separate waterproof ceramic/bioplastic insert), 6 Assemble (fit planter into tile, finishing touches slots and edges), 7 Final product, 8 Use & enjoy. Include a play/auto-advance control and a progress bar.
- "The Material" card: lightweight but strong, textured natural finish, made from recycled microfibres, durable & long-lasting — with a speckle texture swatch.
- Disposal / recovery pathway diagram (collection chamber → drying → material evaluation → composite desk tile) plus an interactive "Waste calculator": the user enters wash loads per week and the page shows an ESTIMATED grams of fibre captured per month/year and how many desk tiles that could make (use clearly-labelled illustrative assumptions in editable inputs, not claims).
- "Why It Matters" section: reduces microfibre pollution in water bodies, gives waste a second life, brings greenery to workspace, "Simple idea. Real impact. Small changes. Big impact."
- Prominent honest disclaimer: "Conceptual reuse proposal — material strength, fibre retention, durability and safety must be evaluated before practical use." Also give safe-handling notes (dry fibres, binder choice, avoid inhaling dust).
- Footer band: CIRCULAR · SUSTAINABLE · FUTURE READY.

GENERAL: Use lucide-react icons, accessible contrast, aria labels, reduced-motion support, lazy-load the heavy 3D pages (React.lazy/Suspense), 404 page, SEO titles per page. Use placeholder-free real content from above. Keep code organised (src/pages, src/components, src/store/simulation.tsx, src/lib/esp32.ts, src/components/three/*). Make everything work without a backend. After building, make sure there are no console errors, the navigation works, and the 3D scene renders on both desktop and mobile.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://microtrap.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9c160a41-e666-410a-9d14-53c162d7e40f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
