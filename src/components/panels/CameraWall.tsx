import { Video } from "lucide-react";

import { CameraFeed } from "@/components/common/CameraFeed";
import { feedFrame } from "@/data/cctv";
import { cameras } from "@/data/station";
import { CUES } from "@/demo/scenario";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

export function CameraWall({
  className,
  count = 6,
  columns = 3,
  title = "Live Camera Feeds",
}: {
  className?: string;
  count?: number;
  columns?: number;
  title?: string;
}) {
  const { selectedCameraId, selectCamera, focusOn, selectedEvent, demoPhase, demoT } = useCommand();

  const alertCam = selectedEvent.cameraId;
  const ordered = [
    ...cameras.filter((c) => c.id === alertCam),
    ...cameras.filter((c) => c.id !== alertCam),
  ].slice(0, count);

  const live = demoPhase !== "idle";
  const flagged = !live || demoT >= CUES.twinFocus;

  return (
    <section className={cn("flex min-h-0 flex-col border border-border bg-surface", className)}>
      <header className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <Video className="h-3.5 w-3.5 text-muted-foreground" />
          <h2 className="label-tech text-[11px] text-foreground">{title}</h2>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">
          {ordered.length} of {cameras.length} streams
        </span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {ordered.map((c) => {
            const isAlert = c.id === alertCam;
            const frame = feedFrame({
              cameraId: c.id,
              scene: c.scene,
              t: demoT,
              running: live,
              isPrimaryCamera: isAlert,
            });
            return (
              <CameraFeed
                key={c.id}
                scene={c.scene}
                src={frame.src}
                box={isAlert ? frame.box : undefined}
                people={frame.people}
                cameraId={c.id}
                label={c.label}
                status={c.status}
                timestamp={isAlert ? selectedEvent.timestamp : "LIVE"}
                marked={isAlert && flagged}
                markLabel={selectedEvent.object?.toUpperCase() ?? "DETECTION"}
                selected={selectedCameraId === c.id}
                dense
                onClick={() => {
                  selectCamera(c.id);
                  focusOn(c.position, `${c.id} · ${c.label}`, c.id);
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
