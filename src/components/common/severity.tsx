import type { EventStatus, Severity } from "@/data/types";
import { cn } from "@/lib/utils";

export const severityText = (s: Severity) =>
  s === "critical"
    ? "text-critical"
    : s === "warning"
      ? "text-warning"
      : s === "nominal"
        ? "text-nominal"
        : "text-muted-foreground";

export const severityBg = (s: Severity) =>
  s === "critical"
    ? "bg-critical"
    : s === "warning"
      ? "bg-warning"
      : s === "nominal"
        ? "bg-nominal"
        : "bg-muted-foreground";

export const severityBorder = (s: Severity) =>
  s === "critical"
    ? "border-l-critical"
    : s === "warning"
      ? "border-l-warning"
      : s === "nominal"
        ? "border-l-nominal"
        : "border-l-border-strong";

export function SeverityDot({ severity, pulse }: { severity: Severity; pulse?: boolean }) {
  return (
    <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
      {pulse && severity === "critical" && (
        <span className="absolute h-2.5 w-2.5 animate-ping bg-critical/60" />
      )}
      <span className={cn("h-1.5 w-1.5", severityBg(severity))} />
    </span>
  );
}

export function StatusTag({ status }: { status: EventStatus }) {
  const tone =
    status === "ACTIVE"
      ? "border-critical/50 text-critical"
      : status === "NOTIFIED" || status === "DISPATCHED"
        ? "border-warning/50 text-warning"
        : status === "ACKNOWLEDGED"
          ? "border-primary/50 text-primary"
          : "border-border-strong text-muted-foreground";
  return (
    <span className={cn("label-tech border px-1.5 py-px text-[10px]", tone)}>{status}</span>
  );
}

export function Field({
  label,
  value,
  tone,
  big,
}: {
  label: string;
  value: React.ReactNode;
  tone?: string;
  big?: boolean;
}) {
  return (
    <div className="min-w-0">
      <div className="label-tech text-[9px] text-muted-foreground">{label}</div>
      <div
        className={cn(
          "truncate font-mono text-foreground",
          big ? "text-[15px] leading-tight" : "text-[11px]",
          tone,
        )}
      >
        {value}
      </div>
    </div>
  );
}
