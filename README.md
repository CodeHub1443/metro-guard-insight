# Metro Guardian

Build a premium enterprise Metro Security Intelligence Command Center for TDI, specifically designed as a conceptual demonstration for Dhaka Mass Transit Company Limited (DMTCL).

This is NOT a generic CCTV dashboard.

The core product philosophy is:

FROM SEEING → UNDERSTANDING → RESPONDING

TDI transforms existing metro CCTV and sensor infrastructure into an intelligent security and operational intelligence layer.

The system should communicate five capabilities:

WATCH
DETECT
REMEMBER
REASON
ACT

The interface must feel like a serious government / critical-infrastructure command system, not a startup SaaS dashboard.

TARGET USER

Primary user:
Major (Retd.) MD. Zakir Siddiqui
Deputy Manager (Security)
Dhaka Mass Transit Company Limited

The user is a senior security decision-maker. The UI must immediately communicate:
- situational awareness
- threat visibility
- rapid response
- exact location
- evidence
- operational control
- technological superiority

DESIGN DIRECTION

Create an extremely polished, cinematic, high-end command-and-control interface.

Visual characteristics:
- dark professional interface
- deep navy / charcoal background
- restrained blue accent
- red only for critical security events
- amber for warnings
- green for normal
- large typography
- minimal text
- strong visual hierarchy
- high information density without visual clutter
- subtle glass/metal surfaces
- very subtle glow
- professional military/government technology aesthetic
- no gaming aesthetic
- no excessive neon
- no cyberpunk
- no unnecessary gradients
- no cartoon icons

The interface should look credible enough to be shown to a government security organization.

MAIN APPLICATION

Create a full-screen application called:

TDI METRO INTELLIGENCE
DMTCL SECURITY COMMAND CENTER

Top navigation:
- Overview
- Live Operations
- Digital Twin
- Events
- Cameras
- Analytics
- Evidence

The default screen should be OVERVIEW.

DEFAULT OVERVIEW LAYOUT

Use a command-center composition rather than standard SaaS cards.

MAIN CENTER:
Large interactive 3D DIGITAL TWIN of a representative metro station.

LEFT:
Live security events and system status.

RIGHT:
Critical incident details and AI reasoning.

BOTTOM:
Selected CCTV/live camera feeds and operational timeline.

TOP:
Compact operational status bar.

TOP STATUS BAR

Show:
- TDI Metro Intelligence
- DMTCL
- System Operational
- Cameras Online
- Active Incidents
- Current Time
- Security Status

DIGITAL TWIN

This is a mandatory core feature.

Use React Three Fiber / Three.js with @react-three/fiber and @react-three/drei.

Create an interactive 3D indoor metro station.

The Digital Twin must support:
- orbit / rotate
- zoom
- pan
- reset camera
- floor navigation
- clickable camera markers
- clickable incident markers
- clickable sensor markers
- hover states
- selected-object highlighting

If a real GLB/GLTF model is not yet available, create a sophisticated procedural representative metro station using Three.js geometry so the interaction works immediately.

Structure the code so a real GLB/GLTF model can later replace the placeholder model without redesigning the application.

DIGITAL TWIN ELEMENTS

Include:
- platform
- tracks
- train
- platform screen doors
- columns
- escalators
- stairs
- ticket gates
- corridors
- station entrances
- camera locations
- sensor locations

Use realistic proportions and clean geometry.

CAMERA MARKERS

Place approximately 20 representative cameras around the station.

Each camera marker should be clickable.

Example:
CAM-001
CAM-002
CAM-003
CAM-041

When clicked:
- highlight the camera
- show camera metadata
- show a CCTV preview panel
- show location
- show current status
- show recent events

INCIDENT MARKERS

Create realistic demo incidents.

Critical:
- Suspicious / unattended object

Warning:
- Crowd density
- Restricted area intrusion

Normal:
- System normal

When an incident marker is clicked, the right-side event panel must update.

MOST IMPORTANT DEMO SCENARIO

Create a realistic demo event:

EVENT:
Suspicious / Unattended Object

LOCATION:
Platform 2
Camera CAM-041

TIMESTAMP:
21:34:08

OBJECT:
Black backpack

AI OBSERVATION:

"Object stationary for 03:17."

AI CONTEXT:

"Associated person no longer detected in proximity."

AI ASSESSMENT:

"Potential unattended / suspicious object."

ACTION:

"Security personnel notified."

The UI should visually communicate that TDI did not merely detect a backpack.

It:
1. detected the object
2. tracked its persistence
3. observed the associated person's departure
4. reasoned about the context
5. generated a security event
6. identified the exact location
7. initiated notification

