import { createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";

import { CameraFeed } from "@/components/common/CameraFeed";
import { EventStream } from "@/components/panels/EventStream";
import { Field } from "@/components/common/severity";
import { sceneObjectBox } from "@/data/cctv";
import { cameraById } from "@/data/station";

import { useCommand } from "@/state/command-context";

export const Route = createFileRoute("/evidence")({
  head: () => ({
    meta: [
      { title: "Evidence — TDI Metro Security Intelligence" },
      {
        name: "description",
        content:
          "Frame-by-frame evidence package for metro security incidents, with timestamps, camera provenance and the AI reasoning chain behind each conclusion.",
      },
      { property: "og:title", content: "Evidence — TDI Metro Security Intelligence" },
      {
        property: "og:description",
        content: "Timestamped evidence frames and reasoning provenance for security incidents.",
      },
    ],
  }),
  component: EvidencePage,
});

function EvidencePage() {
  const { selectedEvent: e } = useCommand();
  const camera = cameraById(e.cameraId);

  return (
    <div className="grid h-full grid-cols-1 gap-2 p-2 xl:grid-cols-[1fr_2.4fr]">
      <EventStream />

      <section className="flex min-h-0 flex-col border border-border bg-surface">
        <header className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
          <div className="flex items-center gap-2">
            <FileText className="h-3.5 w-3.5 text-primary" />
            <h2 className="label-tech text-[11px] text-foreground">
              Evidence Package · {e.id}
            </h2>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">
            {e.evidence.length} frames · chain of custody sealed
          </span>
        </header>

        <div className="grid shrink-0 grid-cols-4 gap-3 border-b border-border px-3 py-2.5">
          <Field label="Event" value={e.type} />
          <Field label="Camera" value={`${e.cameraId} · ${camera?.label ?? e.platform}`} />
          <Field label="Recorded" value={`${e.date} ${e.timestamp}`} />
          <Field label="Response" value={e.assignedResponse} />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {e.evidence.map((frame) => (
              <figure key={frame.id} className="border border-border bg-background">
                <CameraFeed
                  scene={frame.scene}
                  cameraId={frame.scene === "platform-fire" ? "CAM-018" : e.cameraId}
                  label={frame.id}
                  timestamp={frame.time}
                  marked={frame.marked ?? false}
                  box={sceneObjectBox[frame.scene]}
                  markLabel={frame.markLabel ?? e.object?.toUpperCase() ?? "DETECTION"}
                  dense
                />

                <figcaption className="border-t border-border px-2 py-1.5">
                  <div className="font-mono text-[10px] tabular-nums text-muted-foreground">
                    {frame.time}
                  </div>
                  <div className="font-mono text-[11px] leading-snug text-foreground">
                    {frame.caption}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-4 border border-border">
            <div className="border-b border-border px-3 py-1.5">
              <span className="label-tech text-[10px] text-foreground">Reasoning provenance</span>
            </div>
            <ol className="divide-y divide-border">
              {e.reasoning.map((step, i) => (
                <li key={i} className="flex items-center gap-3 px-3 py-1.5">
                  <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                    {step.time}
                  </span>
                  <span className="font-mono text-[11px] text-foreground">{step.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
