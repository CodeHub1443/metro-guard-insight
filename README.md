# TDI Metro Security Intelligence — Command Center

A security command center for metro rail stations, built by TDI.

<!-- TODO: add docs/screenshot.png (1440x900) -->

> **Demo · simulated data.** Figures, names, orders and events in this app are simulated. Brand names are illustrative and are not client data.

## Design notes

- Live operations view for station security.
- 3D digital twin (react-three-fiber) of the station environment.
- Camera wall, event stream and evidence review as separate, focused routes.
- Analytics for trends across stations and time.

## Stack

TanStack Start (React, SSR) · TypeScript · Tailwind CSS · Radix UI · three.js / react-three-fiber · Recharts. Deploys to Vercel through Nitro.

## Run locally

```bash
bun install
bun run dev      # development server
bun run build    # production build to .vercel/output
```

## Structure

- `src/routes/`: analytics, cameras, digital-twin, events, evidence, index, live-operations
- `src/components/`: UI and views
- `src/server.ts`: SSR entry with error handling

---

Built by **Tanvir Tabassum** · [TDI (The Data Island)](https://www.thedataisland.com/) · [tanvir.cc](https://tanvir.cc)
All rights reserved.
