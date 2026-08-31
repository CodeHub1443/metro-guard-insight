import { createFileRoute } from "@tanstack/react-router";

import { CameraWall } from "@/components/panels/CameraWall";
import { cameraById, cameras } from "@/data/station";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

export const Route = createFileRoute("/cameras")({
  head: () => ({
    meta: [
      { title: "Cameras — TDI Metro Security Intelligence" },
      {
        name: "description",
        content:
          "Camera estate for Agargaon Station: stream health, coverage zones and per-camera analytics assignments across platform and concourse levels.",
      },
      { property: "og:title", content: "Cameras — TDI Metro Security Intelligence" },
      {
        property: "og:description",
        content: "Camera estate health, coverage zones and analytics assignments.",
      },
    ],
  }),
  component: CamerasPage,
});

function CamerasPage() {
  const { selectedCameraId, selectCamera, focusOn } = useCommand();
  const detail = selectedCameraId ? cameraById(selectedCameraId) : undefined;

  return (
    <div className="grid h-full grid-cols-1 gap-2 p-2 xl:grid-cols-[2.3fr_1fr]">
      <CameraWall count={cameras.length} columns={4} title="Camera Estate" />

      <div className="grid min-h-0 grid-rows-[1fr_1.2fr] gap-2">
        <section className="flex min-h-0 flex-col border border-border bg-surface">
          <header className="shrink-0 border-b border-border px-3 py-2">
            <h2 className="label-tech text-[11px] text-foreground">Camera Detail</h2>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {detail ? (
              <dl className="space-y-2">
                <Row label="Identifier" value={detail.id} />
                <Row label="Location" value={detail.label} />
                <Row label="Zone" value={`${detail.zone} · ${detail.floor}`} />
                <Row label="Status" value={detail.status} />
                <Row label="Resolution" value={detail.resolution} />
                <Row label="Analytics" value={detail.analytics.join(", ")} />
              </dl>
            ) : (
              <p className="font-mono text-[11px] text-muted-foreground">Select a camera.</p>
            )}
          </div>
        </section>

        <section className="flex min-h-0 flex-col border border-border bg-surface">
          <header className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
            <h2 className="label-tech text-[11px] text-foreground">Stream Health</h2>
            <span className="font-mono text-[10px] text-muted-foreground">
              {cameras.length} devices
            </span>
          </header>
          <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
            {cameras.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => {
                    selectCamera(c.id);
                    focusOn(c.position, `${c.id} · ${c.label}`, c.id);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 border-l-2 px-3 py-1.5 text-left transition-colors",
                    selectedCameraId === c.id
                      ? "border-l-primary bg-primary/5"
                      : "border-l-transparent hover:bg-surface-raised",
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 shrink-0",
                      c.status === "ONLINE"
                        ? "bg-nominal"
                        : c.status === "DEGRADED"
                          ? "bg-warning"
                          : "bg-muted-foreground",
                    )}
                  />
                  <span className="font-mono text-[11px] text-foreground">{c.id}</span>
                  <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-muted-foreground">
                    {c.label}
                  </span>
                  <span className="label-tech text-[9px] text-muted-foreground">{c.status}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border pb-1.5">
      <dt className="label-tech text-[9px] text-muted-foreground">{label}</dt>
      <dd className="text-right font-mono text-[11px] text-foreground">{value}</dd>
    </div>
  );
}
