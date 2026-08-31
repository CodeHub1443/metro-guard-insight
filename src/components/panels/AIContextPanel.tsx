import { Brain, ChevronRight } from "lucide-react";

import type { ReasoningClass } from "@/data/types";
import { CUES, persistenceClock, reasoningRevealAt } from "@/demo/scenario";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

const KIND_LABEL: Record<ReasoningClass, string> = {
  temporal: "TEMPORAL",
  spatial: "SPATIAL",
  behavioral: "BEHAVIOURAL",
  decision: "DECISION",
};

const KIND_TONE: Record<ReasoningClass, string> = {
  temporal: "text-primary border-primary/40",
  spatial: "text-nominal border-nominal/40",
  behavioral: "text-warning border-warning/40",
  decision: "text-critical border-critical/40",
};

export function AIContextPanel({ className }: { className?: string }) {
  const { selectedEvent, demoPhase, demoT, statusOf } = useCommand();
  const isPrimary = selectedEvent.id === "EVT-2451";
  const live = demoPhase !== "idle" && isPrimary;

  const steps = selectedEvent.reasoning;
  const visibleCount = live
    ? reasoningRevealAt.filter((at) => demoT >= at).length
    : steps.length;
  const persistence = live ? persistenceClock(demoT) : selectedEvent.duration;
  const conclusionReady = !live || demoT >= CUES.twinFocus;

  return (
    <section className={cn("flex min-h-0 flex-col border border-border bg-surface", className)}>
      <header className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <Brain className="h-3.5 w-3.5 text-primary" />
          <h2 className="label-tech text-[11px] text-foreground">AI Context &amp; Reasoning</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="label-tech text-[9px] text-muted-foreground">Confidence</span>
          <span className="font-mono text-xs tabular-nums text-foreground">
            {(selectedEvent.confidence * 100).toFixed(0)}%
          </span>
          <span
            className={cn(
              "h-1.5 w-1.5",
              live && demoT < CUES.summary ? "animate-pulse bg-primary" : "bg-nominal",
            )}
          />
        </div>
      </header>

      {/* Conclusion */}
      <div className="shrink-0 border-b border-border bg-surface-raised/60 px-3 py-2.5">
        <div className="label-tech text-[9px] text-muted-foreground">System conclusion</div>
        {conclusionReady ? (
          <p className="mt-1 font-mono text-[12px] leading-relaxed text-foreground">
            {selectedEvent.object ? `${selectedEvent.object} ` : ""}
            <span className="text-critical">{selectedEvent.type.toLowerCase()}</span> detected at{" "}
            {selectedEvent.platform}, {selectedEvent.cameraId} — stationary for{" "}
            <span className="tabular-nums">{persistence}</span>.{" "}
            {selectedEvent.context}
          </p>
        ) : (
          <p className="mt-1 font-mono text-[12px] leading-relaxed text-muted-foreground">
            Evaluating observation sequence…
          </p>
        )}
      </div>

      {/* Reasoning chain */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <ol className="divide-y divide-border">
          {steps.map((step, i) => {
            const shown = i < visibleCount;
            const isLatest = live && i === visibleCount - 1;
            return (
              <li
                key={`${step.time}-${i}`}
                className={cn(
                  "flex items-start gap-2.5 px-3 py-2 transition-opacity duration-300",
                  shown ? "opacity-100" : "opacity-25",
                  isLatest && "bg-primary/5",
                )}
              >
                <span className="mt-[3px] font-mono text-[10px] tabular-nums text-muted-foreground">
                  {step.time}
                </span>
                <ChevronRight
                  className={cn(
                    "mt-[2px] h-3 w-3 shrink-0",
                    isLatest ? "text-primary" : "text-border-strong",
                  )}
                />
                <span className="min-w-0 flex-1 font-mono text-[11px] leading-snug text-foreground">
                  {step.text}
                </span>
                <span
                  className={cn(
                    "label-tech shrink-0 border px-1 py-px text-[8px]",
                    KIND_TONE[step.kind],
                  )}
                >
                  {KIND_LABEL[step.kind]}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <footer className="grid shrink-0 grid-cols-3 divide-x divide-border border-t border-border">
        <Metric label="Persistence" value={persistence} tone="text-critical" />
        <Metric label="Event status" value={statusOf(selectedEvent)} />
        <Metric label="Model" value="TDI-VX / OBJ-PERSIST" />
      </footer>
    </section>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="px-3 py-1.5">
      <div className="label-tech text-[9px] text-muted-foreground">{label}</div>
      <div className={cn("truncate font-mono text-[11px] tabular-nums text-foreground", tone)}>
        {value}
      </div>
    </div>
  );
}
