import cam041State1 from "@/assets/cctv/cam041-state1.jpg";
import cam041State2 from "@/assets/cctv/cam041-state2.jpg";
import cam041State3 from "@/assets/cctv/cam041-state3.jpg";
import concourseImg from "@/assets/cctv/concourse.jpg";
import corridorImg from "@/assets/cctv/corridor.jpg";
import escalatorImg from "@/assets/cctv/escalator.jpg";
import fireImg from "@/assets/cctv/fire.jpg";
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
  /** Person detections (computer-vision boxes) present in the frame. */
  people?: FeedBox[];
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
    people: [
      { left: 24.8, top: 41, width: 14.5, height: 37 },
      { left: 49.2, top: 14.8, width: 4.2, height: 24 },
      { left: 56.1, top: 16.4, width: 2.8, height: 12.3 },
      { left: 54.7, top: 9.9, width: 1.8, height: 8.2 },
      { left: 52.4, top: 9.9, width: 1.4, height: 7.4 },
    ],
    caption: "Person places backpack at column P2-14",
  },
  2: {
    src: cam041State2,
    box: { left: 26, top: 62, width: 11, height: 20 },
    people: [
      { left: 53.1, top: 14.5, width: 5.7, height: 35.7 },
      { left: 37.2, top: 12.8, width: 3.2, height: 23.4 },
      { left: 46, top: 6.6, width: 3.2, height: 19.7 },
      { left: 50, top: 3.3, width: 1.4, height: 8.2 },
    ],
    caption: "Person moves away from the object",
  },
  3: {
    src: cam041State3,
    box: { left: 24, top: 55, width: 10, height: 23 },
    people: [{ left: 48.7, top: 2.5, width: 1.4, height: 5.8 }],
    caption: "Backpack stationary — owner not in frame",
  },
  4: {
    src: cam041State3,
    box: { left: 24, top: 55, width: 10, height: 23 },
    people: [{ left: 48.7, top: 2.5, width: 1.4, height: 5.8 }],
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
  "platform-fire": fireImg,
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
  return { src: imageForScene(scene), people: peopleForScene(scene), caption: "" };
}


/**
 * Person detections per scene still — approximate CV boxes so every feed shows
 * person_N tracking in addition to the object/anomaly detection.
 */
export const scenePeople: Record<CameraScene, FeedBox[]> = {
  "platform-empty": [{ left: 48.7, top: 2.5, width: 1.4, height: 5.8 }],
  "platform-object": [{ left: 48.7, top: 2.5, width: 1.4, height: 5.8 }],
  "platform-person": [
    { left: 13.7, top: 61.6, width: 11.7, height: 38 },
    { left: 22.9, top: 59, width: 6.3, height: 34.7 },
    { left: 26.9, top: 57.3, width: 5.4, height: 33 },
    { left: 31.3, top: 54.7, width: 4.9, height: 32 },
    { left: 50.8, top: 53, width: 3.9, height: 19 },
    { left: 55.2, top: 52, width: 3.4, height: 21.7 },
  ],
  "platform-fire": [
    { left: 10.1, top: 21.4, width: 3.7, height: 19.7 },
    { left: 24.8, top: 23.8, width: 3.7, height: 20.6 },
    { left: 31.7, top: 10.7, width: 1.8, height: 9.9 },
    { left: 61.1, top: 14, width: 2.8, height: 12.3 },
  ],
  concourse: [
    { left: 23.4, top: 78, width: 8.8, height: 22 },
    { left: 29.3, top: 72, width: 4.4, height: 25 },
    { left: 34.7, top: 69.4, width: 4.4, height: 25 },
    { left: 40.5, top: 67.7, width: 3.4, height: 22.6 },
    { left: 59, top: 73, width: 5.4, height: 27 },
    { left: 70.3, top: 75.5, width: 7.8, height: 24.5 },
    { left: 79, top: 78, width: 6.8, height: 22 },
  ],
  gates: [
    { left: 8.3, top: 64, width: 10.3, height: 36 },
    { left: 19.5, top: 56.4, width: 8.8, height: 30.4 },
    { left: 32.2, top: 55.9, width: 6.3, height: 31 },
    { left: 39.6, top: 61.6, width: 8.3, height: 38 },
    { left: 56.6, top: 61, width: 4.4, height: 29 },
    { left: 57, top: 65, width: 9.3, height: 35 },
    { left: 64.5, top: 55.5, width: 5.9, height: 36.5 },
    { left: 70.8, top: 66.8, width: 6.3, height: 28.6 },
  ],
  escalator: [
    { left: 8.3, top: 66.8, width: 10.3, height: 21 },
    { left: 25.9, top: 54.7, width: 6.3, height: 24.3 },
    { left: 31.3, top: 49.5, width: 4.9, height: 21 },
    { left: 30.3, top: 39, width: 4.4, height: 15.6 },
    { left: 52.7, top: 46, width: 5.4, height: 13 },
    { left: 60, top: 47.7, width: 7.3, height: 33 },
    { left: 65, top: 41.7, width: 4.4, height: 27 },
  ],
  corridor: [
    { left: 43.5, top: 63.4, width: 3.9, height: 24.3 },
    { left: 48.3, top: 64.6, width: 4.4, height: 25.7 },
  ],
  offline: [],
};

export const peopleForScene = (scene: CameraScene) => scenePeople[scene] ?? [];

/** Primary anomaly box for a scene still (used by evidence frames). */
export const sceneObjectBox: Partial<Record<CameraScene, FeedBox>> = {
  "platform-object": { left: 24, top: 55, width: 10, height: 23 },
  "platform-fire": { left: 73, top: 52.6, width: 6.4, height: 17.3 },
};
