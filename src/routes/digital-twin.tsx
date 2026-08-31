import { createFileRoute } from "@tanstack/react-router";

import { AIContextPanel } from "@/components/panels/AIContextPanel";
import { DemoControl } from "@/components/panels/DemoControl";
import { EventStream } from "@/components/panels/EventStream";
import { DigitalTwin } from "@/components/twin/DigitalTwin";

export const Route = createFileRoute("/digital-twin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Digital Twin — TDI Metro Security Intelligence" },
      {
        name: "description",
        content:
          "Interactive 3D digital twin of Agargaon Station: camera coverage, sensor layers and incident locations across concourse and platform levels.",
      },
      { property: "og:title", content: "Digital Twin — TDI Metro Security Intelligence" },
      {
        property: "og:description",
        content: "3D station twin with camera coverage, sensors and live incident positioning.",
      },
    ],
  }),
  component: DigitalTwinPage,
});

function DigitalTwinPage() {
  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <DemoControl />
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 xl:grid-cols-[2.2fr_1fr]">
        <DigitalTwin />
        <div className="grid min-h-0 grid-rows-[1.2fr_1fr] gap-2">
          <AIContextPanel />
          <EventStream />
        </div>
      </div>
    </div>
  );
}
