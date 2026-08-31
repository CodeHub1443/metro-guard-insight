import { createFileRoute } from "@tanstack/react-router";

import { AIContextPanel } from "@/components/panels/AIContextPanel";
import { CameraWall } from "@/components/panels/CameraWall";
import { DemoControl } from "@/components/panels/DemoControl";
import { EventStream } from "@/components/panels/EventStream";
import { IncidentPanel } from "@/components/panels/IncidentPanel";

export const Route = createFileRoute("/live-operations")({
  head: () => ({
    meta: [
      { title: "Live Operations — TDI Metro Security Intelligence" },
      {
        name: "description",
        content:
          "Real-time metro operations view: live camera wall, active event stream and AI-assessed incident detail for station security teams.",
      },
      { property: "og:title", content: "Live Operations — TDI Metro Security Intelligence" },
      {
        property: "og:description",
        content: "Live camera wall, event stream and incident assessment for metro security teams.",
      },
    ],
  }),
  component: LiveOperationsPage,
});

function LiveOperationsPage() {
  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <DemoControl />
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 xl:grid-cols-[1fr_1.6fr_1fr]">
        <EventStream />
        <CameraWall count={9} columns={3} title="Camera Wall — Agargaon Station" />
        <div className="grid min-h-0 grid-rows-2 gap-2">
          <IncidentPanel />
          <AIContextPanel />
        </div>
      </div>
    </div>
  );
}
