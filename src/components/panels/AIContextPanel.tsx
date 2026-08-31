import { Brain } from "lucide-react";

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

/** Reasoning phases shown down the left rail of the timeline. */
const KIND_PHASE: Record<ReasoningClass, string> = {
  spatial: "DETECTION",
  behavioral: "CONTEXT",
  temporal: "PERSISTENCE",
  decision: "DECISION",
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
          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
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

      {/* System conclusion */}
      <div className="shrink-0 border-b border-border bg-surface-raised/60 px-3 py-3">
        <div className="label-tech text-[9px] text-muted-foreground">System conclusion</div>
        {conclusionReady ? (
          <>
            <div className="label-tech mt-1 text-[19px] leading-none text-critical">
              {selectedEvent.type}
            </div>
            <p className="mt-2 font-mono text-[12px] leading-snug text-foreground">
              {selectedEvent.object
                ? `${selectedEvent.object} remains unattended after associated person leaves the monitored area.`
                : selectedEvent.context}
            </p>
            <div className="mt-2 flex items-baseline gap-2 font-mono text-[13px] text-foreground">
              <span>{selectedEvent.platform.toUpperCase()}</span>
              <span className="text-border-strong">·</span>
              <span>{selectedEvent.cameraId}</span>
              <span className="text-border-strong">·</span>
              <span className="tabular-nums text-critical">{persistence}</span>
            </div>
          </>
        ) : (
          <p className="mt-1 font-mono text-[12px] leading-relaxed text-muted-foreground">
            Evaluating observation sequence…
          </p>
        )}
      </div>

      {/* Reasoning timeline */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <ol className="divide-y divide-border">
          {steps.map((step, i) => {
            const shown = i < visibleCount;
            const isLatest = live && i === visibleCount - 1;
            const prevPhase = i > 0 ? KIND_PHASE[steps[i - 1]!.kind] : null;
            const phase = KIND_PHASE[step.kind];
            return (
              <li
                key={`${step.time}-${i}`}
                className={cn(
                  "px-3 py-2 transition-opacity duration-300",
                  shown ? "opacity-100" : "opacity-25",
                  isLatest && "bg-primary/5",
                )}
              >
                {phase !== prevPhase && (
                  <div className="label-tech mb-1 text-[9px] text-muted-foreground">{phase}</div>
                )}
                <div className="flex items-start gap-2.5">
                  <span className="mt-[3px] font-mono text-[10px] tabular-nums text-muted-foreground">
                    {step.time}
                  </span>
                  <span
                    className={cn(
                      "mt-[7px] h-1.5 w-1.5 shrink-0",
                      isLatest ? "bg-primary" : shown ? "bg-border-strong" : "bg-border",
                    )}
                  />
                  <span className="min-w-0 flex-1 font-mono text-[12px] leading-snug text-foreground">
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
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <footer className="grid shrink-0 grid-cols-3 divide-x divide-border border-t border-border">
        <Metric label="Persistence" value={persistence} tone="text-critical" strong />
        <Metric label="Event status" value={statusOf(selectedEvent)} strong />
        <Metric label="Model" value="TDI-VX / OBJ-PERSIST" />
      </footer>
    </section>
  );
}

function Metric({
  label,
  value,
  tone,
  strong,
}: {
  label: string;
  value: string;
  tone?: string;
  strong?: boolean;
}) {
  return (
    <div className="px-3 py-1.5">
      <div className="label-tech text-[9px] text-muted-foreground">{label}</div>
      <div
        className={cn(
          "truncate font-mono tabular-nums",
          strong ? "text-[13px] text-foreground" : "text-[10px] text-muted-foreground",
          tone,
        )}
      >
        {value}
      </div>
    </div>
  );
}
