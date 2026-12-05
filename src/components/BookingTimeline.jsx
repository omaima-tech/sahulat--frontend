import { useState } from "react";
import { ChevronDown, ChevronUp, Lock } from "lucide-react";
import { BOOKING_FLOW_STEPS, BOOKING_STATUS_META } from "../lib/bookingStatus";
function BookingTimeline({ booking, defaultOpen = false }) {
  const [expanded, setExpanded] = useState(defaultOpen);
  const currentStepIndex = BOOKING_FLOW_STEPS.indexOf(booking.status);
  const isCancelled = booking.status === "cancelled";
  return <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {BOOKING_FLOW_STEPS.map((step, idx) => {
    const reached = !isCancelled && currentStepIndex >= idx ? true : booking.timeline.some((entry) => entry.status === step);
    const isCurrent = booking.status === step;
    return <div key={step} className="flex items-center gap-1.5">
                {idx > 0 && <span className="text-slate-300">→</span>}
                <span
      className={`rounded border px-2 py-0.5 font-medium whitespace-nowrap ${isCurrent ? BOOKING_STATUS_META[step].borderClass : reached ? "border-slate-300 bg-white text-slate-800" : "border-slate-200 bg-transparent text-slate-400"}`}
    >
                  {BOOKING_STATUS_META[step].label}
                </span>
              </div>;
  })}
          {isCancelled && <div className="flex items-center gap-1.5">
              <span className="text-slate-300">·</span>
              <span className="rounded border border-red-200 bg-red-50 px-2 py-0.5 font-semibold text-red-800 whitespace-nowrap">
                Cancelled
              </span>
            </div>}
        </div>

        <button
    type="button"
    onClick={() => setExpanded((prev) => !prev)}
    className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-800 hover:text-teal-950 whitespace-nowrap"
  >
          <Lock className="h-3 w-3" />
          <span>Status History ({booking.timeline.length})</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {expanded && <div className="mt-3 border-t border-slate-200 pt-3">
          <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
            <span className="font-mono font-semibold text-slate-700 tabular-nums">
              Tracking {booking.code}
            </span>
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3 w-3 text-slate-400" />
              <span>Immutable history · Saved permanently &amp; never editable</span>
            </span>
          </div>

          <ol className="space-y-2">
            {booking.timeline.map((entry, idx) => {
    const meta = BOOKING_STATUS_META[entry.status];
    return <li
      key={`${entry.status}-${entry.timestamp}-${idx}`}
      className="flex flex-col justify-between gap-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs sm:flex-row sm:items-center"
    >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
      className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${meta.borderClass}`}
    >
                      {meta.label}
                    </span>
                    <span className="text-slate-700 capitalize">
                      {entry.actorRole}
                      {entry.actorName ? `: ${entry.actorName}` : ""}
                    </span>
                    {entry.note && <span className="text-slate-500">— {entry.note}</span>}
                  </div>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                    {new Date(entry.timestamp).toLocaleString()}
                  </span>
                </li>;
  })}
          </ol>
        </div>}
    </div>;
}
export {
  BookingTimeline
};
