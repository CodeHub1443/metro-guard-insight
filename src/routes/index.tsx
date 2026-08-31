import { createFileRoute } from "@tanstack/react-router";

import { AIContextPanel } from "@/components/panels/AIContextPanel";
import { CameraWall } from "@/components/panels/CameraWall";
import { DemoControl } from "@/components/panels/DemoControl";
import { EventMemory } from "@/components/panels/EventMemory";
import { IncidentPanel } from "@/components/panels/IncidentPanel";
import { DigitalTwin } from "@/components/twin/DigitalTwin";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Command Overview — TDI Metro Security Intelligence" },
      {
        name: "description",
        content:
          "Unified metro security overview for DMTCL: 3D digital twin, AI context and reasoning, live camera feeds and event memory in one command view.",
      },
      { property: "og:title", content: "Command Overview — TDI Metro Security Intelligence" },
      {
        property: "og:description",
        content: "Digital twin, AI reasoning and live feeds for Dhaka metro security operations.",
      },
    ],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <DemoControl />

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 xl:grid-cols-[1.55fr_1fr]">
        <div className="grid min-h-0 grid-rows-[1.6fr_1fr] gap-2">
          <DigitalTwin />
          <CameraWall count={6} columns={3} />
        </div>

        <div className="grid min-h-0 grid-rows-[1.25fr_1.05fr_0.7fr] gap-2">
          <IncidentPanel />
          <AIContextPanel />
          <EventMemory />
        </div>
      </div>
    </div>
  );
}
