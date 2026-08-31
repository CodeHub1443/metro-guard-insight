import { AlertTriangle, VideoOff } from "lucide-react";

import type { CameraScene, CameraStatus } from "@/data/types";
import { cn } from "@/lib/utils";

/**
 * Synthetic CCTV frame. Deterministic, dependency-free stand-in for a real
 * video stream — swap the inner render for an HLS/WebRTC <video> later.
 */
export function CameraFeed({
  scene,
  cameraId,
  label,
  status = "ONLINE",
  timestamp,
  marked,
  markLabel = "OBJECT",
  selected,
  onClick,
  className,
  dense,
}: {
  scene: CameraScene;
  cameraId: string;
  label: string;
  status?: CameraStatus;
  timestamp: string;
  marked?: boolean;
  markLabel?: string;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  dense?: boolean;
}) {
  const offline = status === "OFFLINE" || scene === "offline";

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative block aspect-video w-full overflow-hidden border bg-background text-left transition-colors",
        selected ? "border-primary" : "border-border hover:border-border-strong",
        marked && "border-critical",
        className,
      )}
    >
      {offline ? (
        <div className="flex h-full w-full items-center justify-center bg-surface">
          <VideoOff className="h-4 w-4 text-muted-foreground" />
        </div>
      ) : (
        <SceneRender scene={scene} marked={marked} markLabel={markLabel} />
      )}

      <div className="scanlines pointer-events-none absolute inset-0 opacity-40" />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-1.5 py-1">
        <span className="font-mono text-[10px] tracking-wider text-foreground/90">{cameraId}</span>
        <span className="flex items-center gap-1">
          {status === "DEGRADED" && <AlertTriangle className="h-2.5 w-2.5 text-warning" />}
          <span
            className={cn(
              "h-1.5 w-1.5",
              offline ? "bg-muted-foreground" : status === "DEGRADED" ? "bg-warning" : "bg-nominal",
            )}
          />
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-background/70 px-1.5 py-0.5">
        <span className={cn("label-tech truncate text-[9px] text-muted-foreground", dense && "text-[8px]")}>
          {label}
        </span>
        <span className="font-mono text-[9px] text-muted-foreground">{timestamp}</span>
      </div>

      {marked && !offline && (
        <div className="pointer-events-none absolute inset-x-0 top-5 flex justify-center">
          <span className="label-tech bg-critical/90 px-1.5 py-px text-[9px] text-critical-foreground">
            {markLabel}
          </span>
        </div>
      )}
    </button>
  );
}

function SceneRender({
  scene,
  marked,
  markLabel,
}: {
  scene: CameraScene;
  marked?: boolean | undefined;
  markLabel?: string | undefined;
}) {
  return (
    <div className="absolute inset-0 bg-[oklch(0.22_0.015_252)]">
      {/* ceiling / far wall */}
      <div className="absolute inset-x-0 top-0 h-[38%] bg-[oklch(0.26_0.015_252)]" />
      <div className="absolute inset-x-0 top-[38%] h-px bg-[oklch(0.34_0.015_252)]" />

      {/* floor perspective lines */}
      <div className="absolute inset-x-0 bottom-0 top-[38%] overflow-hidden">
        {[18, 34, 52, 74].map((p) => (
          <div
            key={p}
            className="absolute inset-x-0 h-px bg-[oklch(0.30_0.015_252)]"
            style={{ top: `${p}%` }}
          />
        ))}
        <div className="absolute inset-y-0 left-[14%] w-px rotate-[6deg] bg-[oklch(0.30_0.015_252)]" />
        <div className="absolute inset-y-0 right-[14%] w-px -rotate-[6deg] bg-[oklch(0.30_0.015_252)]" />
      </div>

      {(scene === "platform-empty" || scene === "platform-person" || scene === "platform-object") && (
        <>
          {/* platform edge strip */}
          <div className="absolute inset-x-0 bottom-[14%] h-1.5 bg-[oklch(0.45_0.07_74)]/50" />
          {/* train body */}
          <div className="absolute inset-x-0 bottom-0 h-[14%] bg-[oklch(0.27_0.02_252)]" />
          {/* columns */}
          <div className="absolute bottom-[16%] left-[22%] h-[34%] w-2 bg-[oklch(0.30_0.015_252)]" />
          <div className="absolute bottom-[16%] right-[26%] h-[30%] w-2 bg-[oklch(0.30_0.015_252)]" />
        </>
      )}

      {scene === "platform-person" && (
        <>
          <Figure left="34%" bottom="20%" h="26%" />
          <Figure left="52%" bottom="22%" h="23%" />
          <Figure left="68%" bottom="19%" h="27%" />
        </>
      )}

      {scene === "platform-object" && (
        <>
          <Figure left="18%" bottom="21%" h="24%" dim />
          <Figure left="80%" bottom="23%" h="22%" dim />
          {/* the unattended object */}
          <div className="absolute bottom-[17%] left-[47%] h-[9%] w-[5%] bg-[oklch(0.18_0.01_252)]" />
          {marked && (
            <div className="absolute bottom-[15%] left-[44%] h-[14%] w-[11%] border border-critical">
              <span className="label-tech absolute -top-3.5 left-0 bg-critical px-1 text-[8px] text-critical-foreground">
                {markLabel}
              </span>
            </div>
          )}
        </>
      )}

      {scene === "concourse" && (
        <>
          <div className="absolute inset-x-[10%] top-[24%] h-[10%] bg-[oklch(0.24_0.015_252)]" />
          <Figure left="28%" bottom="24%" h="22%" />
          <Figure left="46%" bottom="26%" h="20%" />
          <Figure left="62%" bottom="23%" h="23%" />
        </>
      )}

      {scene === "gates" && (
        <>
          {[26, 40, 54, 68].map((l) => (
            <div
              key={l}
              className="absolute bottom-[18%] h-[16%] w-[6%] bg-[oklch(0.29_0.015_252)]"
              style={{ left: `${l}%` }}
            />
          ))}
          <Figure left="33%" bottom="26%" h="21%" />
          <Figure left="60%" bottom="27%" h="20%" />
        </>
      )}

      {scene === "corridor" && (
        <>
          <div className="absolute left-1/2 top-[42%] h-[26%] w-[16%] -translate-x-1/2 bg-[oklch(0.26_0.015_252)]" />
          <Figure left="46%" bottom="24%" h="24%" dim />
        </>
      )}

      {scene === "escalator" && (
        <>
          <div className="absolute bottom-[10%] left-[26%] h-[52%] w-[48%] -skew-y-[18deg] bg-[oklch(0.25_0.015_252)]" />
          <Figure left="40%" bottom="34%" h="20%" />
          <Figure left="54%" bottom="26%" h="20%" />
        </>
      )}

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_35%,oklch(0.12_0.01_252/0.55)_100%)]" />
    </div>
  );
}

function Figure({
  left,
  bottom,
  h,
  dim,
}: {
  left: string;
  bottom: string;
  h: string;
  dim?: boolean;
}) {
  return (
    <div
      className={cn("absolute w-[3%] rounded-t-full bg-[oklch(0.55_0.02_252)]", dim && "opacity-60")}
      style={{ left, bottom, height: h }}
    />
  );
}
