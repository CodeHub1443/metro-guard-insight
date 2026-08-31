import { Crosshair, Radio, ShieldCheck, UserCheck } from "lucide-react";

import { CameraFeed } from "@/components/common/CameraFeed";
import { Field, SeverityDot, StatusTag, severityBorder } from "@/components/common/severity";
import { cameraById } from "@/data/station";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

export function IncidentPanel({ className }: { className?: string }) {
  const { selectedEvent: e, statusOf, setStatus, focusOn, selectCamera } = useCommand();
  const status = statusOf(e);
  const camera = cameraById(e.cameraId);
  const primaryFrame = e.evidence[e.evidence.length - 1];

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
          <h2 className="label-tech text-[11px] text-foreground">{e.type}</h2>
          <span className="font-mono text-[10px] text-muted-foreground">{e.id}</span>
        </div>
        <StatusTag status={status} />
      </header>

      <div className="grid shrink-0 grid-cols-2 gap-x-3 gap-y-2 border-b border-border px-3 py-2.5">
        <Field label="What" value={e.object ?? e.type} tone="text-critical" />
        <Field label="Where" value={`${e.platform} · ${e.cameraId}`} />
        <Field label="When" value={`${e.timestamp} · ${e.date}`} />
        <Field label="Duration" value={e.duration} />
        <Field label="Confidence" value={`${(e.confidence * 100).toFixed(0)}%`} />
        <Field label="Assigned" value={e.assignedResponse} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {primaryFrame && (
          <div className="border-b border-border p-3">
            <CameraFeed
              scene={primaryFrame.scene}
              cameraId={e.cameraId}
              label={camera?.label ?? e.platform}
              timestamp={primaryFrame.time}
              marked={primaryFrame.marked ?? false}
              markLabel={e.object?.toUpperCase() ?? "DETECTION"}
              onClick={() => {
                selectCamera(e.cameraId);
                focusOn(e.location, `${e.id} · ${e.type}`, e.cameraId);
              }}
            />
          </div>
        )}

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
          onClick={() => focusOn(e.location, `${e.id} · ${e.type}`, e.cameraId)}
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