AI REASONING PANEL

Create a prominent panel titled:

AI REASONING

Display the event reasoning as a timeline:

21:30:51
Person enters monitored zone

21:31:14
Backpack placed

21:31:20
Person moves away

21:32:30
Object remains stationary

21:34:08
Unattended-object condition confirmed

21:34:08
Security alert generated

Do not make this look like a chatbot.

It should look like machine-generated operational reasoning.

EVENT DETAILS

Show:
- Event type
- Severity
- Station
- Floor
- Platform
- Camera
- Timestamp
- Duration
- Confidence
- Status
- Assigned response

Include:
VIEW CAMERA
VIEW DIGITAL TWIN
ACKNOWLEDGE
DISPATCH
EXPORT EVIDENCE

MOBILE ALERT SIMULATION

Create a mobile notification panel demonstrating what a security officer receives.

Example:

CRITICAL SECURITY ALERT

Suspicious Object Detected

Platform 2
CAM-041

Stationary: 03:17
21:34:08

[VIEW LOCATION]

Clicking VIEW LOCATION should focus the Digital Twin on the incident.

EVENT TIMELINE

Create a bottom timeline showing:
- detections
- alerts
- acknowledgements
- responses

The timeline should be interactive.

LIVE CAMERA WALL

Create a small live-camera section with 6 representative CCTV feeds.

Use realistic placeholder imagery / generated visual placeholders.

Each camera should show:
- camera ID
- location
- status
- small event indicator

Do not make all cameras active.

One should show the suspicious object scenario.

CROWD INTELLIGENCE

Create a station analytics panel showing:
- current passenger estimate
- platform density
- flow direction
- congestion level

Example:

Platform 1
NORMAL

Platform 2
ELEVATED

Concourse
NORMAL

Exit A
HIGH FLOW

Do not overemphasize analytics on the first screen.

SECURITY EVENTS

Create event categories:
- Suspicious Object
- Intrusion
- Crowd
- Person Down
- Fire / Smoke
- Fighting
- Restricted Area
- System Alert

Show event severity clearly.

MEMORY / EVENT HISTORY

TDI must communicate that it does not only detect current events.

Create an EVENT MEMORY page.

Allow filtering by:
- date
- station
- camera
- event type
- severity

Show previous events as searchable records.

DIGITAL TWIN EVENT MEMORY

When an historical event is selected, the Digital Twin should move the camera to the historical event location.

This demonstrates:

WATCH
DETECT
REMEMBER
REASON
ACT

ANALYTICS PAGE

Create high-level operational analytics:
- incidents by type
- incidents by station
- response time
- peak crowd periods
- recurring locations
- camera health
- unresolved incidents

Keep charts clean and executive-friendly.

EVIDENCE

Create an evidence page showing:
- event timestamp
- camera
- captured frames
- event timeline
- location
- incident metadata

Include an EXPORT EVIDENCE button.

IMPORTANT PRODUCT POSITIONING

Do not call the product "AI CCTV".

Use:
"TDI Metro Intelligence"

Use this positioning language where appropriate:

"From Seeing → Understanding → Responding"

And:

"TDI doesn't just detect events.
It watches, remembers, reasons and helps security teams respond."

Avoid excessive marketing copy inside the UI.

TECHNICAL REQUIREMENTS

Use:
- React
- TypeScript
- Tailwind
- shadcn/ui
- React Three Fiber
- Three.js
- @react-three/drei
- Lucide icons

Create clean reusable components.

Use mock data only for the demonstration, but structure the application so real APIs can replace mock data later.

Create a clean event data model.

Example:

Event {
 id
 type
 severity
 station
 floor
 platform
 cameraId
 timestamp
 duration
 confidence
 status
 reasoning[]
 location
 evidence[]
}

Do not build unnecessary authentication or backend functionality for this prototype.

The application must be highly interactive and visually polished.

MOST IMPORTANT UX PRINCIPLE

The user should be able to understand the following sequence within approximately 10 seconds:

CAMERA SEES SOMETHING
↓
AI UNDERSTANDS IT
↓
EXACT LOCATION IDENTIFIED
↓
SECURITY ALERT GENERATED
↓
DIGITAL TWIN SHOWS WHERE IT IS
↓
SECURITY CAN RESPOND

This is the central product story.

Do not turn the application into a generic analytics dashboard.

The Digital Twin and AI Reasoning should be the two visual anchors of the experience.

Build the first version with realistic mock data and make the abandoned-object incident the primary demonstration scenario.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://metro-guard-insight.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a1fd83f8-5a76-49de-a16c-322661f2042c).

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
