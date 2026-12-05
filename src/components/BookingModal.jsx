import { useEffect, useState } from "react";
import { BadgeCheck, Calendar, Clock, X } from "lucide-react";
import { api } from "../lib/api";
import { getLocalizedService, getShortCategoryLabel } from "../lib/i18n";
function defaultSlotString() {
  const dt = new Date(Date.now() + 2 * 60 * 60 * 1e3);
  dt.setMinutes(0, 0, 0);
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:00`;
}
function toDateKey(dt) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}
function toLocalDatetimeInput(iso) {
  const dt = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}
const AREA_PRESETS = ["Gulberg", "DHA Phase 5", "Model Town", "Johar Town", "Clifton", "Blue Area"];
function BookingModal({
  open,
  language = "en",
  service,
  providers,
  initialProviderId,
  onClose,
  onBooked
}) {
  const [providerId, setProviderId] = useState(initialProviderId || "");
  const [scheduledAt, setScheduledAt] = useState(defaultSlotString());
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(/* @__PURE__ */ new Date()));
  const [providerSlots, setProviderSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [area, setArea] = useState("Gulberg");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    setProviderId(initialProviderId || "");
    setError(null);
  }, [initialProviderId, service, open]);
  useEffect(() => {
    if (!open || !service || !providerId) {
      setProviderSlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    api.getProviderAvailability(providerId, selectedDate, service.durationMinutes).then((res) => {
      if (cancelled) return;
      setProviderSlots(res.slots);
      const currentIso = new Date(scheduledAt).toISOString();
      const stillOpen = res.slots.some(
        (s) => s.status === "available" && s.timeIso === currentIso
      );
      if (!stillOpen) {
        const firstOpen = res.slots.find((s) => s.status === "available");
        if (firstOpen) {
          setScheduledAt(toLocalDatetimeInput(firstOpen.timeIso));
        }
      }
    }).catch(() => {
      if (!cancelled) setProviderSlots([]);
    }).finally(() => {
      if (!cancelled) setLoadingSlots(false);
    });
    return () => {
      cancelled = true;
    };
  }, [open, service, providerId, selectedDate]);
  if (!open || !service) return null;
  const matchingProviders = providers.filter((p) => p.specialty === service.category);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.createBooking({
        serviceId: service._id,
        providerId: providerId || null,
        scheduledAt: new Date(scheduledAt).toISOString(),
        area: area.trim() || void 0,
        address: address.trim(),
        notes: notes.trim()
      });
      onBooked(res.booking);
      setAddress("");
      setNotes("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create booking.");
    } finally {
      setSubmitting(false);
    }
  };
  return <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="booking-modal-title"
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
  >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <p className="text-xs font-medium text-teal-800">
              {getShortCategoryLabel(service.category, language)} · {service.durationMinutes} min
            </p>
            <h2 id="booking-modal-title" className="font-display text-lg font-semibold text-slate-900">
              {getLocalizedService(service, language).title}
            </h2>
          </div>
          <button
    type="button"
    onClick={onClose}
    aria-label="Close booking modal"
    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
  >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label htmlFor="booking-provider" className="block text-xs font-medium text-slate-700">
              Specialist Assignment
            </label>
            <select
    id="booking-provider"
    value={providerId}
    onChange={(e) => setProviderId(e.target.value)}
    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  >
              <option value="">Open Marketplace Dispatch (Verified Specialists Only)</option>
              {matchingProviders.map((p) => <option key={p.id} value={p.id}>
                  {p.name} [Verified] — {p.city || "Metro"} ({p.rating.toFixed(1)}★)
                </option>)}
            </select>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-800">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
              <span>
                {providerId ? "Live availability calendar active \u2014 conflicting or blocked slots cannot be booked." : "Only admin-verified specialists with free calendar windows can claim this request."}
              </span>
            </p>
          </div>

          {providerId ? <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
    htmlFor="booking-slot-date"
    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800"
  >
                  <Calendar className="h-3.5 w-3.5 text-teal-800" />
                  <span>Choose Open Date &amp; Slot</span>
                </label>
                <input
    id="booking-slot-date"
    type="date"
    min={toDateKey(/* @__PURE__ */ new Date())}
    value={selectedDate}
    onChange={(e) => setSelectedDate(e.target.value)}
    className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-900"
  />
              </div>

              {loadingSlots ? <p className="py-4 text-center text-xs text-slate-500">
                  Loading specialist availability...
                </p> : <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                  {providerSlots.map((slot) => {
    const isSelected = toLocalDatetimeInput(slot.timeIso) === scheduledAt.slice(0, 16);
    const disabled = slot.status !== "available";
    return <button
      key={slot.slotKey}
      type="button"
      disabled={disabled}
      onClick={() => setScheduledAt(toLocalDatetimeInput(slot.timeIso))}
      className={`rounded-md border px-2 py-1.5 text-center font-mono text-[11px] transition-colors ${isSelected ? "border-teal-800 bg-teal-800 font-semibold text-white" : disabled ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through" : "border-slate-200 bg-white font-medium text-slate-800 hover:border-teal-700"}`}
    >
                        <div>{slot.label}</div>
                        <div className="font-sans text-[9px] font-normal">
                          {slot.status === "booked" ? "Booked" : slot.status === "blocked" ? "Blocked" : slot.status === "outside_hours" ? "Off" : slot.status === "past" ? "Past" : "Open"}
                        </div>
                      </button>;
  })}
                </div>}

              <p className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-slate-600 tabular-nums">
                <Clock className="h-3 w-3 text-teal-800" />
                <span>Selected start: {new Date(scheduledAt).toLocaleString()}</span>
              </p>
            </div> : <div>
              <label htmlFor="booking-time" className="block text-xs font-medium text-slate-700">
                Preferred Appointment Time
              </label>
              <input
    id="booking-time"
    type="datetime-local"
    required
    value={scheduledAt}
    onChange={(e) => setScheduledAt(e.target.value)}
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
  />
            </div>}

          <div>
            <label htmlFor="booking-area" className="block text-xs font-medium text-slate-700">
              Service Area / District
            </label>
            <input
    id="booking-area"
    type="text"
    required
    minLength={2}
    maxLength={60}
    value={area}
    onChange={(e) => setArea(e.target.value)}
    placeholder="e.g. Gulberg, DHA Phase 5, Clifton"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {AREA_PRESETS.map((preset) => <button
    key={preset}
    type="button"
    onClick={() => setArea(preset)}
    className={`rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${area === preset ? "border-teal-700 bg-teal-50 text-teal-900" : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
  >
                  {preset}
                </button>)}
            </div>
          </div>

          <div>
            <label htmlFor="booking-address" className="block text-xs font-medium text-slate-700">
              Street Address
            </label>
            <input
    id="booking-address"
    type="text"
    required
    minLength={6}
    value={address}
    onChange={(e) => setAddress(e.target.value)}
    placeholder="House / Apt, Street, Sector"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
          </div>

          <div>
            <label htmlFor="booking-notes" className="block text-xs font-medium text-slate-700">
              Access or Care Notes (optional)
            </label>
            <textarea
    id="booking-notes"
    rows={2}
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder="Gate instructions, symptoms, or equipment model..."
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
          </div>

          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </div>}

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <div>
              <span className="block text-xs text-slate-500">Server-Verified Fixed Rate</span>
              <span className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                ${service.basePriceUsd}
              </span>
            </div>
            <button
    type="submit"
    disabled={submitting}
    className="rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-900 disabled:opacity-50 whitespace-nowrap"
  >
              {submitting ? "Confirming..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>;
}
export {
  BookingModal
};
