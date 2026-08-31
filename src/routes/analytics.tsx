import { createFileRoute } from "@tanstack/react-router";
import { Activity, Gauge, Users } from "lucide-react";

import { crowdZones, sensors, systemStatus } from "@/data/station";
import { allEvents } from "@/data/events";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — TDI Metro Security Intelligence" },
      {
        name: "description",
        content:
          "Station analytics for DMTCL: crowd density by zone, sensor network readings, detection performance and response timing across the security estate.",
      },
      { property: "og:title", content: "Analytics — TDI Metro Security Intelligence" },
      {
        property: "og:description",
        content: "Crowd density, sensor readings and detection performance for metro operations.",
      },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { focusOn } = useCommand();
  const critical = allEvents.filter((e) => e.severity === "critical").length;
  const avgConfidence = Math.round(
    (allEvents.reduce((sum, e) => sum + e.confidence, 0) / allEvents.length) * 100,
  );

  return (
    <div className="grid h-full grid-cols-1 gap-2 overflow-y-auto p-2 xl:grid-cols-3">
      <section className="border border-border bg-surface">
        <Header icon={<Users className="h-3.5 w-3.5 text-primary" />} title="Crowd Density by Zone" />
        <ul className="divide-y divide-border">
          {crowdZones.map((z) => (
            <li key={z.zone} className="px-3 py-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-foreground">{z.zone}</span>
                <span
                  className={cn(
                    "label-tech text-[9px]",
                    z.level === "CONGESTED"
                      ? "text-critical"
                      : z.level === "HIGH FLOW" || z.level === "ELEVATED"
                        ? "text-warning"
                        : "text-nominal",
                  )}
                >
                  {z.level}
                </span>
              </div>
              <div className="mt-1.5 h-1 w-full bg-border">
                <div
                  className={cn(
                    "h-1",
                    z.density > 0.75 ? "bg-critical" : z.density > 0.5 ? "bg-warning" : "bg-primary",
                  )}
                  style={{ width: `${Math.min(100, z.density * 100)}%` }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                <span>{z.passengers} pax</span>
                <span>
                  {z.density.toFixed(2)} pax/m² · {z.flow}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-border bg-surface">
        <Header icon={<Gauge className="h-3.5 w-3.5 text-primary" />} title="Sensor Network" />
        <ul className="divide-y divide-border">
          {sensors.map((s) => (
            <li key={s.id}>
              <button
                onClick={() => focusOn(s.position, `${s.id} · ${s.kind}`)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-surface-raised"
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 shrink-0",
                    s.state === "critical"
                      ? "bg-critical"
                      : s.state === "warning"
                        ? "bg-warning"
                        : "bg-nominal",
                  )}
                />
                <span className="font-mono text-[11px] text-foreground">{s.id}</span>
                <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-muted-foreground">
                  {s.kind} · {s.zone}
                </span>
                <span className="font-mono text-[10px] tabular-nums text-foreground">
                  {s.reading}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-border bg-surface">
        <Header
          icon={<Activity className="h-3.5 w-3.5 text-primary" />}
          title="Detection Performance"
        />
        <div className="grid grid-cols-2 divide-x divide-y divide-border">
          <Metric label="Events (7 days)" value={String(allEvents.length)} />
          <Metric label="Critical events" value={String(critical)} tone="text-critical" />
          <Metric label="Mean confidence" value={`${avgConfidence}%`} />
          <Metric label="Mean edge latency" value={`${systemStatus.edgeLatencyMs} ms`} />
          <Metric label="Cameras online" value={`${systemStatus.camerasOnline}/${systemStatus.camerasTotal}`} />
          <Metric label="Analytics uptime" value={systemStatus.uptime} tone="text-nominal" />
        </div>
        <div className="border-t border-border px-3 py-2.5">
          <div className="label-tech text-[9px] text-muted-foreground">Operational note</div>
          <p className="mt-1 font-mono text-[11px] leading-relaxed text-foreground">
            Object-persistence analytics is enabled on all platform-level cameras. Unattended-object
            confirmation threshold is set to 02:00 with a 0.85 confidence floor.
          </p>
        </div>
      </section>
    </div>
  );
}

function Header({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <header className="flex items-center gap-2 border-b border-border px-3 py-2">
      {icon}
      <h2 className="label-tech text-[11px] text-foreground">{title}</h2>
    </header>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="px-3 py-2.5">
      <div className="label-tech text-[9px] text-muted-foreground">{label}</div>
      <div className={cn("font-mono text-lg tabular-nums text-foreground", tone)}>{value}</div>
    </div>
  );
}
