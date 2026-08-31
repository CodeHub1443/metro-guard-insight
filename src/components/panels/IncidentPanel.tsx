import { Crosshair, Radio, ShieldCheck, UserCheck } from "lucide-react";

import { CameraFeed } from "@/components/common/CameraFeed";
import { Field, SeverityDot, StatusTag, severityBorder } from "@/components/common/severity";
import { feedFrame } from "@/data/cctv";
import { cameraById } from "@/data/station";
import { persistenceClock } from "@/demo/scenario";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

export function IncidentPanel({ className }: { className?: string }) {
  const {
    selectedEvent: e,
    statusOf,
    setStatus,
    focusOn,
    selectCamera,
    demoPhase,
    demoT,
  } = useCommand();
  const status = statusOf(e);
  const camera = cameraById(e.cameraId);
  const live = demoPhase !== "idle";
  const frame = feedFrame({
    cameraId: e.cameraId,
    scene: camera?.scene ?? "platform-object",
    t: demoT,
    running: live,
    isPrimaryCamera: true,
  });
  const duration = live && e.severity === "critical" ? persistenceClock(demoT) : e.duration;

  return (
    <section
      className={cn(
        "flex min-h-0 flex-col border border-l-2 border-border bg-surface",
        severityBorder(e.severity),
        className,
      )}
    >
      <header className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <SeverityDot severity={e.severity} pulse />
          <h2 className="label-tech text-[11px] text-foreground">Active incident</h2>
        </div>
        <StatusTag status={status} />
      </header>

      <div className="shrink-0 border-b border-border px-3 py-2.5">
        <div className="label-tech text-[20px] leading-none text-critical">{e.type}</div>
        <div className="mt-1.5 flex items-baseline gap-2 font-mono text-[14px] text-foreground">
          <span>{e.platform.toUpperCase()}</span>
          <span className="text-border-strong">·</span>
          <span>{e.cameraId}</span>
          <span className="text-border-strong">·</span>
          <span className="tabular-nums">{e.timestamp}</span>
        </div>
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-x-3 gap-y-2 border-b border-border px-3 py-2.5">
        <Field label="What" value={e.object ?? e.type} tone="text-critical" big />
        <Field label="Stationary" value={duration} big />
        <Field label="Assigned" value={e.assignedResponse} />
        <Field label="Confidence" value={`${(e.confidence * 100).toFixed(0)}%`} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="border-b border-border p-3">
          <CameraFeed
            scene={camera?.scene ?? "platform-object"}
            src={frame.src}
            box={frame.box}
            people={frame.people}
            cameraId={e.cameraId}
            label={camera?.label ?? e.platform}
            timestamp={e.timestamp}
            height="h-32"
            marked
            markLabel={e.object?.toUpperCase() ?? "DETECTION"}
            onClick={() => {
              selectCamera(e.cameraId);
              focusOn(e.location, `${e.type.toUpperCase()} · ${e.platform}`, e.cameraId);
            }}
          />
        </div>

        <div className="space-y-2 px-3 py-2.5">
          <div>
            <div className="label-tech text-[9px] text-muted-foreground">Context</div>
            <p className="font-mono text-[11px] leading-relaxed text-foreground">{e.context}</p>
          </div>
          <div>
            <div className="label-tech text-[9px] text-muted-foreground">Action taken</div>
            <p className="font-mono text-[11px] leading-relaxed text-foreground">{e.action}</p>
          </div>
        </div>
      </div>

      <footer className="grid shrink-0 grid-cols-4 divide-x divide-border border-t border-border">
        <Action
          icon={<Crosshair className="h-3 w-3" />}
          label="Locate"
          onClick={() => focusOn(e.location, `${e.type.toUpperCase()} · ${e.platform}`, e.cameraId)}
        />
        <Action
          icon={<UserCheck className="h-3 w-3" />}
          label="Acknowledge"
          onClick={() => setStatus(e.id, "ACKNOWLEDGED")}
          disabled={status === "ACKNOWLEDGED"}
        />
        <Action
          icon={<Radio className="h-3 w-3" />}
          label="Dispatch"
          onClick={() => setStatus(e.id, "DISPATCHED")}
          disabled={status === "DISPATCHED"}
        />
        <Action
          icon={<ShieldCheck className="h-3 w-3" />}
          label="Resolve"
          onClick={() => setStatus(e.id, "RESOLVED")}
          disabled={status === "RESOLVED"}
        />
      </footer>
    </section>
  );
}

function Action({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "label-tech flex items-center justify-center gap-1.5 px-2 py-2 text-[10px] transition-colors",
        disabled
          ? "cursor-default text-muted-foreground/50"
          : "text-muted-foreground hover:bg-primary/10 hover:text-primary",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
