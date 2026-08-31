import { Link } from "@tanstack/react-router";
import { Activity, ShieldAlert, ShieldCheck, Video } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { OPERATOR, systemStatus } from "@/data/station";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

const NAV = [
  { to: "/", label: "Overview" },
  { to: "/live-operations", label: "Live Operations" },
  { to: "/digital-twin", label: "Digital Twin" },
  { to: "/events", label: "Events" },
  { to: "/cameras", label: "Cameras" },
  { to: "/analytics", label: "Analytics" },
  { to: "/evidence", label: "Evidence" },
] as const;

function useClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export function CommandShell({ children }: { children: ReactNode }) {
  const clock = useClock();
  const { events, statusOf } = useCommand();
  const activeIncidents = events.filter((e) =>
    ["ACTIVE", "NOTIFIED", "ACKNOWLEDGED", "DISPATCHED"].includes(statusOf(e)),
  ).length;
  const critical = events.some((e) => e.severity === "critical" && statusOf(e) !== "RESOLVED");

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Status bar */}
      <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-4 py-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center border border-primary/50 bg-primary/10">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="leading-tight">
              <div className="label-tech text-[13px] text-foreground">TDI Metro Intelligence</div>
              <div className="label-tech text-[9px] text-muted-foreground">
                DMTCL Security Command Center
              </div>
            </div>
          </div>
          <div className="hidden h-7 w-px bg-border xl:block" />
          <div className="hidden leading-tight xl:block">
            <div className="label-tech text-[9px] text-muted-foreground">Operator</div>
            <div className="font-mono text-[10px] text-muted-foreground">{OPERATOR}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Chip
            icon={<Activity className="h-3 w-3" />}
            label="System"
            value="OPERATIONAL"
            tone="nominal"
          />
          <Chip
            icon={<Video className="h-3 w-3" />}
            label="Cameras online"
            value={`${systemStatus.camerasOnline}/${systemStatus.camerasTotal}`}
            tone="neutral"
          />
          <Chip
            icon={<ShieldAlert className="h-3 w-3" />}
            label="Active incidents"
            value={String(activeIncidents)}
            tone={critical ? "critical" : "neutral"}
          />
          <Chip
            label="Security status"
            value={critical ? "ELEVATED" : "NORMAL"}
            tone={critical ? "critical" : "nominal"}
          />
          <div className="min-w-[86px] border border-border bg-surface-raised px-2.5 py-1 text-right">
            <div className="label-tech text-[9px] text-muted-foreground">Local time</div>
            <div className="font-mono text-xs tabular-nums text-foreground">{clock ?? "--:--:--"}</div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="flex shrink-0 items-center gap-px border-b border-border bg-background px-3">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/" }}
            className="label-tech border-b-2 border-transparent px-3 py-2 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            activeProps={{ className: "border-b-primary text-foreground" }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
    </div>
  );
}

function Chip({
  icon,
  label,
  value,
  tone,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
  tone: "nominal" | "critical" | "warning" | "neutral";
}) {
  const toneClass =
    tone === "nominal"
      ? "text-nominal"
      : tone === "critical"
        ? "text-critical"
        : tone === "warning"
          ? "text-warning"
          : "text-foreground";
  return (
    <div className="hidden border border-border bg-surface-raised px-2.5 py-1 lg:block">
      <div className="label-tech text-[9px] text-muted-foreground">{label}</div>
      <div className={cn("flex items-center gap-1 font-mono text-xs tabular-nums", toneClass)}>
        {icon}
        {value}
      </div>
    </div>
  );
}
