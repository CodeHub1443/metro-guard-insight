import { createFileRoute } from "@tanstack/react-router";

import { AIContextPanel } from "@/components/panels/AIContextPanel";
import { EventMemory } from "@/components/panels/EventMemory";
import { EventStream } from "@/components/panels/EventStream";
import { IncidentPanel } from "@/components/panels/IncidentPanel";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Event Memory — TDI Metro Security Intelligence" },
      {
        name: "description",
        content:
          "Searchable metro security event history with AI reasoning chains and historical recall of related incidents by location, camera and event class.",
      },
      { property: "og:title", content: "Event Memory — TDI Metro Security Intelligence" },
      {
        property: "og:description",
        content: "Security event history with reasoning chains and location-based historical recall.",
      },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  return (
    <div className="grid h-full grid-cols-1 gap-2 p-2 xl:grid-cols-[1fr_1.1fr_1.1fr]">
      <EventStream />
      <div className="grid min-h-0 grid-rows-[1fr_1fr] gap-2">
        <IncidentPanel />
        <AIContextPanel />
      </div>
      <EventMemory />
    </div>
  );
}
