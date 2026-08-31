import cam041State1 from "@/assets/cctv/cam041-state1.jpg";
import cam041State2 from "@/assets/cctv/cam041-state2.jpg";
import cam041State3 from "@/assets/cctv/cam041-state3.jpg";
import concourseImg from "@/assets/cctv/concourse.jpg";
import corridorImg from "@/assets/cctv/corridor.jpg";
import escalatorImg from "@/assets/cctv/escalator.jpg";
import gatesImg from "@/assets/cctv/gates.jpg";
import platformImg from "@/assets/cctv/platform.jpg";

import { CUES } from "@/demo/scenario";
import type { CameraScene } from "./types";

export interface FeedBox {
  /** Percentages of the frame. */
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FeedFrame {
  src: string | null;
  box?: FeedBox;
  /** Short caption describing what the frame shows. */
  caption: string;
}

/** The four deterministic CAM-041 states used by DEMO MODE. */
export type Cam041State = 1 | 2 | 3 | 4;

export const CAM_041 = "CAM-041";

export const cam041Frames: Record<Cam041State, FeedFrame> = {
  1: {
    src: cam041State1,
    box: { left: 24, top: 58, width: 11, height: 24 },
    caption: "Person places backpack at column P2-14",
  },
  2: {
    src: cam041State2,
    box: { left: 26, top: 62, width: 11, height: 20 },
    caption: "Person moves away from the object",
  },
  3: {
    src: cam041State3,
    box: { left: 24, top: 55, width: 10, height: 23 },
    caption: "Backpack stationary — owner not in frame",
  },
  4: {
    src: cam041State3,
    box: { left: 24, top: 55, width: 10, height: 23 },
    caption: "Unattended-object condition confirmed",
  },
};

/** Deterministic mapping from scenario time to CAM-041 visual state. */
export const cam041StateAt = (t: number, running: boolean): Cam041State => {
  if (!running) return 4;
  if (t < CUES.personLeaveStart) return 1;
  if (t < CUES.personGone) return 2;
  if (t < CUES.twinFocus) return 3;
  return 4;
};

const sceneImage: Record<CameraScene, string | null> = {
  "platform-empty": cam041State3,
  "platform-person": platformImg,
  "platform-object": cam041State3,
  concourse: concourseImg,
  gates: gatesImg,
  corridor: corridorImg,
  escalator: escalatorImg,
  offline: null,
};

export const imageForScene = (scene: CameraScene) => sceneImage[scene];

/**
 * Single source of truth for what any feed shows right now. CAM-041 follows the
 * scenario state machine; every other camera shows its static scene still.
 */
export function feedFrame({
  cameraId,
  scene,
  t,
  running,
  isPrimaryCamera,
}: {
  cameraId: string;
  scene: CameraScene;
  t: number;
  running: boolean;
  isPrimaryCamera?: boolean;
}): FeedFrame {
  if (cameraId === CAM_041 || isPrimaryCamera) {
    return cam041Frames[cam041StateAt(t, running)];
  }
  return { src: imageForScene(scene), caption: "" };
}
