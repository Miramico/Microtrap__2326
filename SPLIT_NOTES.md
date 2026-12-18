# Microtrap: Dashboard + 3D Live Demo (split from microtrap-main.zip)

This folder combines the **Dashboard** (`/`) and **3D Live Demo** (`/demo`) pages,
with the shared files they need (app shell, navigation, simulation store, UI
primitives, libraries, build config). Navigation between these two pages works
normally.

Pages left out of this copy: How It Works, Reuse & Upcycle.

Notes:
- Page code is unchanged from the original project.
- The route tree (`src/routeTree.gen.ts`) lists only these two routes.
- Any link to How It Works or Reuse & Upcycle will show the 404 page in this
  standalone copy. Add those pages back to restore them.
- Run `npm install --legacy-peer-deps` (plain `npm install` fails on the
  original project's lockfile) or `bun install`, then `npm run dev`.
