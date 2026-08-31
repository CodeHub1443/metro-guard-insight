import { AlertTriangle, VideoOff } from "lucide-react";

import { imageForScene, peopleForScene, type FeedBox } from "@/data/cctv";
import type { CameraScene, CameraStatus } from "@/data/types";
import { cn } from "@/lib/utils";


/**
 * CCTV frame. Renders a realistic surveillance still with the compressed,
 * flat-exposure treatment of a real camera stream — swap the <img> for an
 * HLS/WebRTC <video> later without touching any caller.
 */
export function CameraFeed({
  scene,
  src,
  cameraId,
  label,
  status = "ONLINE",
  timestamp,
  marked,
  markLabel = "OBJECT",
  box,
  people,
  showPeople = true,
  selected,
  onClick,
  className,
  dense,
  height,
}: {
  scene: CameraScene;
  /** Explicit frame source; falls back to the scene still. */
  src?: string | null;
  cameraId: string;
  label: string;
  status?: CameraStatus;
  timestamp: string;
  marked?: boolean;
  markLabel?: string;
  box?: FeedBox | undefined;
  /** Person detection boxes; defaults to the scene's known detections. */
  people?: FeedBox[] | undefined;
  showPeople?: boolean;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  dense?: boolean;
  /** Fixed height class (e.g. "h-32"); replaces the default 16:9 box. */
  height?: string;
}) {
  const offline = status === "OFFLINE" || scene === "offline";
  const image = src ?? imageForScene(scene);
  const persons = showPeople ? (people ?? peopleForScene(scene)) : [];


  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative block w-full overflow-hidden border bg-background text-left transition-colors",
        height ?? "aspect-video",
        selected ? "border-primary" : "border-border hover:border-border-strong",
        marked && "border-critical",
        className,
      )}
    >
      {offline || !image ? (
        <div className="flex h-full w-full items-center justify-center bg-surface">
          <VideoOff className="h-4 w-4 text-muted-foreground" />
        </div>
      ) : (
        <>
          <img
            src={image}
            alt={`${cameraId} — ${label}`}
            loading="lazy"
            className={cn(
              "absolute inset-0 h-full w-full object-cover",
              status === "DEGRADED" && "opacity-70 blur-[0.4px]",
            )}
            style={{ filter: "contrast(1.08) saturate(0.72) brightness(0.92)" }}
          />
          {/* compression / low-light noise treatment */}
          <div className="pointer-events-none absolute inset-0 bg-[oklch(0.18_0.02_252)]/25 mix-blend-multiply" />

          {persons.map((p, i) => (
            <div
              key={`p-${i}`}
              className="pointer-events-none absolute border border-primary/80"
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: `${p.width}%`,
                height: `${p.height}%`,
              }}
            >
              <span
                className={cn(
                  "label-tech absolute -top-[12px] left-0 whitespace-nowrap bg-primary/85 px-0.5 text-primary-foreground",
                  dense ? "text-[7px] leading-[11px]" : "text-[8px] leading-[12px]",
                )}
              >
                person_{i + 1}
              </span>
            </div>
          ))}


          {marked && box && (
            <div
              className="pointer-events-none absolute border-2 border-critical"
              style={{
                left: `${box.left}%`,
                top: `${box.top}%`,
                width: `${box.width}%`,
                height: `${box.height}%`,
              }}
            >
              <span className="label-tech absolute -top-[15px] left-0 whitespace-nowrap bg-critical px-1 text-[9px] leading-[14px] text-critical-foreground">
                {markLabel}
              </span>
            </div>
          )}
        </>
      )}

      <div className="scanlines pointer-events-none absolute inset-0 opacity-25" />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-background/70 to-transparent px-1.5 py-1">
        <span className="font-mono text-[10px] tracking-wider text-foreground/95">{cameraId}</span>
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

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-background/75 px-1.5 py-0.5">
        <span className={cn("label-tech truncate text-[9px] text-muted-foreground", dense && "text-[8px]")}>
          {label}
        </span>
        <span className="font-mono text-[10px] tabular-nums text-foreground/90">{timestamp}</span>
      </div>

      {marked && !offline && !box && (
        <div className="pointer-events-none absolute inset-x-0 top-5 flex justify-center">
          <span className="label-tech bg-critical/90 px-1.5 py-px text-[9px] text-critical-foreground">
            {markLabel}
          </span>
        </div>
      )}
    </button>
  );
}
