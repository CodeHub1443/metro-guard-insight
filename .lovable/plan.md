# TDI Metro Intelligence — DMTCL Security Command Center

A cinematic, dark command-and-control web application built as a **live sales demonstration** for a senior DMTCL security decision-maker. Two visual anchors: an interactive 3D **Digital Twin** of a metro station and an **AI Context & Reasoning** panel. Everything serves one story — the unattended black backpack on Platform 2, CAM-041, 21:34:08.

## Demo Mode — the core experience

A prominent **RUN SECURITY SCENARIO** control sits on the Overview. Activating it runs a deterministic, replayable 10–15 second cinematic sequence driven by a single scripted state machine (`src/demo/scenario.ts`) so every step is reliable in front of an audience:

1. Person enters monitored zone (twin actor + CAM-041 feed overlay)
2. Backpack placed
3. Person walks away
4. Object remains stationary (persistence counter ticks)
5. Object persistence detected
6. Associated person no longer in proximity
7. Suspicious-object condition confirmed
8. Exact location resolved: Platform 2 / CAM-041
9. Digital Twin flies to the incident location
10. CAM-041 becomes the selected camera
11. AI Context & Reasoning rows reveal progressively
12. Mobile security alert slides in
13. Response status changes to NOTIFIED
14. Final frame reads SEE → UNDERSTAND → LOCATE → ALERT → RESPOND

Controls: run, replay, skip-to-end. No randomness, no network dependency, no timing that can desync from the UI.


## Design system

- Deep navy/charcoal surfaces, subtle glass and brushed-metal panels, hairline borders, very low glow.
- Semantic tokens only: `critical` (red), `warning` (amber), `nominal` (green), restrained blue accent, neutral steel greys.
- Condensed technical typography for labels/IDs (uppercase, tracked), large numerals for metrics. No gradients-as-decoration, no neon, no cartoon icons. Lucide icons at small sizes.
- All tokens defined in `src/styles.css`; no hardcoded color utilities in components.

## Navigation & pages

Persistent top status bar + top nav: Overview, Live Operations, Digital Twin, Events, Cameras, Analytics, Evidence.

- **Overview (default, `/`)** — a command composition, deliberately *not* a KPI-card dashboard. Hierarchy: (1) Digital Twin, (2) active incident, (3) AI Context & Reasoning, (4) exact physical location, (5) response actions. Metrics and analytics are small, secondary, low-contrast.
  - Top: compact status strip (TDI Metro Intelligence / DMTCL / System Operational / Cameras Online 118/124 / Active Incidents / live clock / Security Status) plus the RUN SECURITY SCENARIO control.
  - Center: large 3D Digital Twin viewport with overlaid operational controls.
  - Left: live security event stream, system status, compact crowd intelligence.
  - Right: dominant incident block + AI Context & Reasoning + actions + mobile alert.
  - Bottom: 6-feed camera wall strip + interactive operational timeline.
  - Incident block is typographic, not a conventional card — four oversized labelled statements: **WHAT** Suspicious Object · **WHERE** Platform 2 · CAM-041 · **WHEN** 21:34:08 · **WHY** Associated person no longer detected in proximity · **ACTION** Security personnel notified. Full metadata (severity, floor, duration, confidence 0.94, status, assigned response) sits beneath in a dense technical strip.
- **Live Operations** — full camera wall (larger grid), active alert queue, dispatch state.
- **Digital Twin** — full-bleed twin with floor navigation, marker layer toggles, camera/incident/sensor inspector drawer.
- **Events (Event Memory)** — searchable, filterable history (date, station, camera, type, severity). Selecting any historical event loads its details, its reasoning timeline, its evidence frames and its exact location, and flies the Digital Twin camera there — demonstrating that TDI remembers, not just detects.
- **Cameras** — camera registry table + detail panel (metadata, status, recent events, preview).
- **Analytics** — incidents by type/station, response time, peak crowd periods, recurring locations, camera health, unresolved incidents. Clean executive charts (Recharts).
- **Evidence** — event evidence packages: timestamp, camera, captured frames, timeline, location, metadata, EXPORT EVIDENCE.

## Digital Twin (React Three Fiber)

Procedural station geometry, structured so a real GLB can replace it later: a `StationModel` component behind a `StationSource` boundary — swapping to `useGLTF('/models/station.glb')` requires no other changes. Marker positions live in data, not geometry.

