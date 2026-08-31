import { Database, History } from "lucide-react";
import { useMemo } from "react";

import { SeverityDot } from "@/components/common/severity";
import { allEvents } from "@/data/events";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

/**
 * Event Memory — the differentiator: TDI recalls prior context for the same
 * location, camera and event type rather than treating each alert as new.
 */
export function EventMemory({ className }: { className?: string }) {
  const { selectedEvent, selectEvent, focusOn } = useCommand();

  const related = useMemo(
    () =>
      allEvents.filter(
        (e) =>
          e.id !== selectedEvent.id &&
          (e.type === selectedEvent.type ||
            e.platform === selectedEvent.platform ||
            e.cameraId === selectedEvent.cameraId),
      ),
    [selectedEvent],
  );

  const sameType = related.filter((e) => e.type === selectedEvent.type);
  const resolvedRate = related.length
    ? Math.round((related.filter((e) => e.status === "RESOLVED").length / related.length) * 100)
    : 0;

  return (
    <section className={cn("flex min-h-0 flex-col border border-border bg-surface", className)}>
      <header className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <Database className="h-3.5 w-3.5 text-primary" />
          <h2 className="label-tech text-[11px] text-foreground">Event Memory</h2>
        </div>
        <span className="label-tech text-[9px] text-muted-foreground">Historical recall</span>
      </header>

      <div className="shrink-0 border-b border-border bg-surface-raised/60 px-3 py-2">
        <p className="font-mono text-[11px] leading-relaxed text-foreground">
          {sameType.length > 0 ? (
            <>
              <span className="text-primary">{sameType.length}</span> prior{" "}
              {selectedEvent.type.toLowerCase()} event
              {sameType.length === 1 ? "" : "s"} recorded at {selectedEvent.station}. Most recent:{" "}
              {sameType[0]?.date} {sameType[0]?.timestamp} — {sameType[0]?.action}
            </>
          ) : (
            <>No prior events of this class recorded at {selectedEvent.station}.</>
          )}
        </p>
      </div>

      <div className="grid shrink-0 grid-cols-3 divide-x divide-border border-b border-border">
        <Stat label="Linked records" value={String(related.length)} />
        <Stat label="Same location" value={String(related.filter((e) => e.platform === selectedEvent.platform).length)} />
        <Stat label="Resolved" value={`${resolvedRate}%`} />
      </div>

      <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
        {related.map((e) => (
          <li key={e.id}>
            <button
              onClick={() => {
                selectEvent(e.id);
                focusOn(e.location, `${e.type.toUpperCase()} · ${e.platform}`, e.cameraId);
              }}
              className={cn(
                "flex w-full items-start gap-2.5 px-3 py-2 text-left transition-colors hover:bg-surface-raised",
                selectedEvent.id === e.id && "bg-surface-raised",
              )}
            >
              <SeverityDot severity={e.severity} />
              <span className="min-w-0 flex-1">
                <span className="label-tech block text-[10px] tabular-nums text-muted-foreground">
                  {shortDate(e.date)} · {e.timestamp.slice(0, 5)}
                </span>
                <span className="label-tech mt-0.5 block truncate text-[13px] text-foreground">
                  {e.type}
                </span>
                <span className="mt-0.5 block truncate font-mono text-[11px] text-muted-foreground">
                  {e.platform} · {e.cameraId}
                </span>
              </span>
              <History className="mt-[3px] h-3 w-3 shrink-0 text-border-strong" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** 2026-08-29 → "29 AUG" */
function shortDate(iso: string) {
  const [, m, d] = iso.split("-");
  const month = MONTHS[Number(m) - 1] ?? "";
  return `${d} ${month}`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-3 py-1.5">
      <div className="label-tech text-[9px] text-muted-foreground">{label}</div>
      <div className="font-mono text-sm tabular-nums text-foreground">{value}</div>
    </div>
  );
}
