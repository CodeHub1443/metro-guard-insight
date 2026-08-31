/**
 * Scripted demonstration timeline. Pure data + pure functions: no randomness,
 * no network, no timing that can desync from the UI. Every consumer derives
 * its state from elapsed seconds `t`.
 */

export interface ScenarioBeat {
  /** Elapsed seconds at which the beat becomes current. */
  at: number;
  stage: "SEE" | "UNDERSTAND" | "LOCATE" | "ALERT" | "RESPOND";
  label: string;
  detail: string;
}

export const SCENARIO_DURATION = 15;

export const beats: ScenarioBeat[] = [
  { at: 0.0, stage: "SEE", label: "Monitoring Platform 2", detail: "CAM-041 · object persistence analytics active" },
  { at: 1.0, stage: "SEE", label: "Person enters monitored zone", detail: "Track established · ID 4471" },
  { at: 2.8, stage: "SEE", label: "Backpack placed", detail: "Object registered adjacent to column P2-14" },
  { at: 3.6, stage: "SEE", label: "Person moves away", detail: "Association distance increasing" },
  { at: 5.4, stage: "UNDERSTAND", label: "Object remains stationary", detail: "Persistence timer running" },
  { at: 6.8, stage: "UNDERSTAND", label: "Object persistence detected", detail: "Threshold 02:00 exceeded" },
  { at: 8.0, stage: "UNDERSTAND", label: "Associated person no longer in proximity", detail: "Last seen 21:31:20 · exited zone" },
  { at: 9.0, stage: "LOCATE", label: "Unattended-object condition confirmed", detail: "Confidence 0.94" },
  { at: 9.8, stage: "LOCATE", label: "Exact location resolved", detail: "Platform 2 · CAM-041 · column P2-14" },
  { at: 11.2, stage: "ALERT", label: "Security alert generated", detail: "Mobile notification issued" },
  { at: 12.6, stage: "RESPOND", label: "Security personnel notified", detail: "Platform Response Team 2 acknowledged receipt" },
  { at: 14.0, stage: "RESPOND", label: "Sequence complete", detail: "SEE → UNDERSTAND → LOCATE → ALERT → RESPOND" },
];

/** Time at which each AI Context & Reasoning row becomes visible. */
export const reasoningRevealAt = [1.0, 2.8, 3.6, 5.4, 9.0, 11.2];

export const CUES = {
  personEnter: 0.6,
  personArrive: 2.6,
  objectPlaced: 2.8,
  personLeaveStart: 3.6,
  personGone: 6.0,
  twinFocus: 9.4,
  cameraSelect: 9.8,
  alertVisible: 11.2,
  statusNotified: 12.6,
  summary: 14.0,
} as const;

export type DemoPhase = "idle" | "running" | "complete";

export const currentBeat = (t: number): ScenarioBeat => {
  let out: ScenarioBeat = beats[0]!;
  for (const b of beats) if (t >= b.at) out = b;
  return out;
};

export const stageIndex = (stage: ScenarioBeat["stage"]) =>
  ["SEE", "UNDERSTAND", "LOCATE", "ALERT", "RESPOND"].indexOf(stage);

/** Persistence clock shown in the UI, expressed as mm:ss up to 03:17. */
export const persistenceClock = (t: number): string => {
  if (t < CUES.objectPlaced) return "00:00";
  const span = Math.min(1, (t - CUES.objectPlaced) / (CUES.statusNotified - CUES.objectPlaced));
  const total = Math.round(span * 197); // 03:17
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

/** Deterministic actor motion in twin world space, derived from elapsed time. */
export interface ActorState {
  personVisible: boolean;
  personX: number;
  personOpacity: number;
  objectVisible: boolean;
  objectFlagged: boolean;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const actorState = (t: number, running: boolean): ActorState => {
  if (!running) {
    return { personVisible: false, personX: 0, personOpacity: 0, objectVisible: true, objectFlagged: true };
  }
  const approach = clamp01((t - CUES.personEnter) / (CUES.personArrive - CUES.personEnter));
  const depart = clamp01((t - CUES.personLeaveStart) / (CUES.personGone - CUES.personLeaveStart));
  const personX = -8 + approach * 14 + depart * 18;
  const personVisible = t >= CUES.personEnter && depart < 1;
  return {
    personVisible,
    personX,
    personOpacity: personVisible ? 1 - depart * 0.9 : 0,
    objectVisible: t >= CUES.objectPlaced,
    objectFlagged: t >= CUES.personGone,
  };
};
