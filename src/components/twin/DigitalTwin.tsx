import type {} from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Camera, Crosshair, Layers, Maximize2, RotateCcw } from "lucide-react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Vector3 } from "three";

import { INCIDENT_POSITION, cameraById, cameras, sensors } from "@/data/station";
import type { FloorId, SecurityEvent, Vec3 } from "@/data/types";
import { CUES } from "@/demo/scenario";
import { cn } from "@/lib/utils";
import { useCommand, type FocusRequest } from "@/state/command-context";
import { CameraMarker, DemoActors, IncidentMarker, SensorMarker, Sightline } from "./markers";
import { TWIN } from "./materials";
import { StationModel } from "./StationModel";

const DEFAULT_POS = new Vector3(30, 20, 32);
const DEFAULT_TARGET = new Vector3(0, 2.5, 1);
const FLY_MS = 1500;

const smooth = (p: number) => p * p * (3 - 2 * p);

interface SceneProps {
  floor: FloorId;
  focus: FocusRequest | null;
  resetNonce: number;
  selectedCameraId: string | null;
  onSelectCamera: (id: string) => void;
  event: SecurityEvent;
  incidentActive: boolean;
  showSightline: boolean;
  demoStartedAt: number | null;
  demoRunning: boolean;
  showSensors: boolean;
}

function CameraRig({ focus, resetNonce }: { focus: FocusRequest | null; resetNonce: number }) {
  const { camera } = useThree();
  const controls = useRef<any>(null);
  const anim = useRef<{
    fromPos: Vector3;
    toPos: Vector3;
    fromTarget: Vector3;
    toTarget: Vector3;
    start: number;
  } | null>(null);

  const fly = (toTarget: Vector3, toPos: Vector3) => {
    const current = controls.current?.target
      ? controls.current.target.clone()
      : DEFAULT_TARGET.clone();
    anim.current = {
      fromPos: camera.position.clone(),
      toPos,
      fromTarget: current,
      toTarget,
      start: performance.now(),
    };
  };

  useEffect(() => {
    if (!focus) return;
    const t = new Vector3(focus.position.x, focus.position.y + 1.5, focus.position.z);
    const side = focus.position.z >= 0 ? 1 : -1;
    const pos = t.clone().add(new Vector3(-16, 19, side * 30));
    fly(t, pos);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.nonce]);

  useEffect(() => {
    if (resetNonce === 0) return;
    fly(DEFAULT_TARGET.clone(), DEFAULT_POS.clone());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetNonce]);

  useFrame(() => {
    const a = anim.current;
    if (a) {
      const p = Math.min(1, (performance.now() - a.start) / FLY_MS);
      const e = smooth(p);
      camera.position.lerpVectors(a.fromPos, a.toPos, e);
      if (controls.current) {
        controls.current.target.lerpVectors(a.fromTarget, a.toTarget, e);
        controls.current.enabled = p >= 1;
      }
      if (p >= 1) anim.current = null;
    }
    controls.current?.update();
  });

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.08}
      minDistance={8}
      maxDistance={110}
      maxPolarAngle={Math.PI / 2.15}
      target={DEFAULT_TARGET}
    />
  );
}

function Scene(props: SceneProps) {
  const {
    floor,
    focus,
    resetNonce,
    selectedCameraId,
    onSelectCamera,
    event,
    incidentActive,
    showSightline,
    demoStartedAt,
    demoRunning,
    showSensors,
  } = props;

  const alertCameraId = event.severity === "critical" ? event.cameraId : null;
  const sourceCamera = cameraById(event.cameraId);
  const visibleCameras = useMemo(
    () => cameras.filter((c) => c.floor === floor || c.id === event.cameraId),
    [floor, event.cameraId],
  );
  const visibleSensors = useMemo(() => sensors.filter((s) => s.floor === floor), [floor]);

  return (
    <>
      <color attach="background" args={["#12161d"]} />
      <fog attach="fog" args={["#12161d", 48, 130]} />


      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#8ea5c0", "#12161d", 0.5]} />
      <directionalLight
        position={[26, 40, 24]}
        intensity={1.15}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />
      <directionalLight position={[-30, 20, -20]} intensity={0.35} />

      <Environment>
        <Lightformer intensity={1.4} position={[0, 14, 0]} scale={[24, 24, 1]} color="#c8d6e6" />
        <Lightformer
          intensity={0.7}
          color="#4a90d9"
          position={[-22, 6, 0]}
          rotation-y={Math.PI / 2}
          scale={[40, 3, 1]}
        />
        <Lightformer
          intensity={0.5}
          color="#93a4bb"
          position={[22, 6, 0]}
          rotation-y={-Math.PI / 2}
          scale={[40, 3, 1]}
        />
      </Environment>

      <StationModel floor={floor} />

      {visibleCameras.map((c) => (
        <CameraMarker
          key={c.id}
          node={c}
          selected={selectedCameraId === c.id}
          alert={alertCameraId === c.id && incidentActive}
          onSelect={onSelectCamera}
        />
      ))}

      {showSensors && visibleSensors.map((s) => <SensorMarker key={s.id} node={s} />)}

      <IncidentMarker
        position={event.location}
        severity={event.severity === "info" ? "nominal" : event.severity}
        label={event.type.toUpperCase()}
        sublabel={`${event.platform} · ${event.cameraId}`}
        active={incidentActive}
        onSelect={() => onSelectCamera(event.cameraId)}
      />

      {showSightline && sourceCamera && (
        <Sightline
          from={sourceCamera.position}
          to={{ x: event.location.x, y: event.location.y + 0.4, z: event.location.z }}
          color={event.severity === "critical" ? TWIN.critical : TWIN.accent}
        />
      )}

      <DemoActors
        startedAt={demoStartedAt}
        running={demoRunning}
        incident={INCIDENT_POSITION as Vec3}
      />

      <gridHelper args={[96, 24, "#1b212a", "#171c24"]} position={[0, -0.12, 0]} />

      <CameraRig focus={focus} resetNonce={resetNonce} />
    </>
  );
}

