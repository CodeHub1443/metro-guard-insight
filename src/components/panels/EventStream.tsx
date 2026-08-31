import { ListFilter } from "lucide-react";

import { SeverityDot, StatusTag } from "@/components/common/severity";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

export function EventStream({ className, limit }: { className?: string; limit?: number }) {
  const { events, selectedEventId, selectEvent, statusOf, focusOn } = useCommand();
  const list = limit ? events.slice(0, limit) : events;

  return (
    <section className={cn("flex min-h-0 flex-col border border-border bg-surface", className)}>
      <header className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <ListFilter className="h-3.5 w-3.5 text-muted-foreground" />
          <h2 className="label-tech text-[11px] text-foreground">Event Stream</h2>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">{list.length} records</span>
      </header>

      <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
        {list.map((e) => {
          const selected = e.id === selectedEventId;
          return (
            <li key={e.id}>
              <button
                onClick={() => {
                  selectEvent(e.id);
                  focusOn(e.location, `${e.id} · ${e.type}`, e.cameraId);
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 border-l-2 px-3 py-2 text-left transition-colors",
                  selected
                    ? "border-l-primary bg-primary/5"
                    : "border-l-transparent hover:bg-surface-raised",
                )}
              >
                <SeverityDot severity={e.severity} pulse={statusOf(e) === "ACTIVE"} />
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                  {e.timestamp}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-mono text-[11px] text-foreground">
                    {e.type}
                  </span>
                  <span className="label-tech block truncate text-[9px] text-muted-foreground">
                    {e.platform} · {e.cameraId} · {e.date}
                  </span>
                </span>
                <StatusTag status={statusOf(e)} />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