Geometry: two platforms, tracks, a train at Platform 2, platform screen doors, structural columns, escalators, stairs, ticket gates, concourse corridors, two entrances, ceiling grid. Realistic proportions, restrained palette matching the UI, `<Environment>` with local Lightformers (no CDN preset), soft shadows, mild fog.

Interaction: OrbitControls (rotate/zoom/pan), reset camera, floor switch (Concourse / Platform), ~20 clickable camera markers (CAM-001…CAM-041 style), incident markers (critical/warning/normal), sensor markers, hover highlight, selected-object outline + label, and an animated camera fly-to.

Operational, not decorative. Triggering **VIEW DIGITAL TWIN** (or VIEW LOCATION in the mobile alert, or selecting a historical event) smoothly flies the camera to Platform 2, pulses CAM-041, marks the incident point, draws a subtle CAM-041 → INCIDENT sightline, pins incident metadata at the location in 3D, and keeps the incident selected in the right panel. The chain camera perception → physical location → incident → response is visible in the model itself.

## Demo scenario & data model

Central event: Suspicious / Unattended Object — Platform 2, CAM-041, 21:34:08, black backpack, stationary 03:17, associated person no longer detected in proximity, confidence 0.94, status: security personnel notified. Language stays strictly at "suspicious / unattended object" — no claim of explosive or weapon detection; physical verification remains a human security responsibility, stated in the evidence/action copy.

**AI Context & Reasoning** (that exact title) renders as machine-generated operational log rows — timestamp above, terse observation below, monospaced, no avatars or chat bubbles: 21:30:51 person enters monitored zone · 21:31:14 backpack placed · 21:31:20 person moves away · 21:32:30 object remains stationary · 21:34:08 unattended-object condition confirmed · 21:34:08 security alert generated. Rows reveal progressively during Demo Mode, each tagged by evidence class (temporal / spatial / behavioral) to show contextual understanding rather than object detection.

**Mobile security alert**: a realistic phone-shaped notification — CRITICAL SECURITY ALERT / SUSPICIOUS OBJECT / Platform 2 / CAM-041 / Stationary: 03:17 / "Owner no longer detected in proximity." / [ VIEW LOCATION ]. VIEW LOCATION drives the Digital Twin fly-to, proving alert, AI engine and twin are one connected system.

The five behaviors — watch, detect, remember, reason, act — are demonstrated through interaction, not printed as slogans.

Event model in `src/data/types.ts`:

```text
Event { id, type, severity, station, floor, platform, cameraId,
        timestamp, duration, confidence, status, reasoning[],
        location {x,y,z}, evidence[], assignedResponse }
```

Event types: Suspicious Object, Intrusion, Crowd, Person Down, Fire/Smoke, Fighting, Restricted Area, System Alert.

Actions on the incident: VIEW CAMERA, VIEW DIGITAL TWIN, ACKNOWLEDGE, DISPATCH, EXPORT EVIDENCE — all wired to real UI state (status changes, twin focus, camera selection, toast confirmations).

## Camera wall & crowd intelligence

Six representative feeds with camera ID, location, status, event indicator; not all active (one offline, one degraded), CAM-041 showing the suspicious-object scene with a tracking box overlay. Generated static frame imagery used as placeholder stills with a subtle scanline/timestamp overlay.

Crowd panel: Platform 1 NORMAL, Platform 2 ELEVATED, Concourse NORMAL, Exit A HIGH FLOW — compact, secondary weight.

## Technical notes

- TanStack Start file routes; one route file per page, each with its own `head()` metadata.
- `three`, `@react-three/fiber@^9`, `@react-three/drei@^10`, `@types/three`; twin mounted on client-only routes (`ssr: false`) so `<Canvas>` never server-renders.
- Shared app state (selected event, selected camera, twin focus target, floor, playback step) in a lightweight React context under `src/state/`.
- All data mocked in `src/data/` behind typed accessors so real APIs can drop in later. No auth, no backend.
- Demo reliability first: the scenario is a pure client-side scripted timeline with fixed durations, no randomness, no fetches; every primary-demo interaction is deterministic and re-runnable. Feature breadth is sacrificed before demo reliability.
- Verified in-browser with screenshots before delivery (twin renders, markers clickable, full scenario runs end-to-end, no console errors).