export function DigitalTwin({ className, compact = false }: { className?: string; compact?: boolean }) {
  const {
    floor,
    setFloor,
    focus,
    resetNonce,
    resetView,
    selectedCameraId,
    selectCamera,
    selectedEvent,
    demoPhase,
    demoT,
    demoStartedAt,
    focusOn,
  } = useCommand();

  const [showSensors, setShowSensors] = useState(true);
  const demoRunning = demoPhase !== "idle";
  const incidentActive =
    demoPhase === "idle" || demoT >= CUES.twinFocus || selectedEvent.severity === "critical";
  const showSightline = demoPhase === "idle" ? true : demoT >= CUES.twinFocus;

  return (
    <div className={cn("relative h-full w-full overflow-hidden border border-border bg-background", className)}>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [30, 20, 32], fov: 42, near: 0.5, far: 400 }}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <Scene
            floor={floor}
            focus={focus}
            resetNonce={resetNonce}
            selectedCameraId={selectedCameraId}
            onSelectCamera={(id) => {
              const node = cameraById(id);
              selectCamera(id);
              if (node) focusOn(node.position, `${id} · ${node.label}`, id);
            }}
            event={selectedEvent}
            incidentActive={incidentActive}
            showSightline={showSightline}
            demoStartedAt={demoStartedAt}
            demoRunning={demoRunning}
            showSensors={showSensors}
          />
        </Suspense>
      </Canvas>

      {/* Header strip */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
        <div className="pointer-events-auto panel px-3 py-1.5">
          <div className="label-tech text-[10px] text-muted-foreground">Digital Twin</div>
          <div className="font-mono text-xs text-foreground">
            {selectedEvent.station} · {floor === "platform" ? "PLATFORM LEVEL" : "CONCOURSE LEVEL"}
          </div>
        </div>
        <div className="pointer-events-auto flex items-center gap-1">
          <div className="panel flex items-center">
            {(["concourse", "platform"] as FloorId[]).map((f) => (
              <button
                key={f}
                onClick={() => setFloor(f)}
                className={cn(
                  "label-tech px-2.5 py-1.5 text-[10px] transition-colors",
                  floor === f ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f === "concourse" ? "L1 Concourse" : "L2 Platform"}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowSensors((v) => !v)}
            title="Toggle sensor layer"
            className={cn(
              "panel p-2 transition-colors",
              showSensors ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Layers className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => focusOn(selectedEvent.location, selectedEvent.type, selectedEvent.cameraId)}
            title="Focus incident"
            className="panel p-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <Crosshair className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={resetView}
            title="Reset camera"
            className="panel p-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Footer strip */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-3">
        <div className="panel flex items-center gap-4 px-3 py-1.5">
          <Legend color="bg-primary" label="Camera" />
          <Legend color="bg-critical" label="Critical" />
          <Legend color="bg-warning" label="Warning" />
          <Legend color="bg-nominal" label="Sensor nominal" />
        </div>
        {focus && (
          <div className="panel flex items-center gap-2 border-l-2 border-l-primary px-3 py-1.5">
            <Maximize2 className="h-3 w-3 text-primary" />
            <span className="font-mono text-[11px] tracking-wide text-foreground">{focus.label}</span>
          </div>
        )}
        {!compact && selectedCameraId && (
          <div className="panel flex items-center gap-2 px-3 py-1.5">
            <Camera className="h-3 w-3 text-primary" />
            <span className="font-mono text-[11px] text-foreground">{selectedCameraId}</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {cameraById(selectedCameraId)?.label}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("h-1.5 w-1.5", color)} />
      <span className="label-tech text-[10px] text-muted-foreground">{label}</span>
    </span>
  );
}
