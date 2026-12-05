import { useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck, Lock, QrCode, Search, ShieldCheck } from "lucide-react";
import { api } from "../lib/api";
import { BOOKING_FLOW_STEPS, BOOKING_STATUS_META } from "../lib/bookingStatus";
function PublicTrackingPage({
  initialCode = "",
  onNavigateHome,
  onNavigateCode
}) {
  const [queryCode, setQueryCode] = useState(initialCode);
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(Boolean(initialCode));
  const [error, setError] = useState(null);
  useEffect(() => {
    setQueryCode(initialCode);
    if (!initialCode.trim()) {
      setTracking(null);
      setError(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    api.getPublicTracking(initialCode).then((res) => {
      if (!cancelled) {
        setTracking(res.tracking);
      }
    }).catch((err) => {
      if (!cancelled) {
        setTracking(null);
        setError(err instanceof Error ? err.message : "Unable to locate tracking record.");
      }
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [initialCode]);
  const handleSearch = (e) => {
    e.preventDefault();
    const cleaned = queryCode.trim().toUpperCase();
    if (!cleaned) return;
    onNavigateCode(cleaned);
  };
  const currentStepIdx = tracking ? BOOKING_FLOW_STEPS.indexOf(tracking.status) : -1;
  const isCancelled = tracking?.status === "cancelled";
  return <main className="mx-auto max-w-[920px] px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800">
            <QrCode className="h-3.5 w-3.5" />
            <span>Sahulat Public QR Tracking View</span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-slate-900">
            Live Appointment Status
          </h1>
        </div>
        <button
    type="button"
    onClick={onNavigateHome}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Marketplace</span>
        </button>
      </div>

      {
    /* Tracking Code Lookup */
  }
      <form
    onSubmit={handleSearch}
    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
  >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
    type="text"
    value={queryCode}
    onChange={(e) => setQueryCode(e.target.value)}
    placeholder="Enter tracking number (e.g. SH-2026-0001)"
    aria-label="Booking tracking number"
    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 font-mono text-sm text-slate-900 uppercase placeholder:normal-case placeholder:font-sans focus:border-teal-700 focus:outline-none"
  />
        </div>
        <button
    type="submit"
    className="rounded-lg bg-teal-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-900 whitespace-nowrap shrink-0"
  >
          Track Booking
        </button>
      </form>

      {
    /* Privacy Notice */
  }
      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-800" />
        <p>
          For customer and specialist privacy, this public QR tracking view displays limited
          milestone info only. Street addresses, full names, care notes, pricing, and private
          messages are never exposed publicly.
        </p>
      </div>

      {loading && <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Loading public tracking status...
        </div>}

      {error && !loading && <div
    role="alert"
    className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-xs text-red-800"
  >
          {error}
        </div>}

      {tracking && !loading && <section className="mt-6 space-y-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
            <div>
              <p className="font-mono text-sm font-bold text-teal-800 tabular-nums">
                {tracking.code}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-slate-900">
                {tracking.serviceTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500 capitalize">
                {tracking.category} Service · Scheduled{" "}
                <span className="font-mono tabular-nums">
                  {new Date(tracking.scheduledAt).toLocaleString()}
                </span>
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <span
    className={`rounded border px-2.5 py-1 text-xs font-semibold ${BOOKING_STATUS_META[tracking.status].borderClass}`}
  >
                {BOOKING_STATUS_META[tracking.status].label}
              </span>
              {tracking.providerAssigned ? <span className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                  {tracking.providerVerified && <BadgeCheck className="h-4 w-4 text-teal-800" />}
                  <span>
                    Specialist: {tracking.providerFirstName || "Assigned"}{" "}
                    {tracking.providerVerified ? "(Verified)" : ""}
                  </span>
                </span> : <span className="text-xs text-slate-500">Awaiting Verified Specialist</span>}
            </div>
          </div>

          {
    /* 5-Stage Progress Bar */
  }
          <div>
            <p className="mb-2.5 text-xs font-semibold text-slate-700">Milestone Progress</p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {BOOKING_FLOW_STEPS.map((step, idx) => {
    const reached = !isCancelled && currentStepIdx >= idx ? true : tracking.timeline.some((entry) => entry.status === step);
    const isCurrent = tracking.status === step;
    return <div key={step} className="flex items-center gap-2">
                    {idx > 0 && <span className="text-slate-300">→</span>}
                    <span
      className={`rounded border px-2.5 py-1 font-medium whitespace-nowrap ${isCurrent ? BOOKING_STATUS_META[step].borderClass : reached ? "border-slate-300 bg-slate-50 text-slate-900" : "border-slate-200 text-slate-400"}`}
    >
                      {BOOKING_STATUS_META[step].label}
                    </span>
                  </div>;
  })}
              {isCancelled && <div className="flex items-center gap-2">
                  <span className="text-slate-300">·</span>
                  <span className="rounded border border-red-200 bg-red-50 px-2.5 py-1 font-semibold text-red-800">
                    Cancelled
                  </span>
                </div>}
            </div>
          </div>

          {
    /* Immutable Public Status Log */
  }
          <div className="border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-slate-800">
                Recorded Status History ({tracking.timeline.length})
              </span>
              <span className="inline-flex items-center gap-1 text-[11px]">
                <Lock className="h-3 w-3 text-slate-400" />
                <span>Append-only log</span>
              </span>
            </div>

            <ol className="space-y-2">
              {tracking.timeline.map((entry, idx) => {
    const meta = BOOKING_STATUS_META[entry.status];
    return <li
      key={`${entry.status}-${entry.timestamp}-${idx}`}
      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
    >
                    <span
      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${meta.borderClass}`}
    >
                      {meta.label}
                    </span>
                    <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </li>;
  })}
            </ol>
          </div>
        </section>}
    </main>;
}
export {
  PublicTrackingPage
};
