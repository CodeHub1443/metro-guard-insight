import { Play, RotateCw, Square } from "lucide-react";

import { SCENARIO_DURATION, currentBeat, stageIndex } from "@/demo/scenario";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

const STAGES = ["SEE", "UNDERSTAND", "LOCATE", "ALERT", "RESPOND"] as const;

export function DemoControl() {
  const { demoPhase, demoT, runScenario, stopScenario } = useCommand();
  const running = demoPhase === "running";
  const complete = demoPhase === "complete";
  const beat = currentBeat(demoT);
  const active = demoPhase === "idle" ? -1 : stageIndex(beat.stage);
  const progress = Math.min(100, (demoT / SCENARIO_DURATION) * 100);

  return (
    <section className="border border-border bg-surface">
      <div className="flex items-stretch">
        <button
          onClick={runScenario}
          className={cn(
            "flex shrink-0 items-center gap-2 border-r border-border px-4 py-3 transition-colors",
            running
              ? "bg-critical/10 text-critical"
              : "bg-primary/10 text-primary hover:bg-primary/20",
          )}
        >
          {complete ? (
            <RotateCw className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" fill="currentColor" />
          )}
          <span className="label-tech text-[12px]">
            {complete ? "Replay Scenario" : running ? "Scenario Running" : "Run Security Scenario"}
          </span>
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-4 px-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {STAGES.map((s, i) => (
              <div key={s} className="flex min-w-0 flex-1 items-center gap-2">
                <div className="min-w-0 flex-1">
                  <div
                    className={cn(
                      "h-[3px] w-full transition-colors",
                      demoPhase === "idle"
                        ? "bg-border"
                        : i < active
                          ? "bg-primary/60"
                          : i === active
                            ? "bg-primary"
                            : "bg-border",
                    )}
                  />
                  <div
                    className={cn(
                      "label-tech mt-1 truncate text-[9px] transition-colors",
                      i === active && demoPhase !== "idle"
                        ? "text-primary"
                        : i < active
                          ? "text-foreground"
                          : "text-muted-foreground",
                    )}
                  >
                    {s}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden min-w-[280px] max-w-[380px] shrink-0 border-l border-border pl-4 md:block">
            <div className="label-tech text-[9px] text-muted-foreground">
              {demoPhase === "idle" ? "Scenario standby" : "Current step"}
            </div>
            <div className="truncate font-mono text-[11px] text-foreground">
              {demoPhase === "idle" ? "Unattended object · Platform 2 · CAM-041" : beat.label}
            </div>
          </div>

          {demoPhase !== "idle" && (
            <button
              onClick={stopScenario}
              title="Stop scenario"
              className="shrink-0 border border-border p-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Square className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
      <div className="h-px w-full bg-border">
        <div
          className="h-px bg-primary transition-[width] duration-100 ease-linear"
          style={{ width: `${demoPhase === "idle" ? 0 : progress}%` }}
        />
      </div>
    </section>
  );
}
