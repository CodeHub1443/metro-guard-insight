import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { PRIMARY_EVENT_ID, allEvents, eventById, primaryEvent } from "@/data/events";
import { INCIDENT_POSITION } from "@/data/station";
import type { EventStatus, FloorId, SecurityEvent, Vec3 } from "@/data/types";
import { CUES, SCENARIO_DURATION, type DemoPhase } from "@/demo/scenario";

export interface FocusRequest {
  position: Vec3;
  label: string;
  cameraId?: string | undefined;
  /** Increments on every request so the twin re-runs the fly-to. */
  nonce: number;
}

interface CommandState {
  events: SecurityEvent[];
  selectedEvent: SecurityEvent;
  selectedEventId: string;
  selectEvent: (id: string) => void;

  selectedCameraId: string | null;
  selectCamera: (id: string | null) => void;

  floor: FloorId;
  setFloor: (f: FloorId) => void;

  focus: FocusRequest | null;
  focusOn: (position: Vec3, label: string, cameraId?: string) => void;
  resetView: () => void;
  resetNonce: number;

  statusOf: (event: SecurityEvent) => EventStatus;
  setStatus: (id: string, status: EventStatus) => void;

  // Demo mode
  demoPhase: DemoPhase;
  demoT: number;
  demoStartedAt: number | null;
  runScenario: () => void;
  stopScenario: () => void;
  alertVisible: boolean;
  dismissAlert: () => void;
}

const Ctx = createContext<CommandState | null>(null);

export function CommandProvider({ children }: { children: ReactNode }) {
  const [selectedEventId, setSelectedEventId] = useState<string>(PRIMARY_EVENT_ID);
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>("CAM-041");
  const [floor, setFloor] = useState<FloorId>("platform");
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const [statuses, setStatuses] = useState<Record<string, EventStatus>>({});

  const [demoPhase, setDemoPhase] = useState<DemoPhase>("idle");
  const [demoT, setDemoT] = useState(0);
  const [demoStartedAt, setDemoStartedAt] = useState<number | null>(null);
  const [alertDismissed, setAlertDismissed] = useState(false);

  const nonceRef = useRef(0);

  const focusOn = useCallback((position: Vec3, label: string, cameraId?: string) => {
    nonceRef.current += 1;
    setFocus({ position, label, cameraId, nonce: nonceRef.current });
    if (cameraId) setSelectedCameraId(cameraId);
    setFloor(position.y >= 6 ? "concourse" : "platform");
  }, []);

  const selectEvent = useCallback((id: string) => {
    setSelectedEventId(id);
    const ev = eventById(id);
    if (ev) setSelectedCameraId(ev.cameraId);
  }, []);

  /**
   * Selecting a camera keeps the incident panel in step: if an event is
   * recorded on that camera, it becomes the selected incident.
   */
  const selectCamera = useCallback((id: string | null) => {
    setSelectedCameraId(id);
    if (!id) return;
    const ev = allEvents.find((e) => e.cameraId === id);
    if (ev) setSelectedEventId(ev.id);
  }, []);

  const resetView = useCallback(() => {
    setFocus(null);
    setResetNonce((n) => n + 1);
  }, []);

  const setStatus = useCallback((id: string, status: EventStatus) => {
    setStatuses((s) => ({ ...s, [id]: status }));
  }, []);

  const runScenario = useCallback(() => {
    setSelectedEventId(PRIMARY_EVENT_ID);
    setSelectedCameraId(null);
    setFloor("platform");
    setFocus(null);
    setResetNonce((n) => n + 1);
    setStatuses((s) => ({ ...s, [PRIMARY_EVENT_ID]: "ACTIVE" }));
    setAlertDismissed(false);
    setDemoT(0);
    setDemoStartedAt(performance.now());
    setDemoPhase("running");
  }, []);

  const stopScenario = useCallback(() => {
    setDemoPhase("idle");
    setDemoStartedAt(null);
    setDemoT(0);
  }, []);

  // Deterministic UI clock for the scenario.
  useEffect(() => {
    if (demoPhase !== "running" || demoStartedAt === null) return;
    const id = window.setInterval(() => {
      const t = (performance.now() - demoStartedAt) / 1000;
      if (t >= SCENARIO_DURATION) {
        setDemoT(SCENARIO_DURATION);
        setDemoPhase("complete");
      } else {
        setDemoT(t);
      }
    }, 80);
    return () => window.clearInterval(id);
  }, [demoPhase, demoStartedAt]);

  // Scripted side effects — fired once each, keyed off elapsed time.
  const fired = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (demoPhase === "idle") {
      fired.current.clear();
      return;
    }
    const fire = (key: string, at: number, fn: () => void) => {
      if (demoT >= at && !fired.current.has(key)) {
        fired.current.add(key);
        fn();
      }
    };
    fire("focus", CUES.twinFocus, () =>
      focusOn(INCIDENT_POSITION, "SUSPICIOUS OBJECT · PLATFORM 2", "CAM-041"),
    );
    fire("camera", CUES.cameraSelect, () => setSelectedCameraId("CAM-041"));
    fire("notify", CUES.statusNotified, () => setStatus(PRIMARY_EVENT_ID, "NOTIFIED"));
  }, [demoT, demoPhase, focusOn, setStatus]);

  const statusOf = useCallback(
    (event: SecurityEvent) => statuses[event.id] ?? event.status,
    [statuses],
  );

  const selectedEvent = useMemo(
    () => eventById(selectedEventId) ?? primaryEvent,
    [selectedEventId],
  );

  const alertVisible =
    !alertDismissed && demoPhase !== "idle" && demoT >= CUES.alertVisible;

  const value: CommandState = {
    events: allEvents,
    selectedEvent,
    selectedEventId,
    selectEvent,
    selectedCameraId,
    selectCamera,
    floor,
    setFloor,
    focus,
    focusOn,
    resetView,
    resetNonce,
    statusOf,
    setStatus,
    demoPhase,
    demoT,
    demoStartedAt,
    runScenario,
    stopScenario,
    alertVisible,
    dismissAlert: () => setAlertDismissed(true),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCommand() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCommand must be used inside CommandProvider");
  return ctx;
}

// During dev HMR the context module can be re-evaluated while the mounted tree
// still holds the previous instance, which surfaces as a false
// "useCommand must be used inside CommandProvider" blank screen. Force a full
// reload instead of a partial update so provider and consumers stay in sync.
if (import.meta.hot) {
  import.meta.hot.invalidate();
}
