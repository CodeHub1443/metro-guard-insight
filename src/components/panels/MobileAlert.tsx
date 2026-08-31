import { Check, MapPin, ShieldAlert, X } from "lucide-react";
import { useEffect, useState } from "react";

import { CUES } from "@/demo/scenario";
import { cn } from "@/lib/utils";
import { useCommand } from "@/state/command-context";

/**
 * Simulated push notification received by the on-duty security officer.
 */
export function MobileAlert() {
  const { alertVisible, dismissAlert, selectedEvent, demoT, setStatus, statusOf } = useCommand();
  const [acked, setAcked] = useState(false);

  useEffect(() => {
    if (!alertVisible) setAcked(false);
  }, [alertVisible]);

  const autoAck = demoT >= CUES.statusNotified;
  const acknowledged = acked || autoAck;

  if (!alertVisible) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 w-[300px] animate-slide-in-right">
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
              <p className="mt-1 font-mono text-[11px] leading-snug text-foreground">
                {selectedEvent.object ?? selectedEvent.type} detected — {selectedEvent.platform},{" "}
                {selectedEvent.station}.
              </p>
              <div className="mt-1.5 flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                <MapPin className="h-2.5 w-2.5" />
                {selectedEvent.cameraId} · {selectedEvent.timestamp} ·{" "}
                {(selectedEvent.confidence * 100).toFixed(0)}% confidence
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setAcked(true);
                setStatus(selectedEvent.id, "ACKNOWLEDGED");
              }}
              className={cn(
                "label-tech flex items-center justify-center gap-1.5 border px-2 py-1.5 text-[10px] transition-colors",
                acknowledged
                  ? "border-nominal/50 text-nominal"
                  : "border-primary/50 text-primary hover:bg-primary/10",
              )}
            >
              {acknowledged ? <Check className="h-3 w-3" /> : null}
              {acknowledged ? "Acknowledged" : "Acknowledge"}
            </button>
            <button
              onClick={() => setStatus(selectedEvent.id, "DISPATCHED")}
              className="label-tech border border-border-strong px-2 py-1.5 text-[10px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {statusOf(selectedEvent) === "DISPATCHED" ? "Team en route" : "Dispatch team"}
            </button>
          </div>

          <div className="mt-2 font-mono text-[9px] text-muted-foreground">
            {acknowledged
              ? "Platform Response Team 2 · acknowledged receipt"
              : "Delivered to Platform Response Team 2"}
          </div>
        </div>
      </div>
    </div>
  );
}
