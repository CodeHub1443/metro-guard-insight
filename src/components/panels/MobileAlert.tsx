import { Check, MapPin, Radio, ShieldAlert, X } from "lucide-react";
import { useEffect, useState } from "react";

import { CUES, persistenceClock } from "@/demo/scenario";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

/**
 * Simulated push notification received by the on-duty security officer.
 * Only visible from the ALERT stage of the scenario onwards.
 */
export function MobileAlert() {
  const {
    alertVisible,
    dismissAlert,
    selectedEvent,
    demoPhase,
    demoT,
    setStatus,
    statusOf,
    focusOn,
    selectCamera,
  } = useCommand();
  const [acked, setAcked] = useState(false);

  useEffect(() => {
    if (!alertVisible) setAcked(false);
  }, [alertVisible]);

  const status = statusOf(selectedEvent);
  const autoAck = demoT >= CUES.statusNotified;
  const acknowledged = acked || autoAck || status === "ACKNOWLEDGED" || status === "DISPATCHED";
  const dispatched = status === "DISPATCHED";
  const persistence =
    demoPhase === "idle" ? selectedEvent.duration : persistenceClock(demoT);

  if (!alertVisible) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 w-[320px] animate-slide-in-right">
      <div className="pointer-events-auto overflow-hidden rounded-[26px] border border-border-strong bg-surface shadow-[0_24px_60px_-18px_rgba(0,0,0,0.8)]">
        {/* device chrome */}
        <div className="flex items-center justify-between border-b border-border bg-background px-4 py-1.5">
          <span className="font-mono text-[9px] text-muted-foreground">TDI SECURITY · MOBILE</span>
          <span className="font-mono text-[9px] text-muted-foreground">21:34</span>
        </div>

        <div className="border-l-2 border-l-critical bg-surface-raised p-3">
          <div className="flex items-start gap-2">
            <div className="mt-px flex h-6 w-6 shrink-0 items-center justify-center bg-critical/15">
              <ShieldAlert className="h-3.5 w-3.5 text-critical" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="label-tech text-[10px] text-critical">Critical Security Alert</span>
                <button
                  onClick={dismissAlert}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>

              <div className="mt-1.5 label-tech text-[15px] leading-tight text-foreground">
                {selectedEvent.type}
              </div>
              <div className="mt-1 font-mono text-[13px] leading-tight text-foreground">
                {selectedEvent.platform}
              </div>
              <div className="font-mono text-[13px] leading-tight text-foreground">
                {selectedEvent.cameraId}
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="label-tech text-[9px] text-muted-foreground">Stationary</span>
                <span className="font-mono text-[15px] tabular-nums text-critical">{persistence}</span>
              </div>
              <p className="mt-1 font-mono text-[10px] leading-snug text-muted-foreground">
                Owner no longer detected in proximity.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              selectCamera(selectedEvent.cameraId);
              focusOn(
                selectedEvent.location,
                `${selectedEvent.type.toUpperCase()} · ${selectedEvent.platform}`,
                selectedEvent.cameraId,
              );
            }}
            className="label-tech mt-3 flex w-full items-center justify-center gap-1.5 border border-primary/60 bg-primary/10 px-2 py-2 text-[11px] text-primary transition-colors hover:bg-primary/20"
          >
            <MapPin className="h-3 w-3" />
            View location
          </button>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setAcked(true);
                setStatus(selectedEvent.id, "ACKNOWLEDGED");
              }}
              className={cn(
                "label-tech flex items-center justify-center gap-1.5 border px-2 py-1.5 text-[10px] transition-colors",
                acknowledged
                  ? "border-nominal/50 text-nominal"
                  : "border-border-strong text-muted-foreground hover:text-foreground",
              )}
            >
              {acknowledged ? <Check className="h-3 w-3" /> : null}
              {acknowledged ? "Acknowledged" : "Acknowledge"}
            </button>
            <button
              onClick={() => setStatus(selectedEvent.id, "DISPATCHED")}
              className={cn(
                "label-tech flex items-center justify-center gap-1.5 border px-2 py-1.5 text-[10px] transition-colors",
                dispatched
                  ? "border-warning/60 text-warning"
                  : "border-border-strong text-muted-foreground hover:text-foreground",
              )}
            >
              {dispatched ? <Radio className="h-3 w-3" /> : null}
              {dispatched ? "Team en route" : "Dispatch team"}
            </button>
          </div>

          <div className="mt-2 font-mono text-[9px] text-muted-foreground">
            {dispatched
              ? "Platform Response Team 2 · dispatched"
              : acknowledged
                ? "Platform Response Team 2 · acknowledged receipt"
                : "Delivered to Platform Response Team 2"}
          </div>
        </div>
      </div>
    </div>
  );
}
