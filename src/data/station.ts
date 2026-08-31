import type { CameraNode, CrowdZone, SensorNode } from "./types";

export const STATION_NAME = "Agargaon Station";
export const STATION_LINE = "MRT Line-6";
export const OPERATOR = "Dhaka Mass Transit Company Limited";

/**
 * Digital Twin world space (metres):
 *   x  -30 .. 30   along the platforms
 *   y    0 .. 12   track bed (0) → platform (1) → concourse (7)
 *   z  -14 .. 14   Platform 1 (-14..-6) | Track 1 | spine | Track 2 | Platform 2 (6..14)
 */
export const WORLD = {
  platformLength: 60,
  platformTopY: 1,
  concourseY: 7,
  platform1Z: -10,
  platform2Z: 10,
  track1Z: -4,
  track2Z: 4,
} as const;

/** Location of the primary demonstration incident. */
export const INCIDENT_POSITION = { x: 6, y: 1.1, z: 10.4 };

export const cameras: CameraNode[] = [
  // Platform 1
  cam("CAM-001", "Platform 1 — West End", "platform", "Platform 1", -24, -13.4, "platform-empty"),
  cam("CAM-002", "Platform 1 — West Mid", "platform", "Platform 1", -12, -13.4, "platform-person"),
  cam("CAM-003", "Platform 1 — Centre", "platform", "Platform 1", 0, -13.4, "platform-empty"),
  cam("CAM-004", "Platform 1 — East Mid", "platform", "Platform 1", 12, -13.4, "platform-person"),
  cam("CAM-005", "Platform 1 — East End", "platform", "Platform 1", 24, -13.4, "platform-empty", "DEGRADED"),
  // Track / tunnel mouths
  cam("CAM-006", "Track 1 — West Portal", "platform", "Track 1", -29, -4, "corridor"),
  cam("CAM-007", "Track 2 — East Portal", "platform", "Track 2", 29, 4, "corridor", "OFFLINE"),
  // Platform 2
  cam("CAM-038", "Platform 2 — West End", "platform", "Platform 2", -24, 13.4, "platform-empty"),
  cam("CAM-039", "Platform 2 — West Mid", "platform", "Platform 2", -12, 13.4, "platform-person"),
  cam("CAM-040", "Platform 2 — Centre", "platform", "Platform 2", 0, 13.4, "platform-person"),
  cam("CAM-041", "Platform 2 — East Mid", "platform", "Platform 2", 10, 13.4, "platform-object"),
  cam("CAM-042", "Platform 2 — East End", "platform", "Platform 2", 24, 13.4, "platform-empty"),
  // Concourse
  cam("CAM-010", "Concourse — Paid Area West", "concourse", "Concourse", -10, -6, "concourse"),
  cam("CAM-011", "Concourse — Fare Gates", "concourse", "Concourse", -4, 0, "gates"),
  cam("CAM-012", "Concourse — Fare Gates East", "concourse", "Concourse", 4, 0, "gates"),
  cam("CAM-013", "Concourse — Paid Area East", "concourse", "Concourse", 10, 6, "concourse"),
  cam("CAM-014", "Escalator Bank A", "concourse", "Escalators", -8, 8, "escalator"),
  cam("CAM-015", "Escalator Bank B", "concourse", "Escalators", 8, -8, "escalator"),
  cam("CAM-016", "Concourse — Ticket Office", "concourse", "Concourse", 0, -12, "concourse"),
  // Entrances
  cam("CAM-020", "Entrance A — Street Level", "concourse", "Exit A", -13, -16, "corridor"),
  cam("CAM-021", "Entrance B — Street Level", "concourse", "Exit B", 13, 16, "corridor"),
];

function cam(
  id: string,
  label: string,
  floor: CameraNode["floor"],
  zone: string,
  x: number,
  z: number,
  scene: CameraNode["scene"],
  status: CameraNode["status"] = "ONLINE",
): CameraNode {
  const y = floor === "platform" ? 4.2 : 10;
  return {
    id,
    label,
    floor,
    zone,
    status,
    position: { x, y, z },
    yaw: Math.atan2(-x, -z),
    scene,
    resolution: "4K · 25 fps",
    analytics:
      zone.startsWith("Platform")
        ? ["Object persistence", "Person tracking", "Platform edge", "Crowd density"]
        : ["Person tracking", "Flow counting", "Restricted area"],
  };
}

export const cameraById = (id: string) => cameras.find((c) => c.id === id);

export const sensors: SensorNode[] = [
  {
    id: "SNS-P2-01",
    kind: "People Counter",
    floor: "platform",
    zone: "Platform 2",
    reading: "214 pax",
    state: "warning",
    position: { x: -4, y: 1.6, z: 12.5 },
  },
  {
    id: "SNS-P1-01",
    kind: "People Counter",
    floor: "platform",
    zone: "Platform 1",
    reading: "138 pax",
    state: "nominal",
    position: { x: -4, y: 1.6, z: -12.5 },
  },
  {
    id: "SNS-AQ-02",
    kind: "Air Quality",
    floor: "platform",
    zone: "Platform 2",
    reading: "PM2.5 41",
    state: "nominal",
    position: { x: 18, y: 1.6, z: 12.5 },
  },
  {
    id: "SNS-TH-01",
    kind: "Thermal",
    floor: "platform",
    zone: "Track 1",
    reading: "31.2 °C",
    state: "nominal",
    position: { x: -18, y: 1.6, z: -5.5 },
  },
  {
    id: "SNS-AC-03",
    kind: "Acoustic",
    floor: "concourse",
    zone: "Concourse",
    reading: "62 dB",
    state: "nominal",
    position: { x: 0, y: 7.6, z: 4 },
  },
  {
    id: "SNS-DR-07",
    kind: "Door",
    floor: "concourse",
    zone: "Exit A",
    reading: "SECURED",
    state: "nominal",
    position: { x: -13, y: 7.6, z: -15 },
  },
  {
    id: "SNS-DR-08",
    kind: "Door",
    floor: "concourse",
    zone: "Plant Room",
    reading: "OPEN 04:12",
    state: "warning",
    position: { x: 13, y: 7.6, z: -15 },
  },
  {
    id: "SNS-PC-09",
    kind: "People Counter",
    floor: "concourse",
    zone: "Exit A",
    reading: "HIGH FLOW",
    state: "warning",
    position: { x: -10, y: 7.6, z: -10 },
  },
];

export const crowdZones: CrowdZone[] = [
  { zone: "Platform 1", level: "NORMAL", passengers: 138, density: 0.42, flow: "Boarding" },
  { zone: "Platform 2", level: "ELEVATED", passengers: 214, density: 0.71, flow: "Accumulating" },
  { zone: "Concourse", level: "NORMAL", passengers: 96, density: 0.33, flow: "Dispersing" },
  { zone: "Exit A", level: "HIGH FLOW", passengers: 61, density: 0.58, flow: "Outbound" },
];

export const systemStatus = {
  camerasOnline: 122,
  camerasTotal: 124,
  sensorsOnline: 68,
  sensorsTotal: 70,
  analyticsNodes: 6,
  edgeLatencyMs: 84,
  retentionDays: 90,
  uptime: "99.97%",
};
