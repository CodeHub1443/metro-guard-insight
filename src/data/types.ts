export type Severity = "critical" | "warning" | "nominal" | "info";

export type EventType =
  | "Suspicious Object"
  | "Intrusion"
  | "Crowd"
  | "Person Down"
  | "Fire / Smoke"
  | "Fighting"
  | "Restricted Area"
  | "System Alert";

export type EventStatus =
  | "ACTIVE"
  | "NOTIFIED"
  | "ACKNOWLEDGED"
  | "DISPATCHED"
  | "RESOLVED"
  | "ARCHIVED";

export type FloorId = "platform" | "concourse";

/** Position in Digital Twin world space (metres). */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export type ReasoningClass = "temporal" | "spatial" | "behavioral" | "decision";

export interface ReasoningStep {
  time: string;
  text: string;
  kind: ReasoningClass;
}

export type CameraScene =
  | "platform-empty"
  | "platform-person"
  | "platform-object"
  | "platform-fire"
  | "concourse"
  | "gates"
  | "corridor"
  | "escalator"
  | "offline";

export interface EvidenceFrame {
  id: string;
  time: string;
  caption: string;
  scene: CameraScene;
  marked?: boolean;
  /** Overrides the default detection label on the bounding box. */
  markLabel?: string;
}

export interface SecurityEvent {
  id: string;
  type: EventType;
  severity: Severity;
  station: string;
  floor: FloorId;
  platform: string;
  cameraId: string;
  /** YYYY-MM-DD, for filtering. */
  date: string;
  timestamp: string;
  duration: string;
  confidence: number;
  status: EventStatus;
  object?: string;
  context?: string;
  action?: string;
  reasoning: ReasoningStep[];
  location: Vec3;
  evidence: EvidenceFrame[];
  assignedResponse: string;
}

export type CameraStatus = "ONLINE" | "DEGRADED" | "OFFLINE";

export interface CameraNode {
  id: string;
  label: string;
  floor: FloorId;
  zone: string;
  status: CameraStatus;
  position: Vec3;
  /** Yaw in radians — direction the camera looks. */
  yaw: number;
  scene: CameraScene;
  resolution: string;
  analytics: string[];
}

export type SensorKind = "Thermal" | "Acoustic" | "Door" | "Air Quality" | "People Counter";

export interface SensorNode {
  id: string;
  kind: SensorKind;
  floor: FloorId;
  zone: string;
  reading: string;
  state: Severity;
  position: Vec3;
}

export interface CrowdZone {
  zone: string;
  level: "NORMAL" | "ELEVATED" | "HIGH FLOW" | "CONGESTED";
  passengers: number;
  density: number;
  flow: string;
}
