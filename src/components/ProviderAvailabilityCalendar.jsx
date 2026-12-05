import { useCallback, useEffect, useMemo, useState } from "react";
import { Calendar, Check, Clock, Lock, Save } from "lucide-react";
import { api } from "../lib/api";
const WEEKDAYS = [
  { key: "1", short: "Mon", label: "Monday" },
  { key: "2", short: "Tue", label: "Tuesday" },
  { key: "3", short: "Wed", label: "Wednesday" },
  { key: "4", short: "Thu", label: "Thursday" },
  { key: "5", short: "Fri", label: "Friday" },
  { key: "6", short: "Sat", label: "Saturday" },
  { key: "0", short: "Sun", label: "Sunday" }
];
function buildDefaultSchedule() {
  return {
    timezoneOffsetMinutes: -(/* @__PURE__ */ new Date()).getTimezoneOffset(),
    weekly: {
      "0": { enabled: false, startHour: 9, endHour: 17 },
      "1": { enabled: true, startHour: 8, endHour: 20 },
      "2": { enabled: true, startHour: 8, endHour: 20 },
      "3": { enabled: true, startHour: 8, endHour: 20 },
      "4": { enabled: true, startHour: 8, endHour: 20 },
      "5": { enabled: true, startHour: 8, endHour: 20 },
      "6": { enabled: true, startHour: 9, endHour: 18 }
    },
    blockedDates: [],
    blockedSlots: []
  };
}
function localTodayKey() {
  const d = /* @__PURE__ */ new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function next14Days() {
  const list = [];
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const base = /* @__PURE__ */ new Date();
  for (let i = 0; i < 14; i += 1) {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const day = String(dt.getDate()).padStart(2, "0");
    list.push({
      dateKey: `${y}-${m}-${day}`,
      label: `${dt.getDate()} ${dt.toLocaleString("en-US", { month: "short" })}`,
      dayShort: names[dt.getDay()],
      weekday: String(dt.getDay())
    });
  }
  return list;
}
function ProviderAvailabilityCalendar({
  user,
  realtimeBookingTick,
  onUserUpdated
}) {
  const [schedule, setSchedule] = useState(
    () => user.availability ?? buildDefaultSchedule()
  );
  const [selectedDate, setSelectedDate] = useState(localTodayKey);
  const [daySlots, setDaySlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [feedback, setFeedback] = useState(null);
  useEffect(() => {
    if (user.availability && !dirty) {
      setSchedule(user.availability);
    }
  }, [user.availability, dirty]);
  const calendarDays = useMemo(() => next14Days(), []);
  const fetchDaySlots = useCallback(async () => {
    setLoadingSlots(true);
    try {
      const res = await api.getProviderAvailability(user.id, selectedDate, 60);
      setDaySlots(res.slots);
    } catch {
      setDaySlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [user.id, selectedDate]);
  useEffect(() => {
    fetchDaySlots();
  }, [fetchDaySlots, realtimeBookingTick]);
  const toggleDayEnabled = (key) => {
    setDirty(true);
    setFeedback(null);
    setSchedule((prev) => ({
      ...prev,
      weekly: {
        ...prev.weekly,
        [key]: { ...prev.weekly[key], enabled: !prev.weekly[key].enabled }
      }
    }));
  };
  const updateDayHour = (key, field, val) => {
    setDirty(true);
    setFeedback(null);
    setSchedule((prev) => {
      const cur = prev.weekly[key];
      const next = { ...cur, [field]: val };
      if (next.startHour >= next.endHour) {
        if (field === "startHour") {
          next.endHour = Math.min(24, val + 1);
        } else {
          next.startHour = Math.max(0, val - 1);
        }
      }
      return {
        ...prev,
        weekly: { ...prev.weekly, [key]: next }
      };
    });
  };
  const toggleDateBlocked = (dateKey) => {
    setDirty(true);
    setFeedback(null);
    setSchedule((prev) => {
      const exists = prev.blockedDates.includes(dateKey);
      return {
        ...prev,
        blockedDates: exists ? prev.blockedDates.filter((d) => d !== dateKey) : [...prev.blockedDates, dateKey].sort()
      };
    });
  };
  const toggleSlotBlocked = (slotKey) => {
    setDirty(true);
    setFeedback(null);
    setSchedule((prev) => {
      const exists = prev.blockedSlots.includes(slotKey);
      return {
        ...prev,
        blockedSlots: exists ? prev.blockedSlots.filter((s) => s !== slotKey) : [...prev.blockedSlots, slotKey].sort()
      };
    });
  };
  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...schedule,
        timezoneOffsetMinutes: -(/* @__PURE__ */ new Date()).getTimezoneOffset()
      };
      const res = await api.updateMyAvailability(payload);
      onUserUpdated(res.user);
      setSchedule(res.availability);
      setDirty(false);
      await fetchDaySlots();
      setFeedback({
        type: "success",
        text: "Availability calendar saved. Conflicting bookings and blocked slots are protected automatically."
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Unable to save availability calendar."
      });
    } finally {
      setSaving(false);
    }
  };
  const isSelectedDateBlocked = schedule.blockedDates.includes(selectedDate);
  const selectedDayMeta = calendarDays.find((d) => d.dateKey === selectedDate);
  const selectedWeekRule = selectedDayMeta ? schedule.weekly[selectedDayMeta.weekday] : void 0;
  return <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
            <Calendar className="h-3.5 w-3.5" />
            <span>Availability Calendar &amp; Conflict Prevention</span>
          </p>
          <h2 className="mt-0.5 font-display text-lg font-semibold text-slate-900">
            Working Hours &amp; Blocked Time Slots
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Configure weekly working windows and block off specific dates or hours. Double-booking
            overlapping slots is prevented on the server.
          </p>
        </div>

        <button
    type="button"
    disabled={saving}
    onClick={handleSave}
    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-50 whitespace-nowrap shrink-0"
  >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? "Saving..." : dirty ? "Save Changes" : "Save Schedule"}</span>
        </button>
      </div>

      {feedback && <div
    role={feedback.type === "error" ? "alert" : "status"}
    className={`mt-4 rounded-lg border px-4 py-2.5 text-xs ${feedback.type === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}
  >
          {feedback.text}
        </div>}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {
    /* Weekly Working Hours */
  }
        <div className="space-y-2.5 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Weekly Shift Schedule
          </p>
          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/50">
            {WEEKDAYS.map((wd) => {
    const rule = schedule.weekly[wd.key];
    return <div
      key={wd.key}
      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
    >
                  <label className="inline-flex min-w-[100px] cursor-pointer items-center gap-2 font-medium text-slate-800">
                    <input
      type="checkbox"
      checked={rule.enabled}
      onChange={() => toggleDayEnabled(wd.key)}
      className="h-3.5 w-3.5 rounded border-slate-300 text-teal-800 focus:ring-teal-700"
    />
                    <span>{wd.label}</span>
                  </label>

                  {rule.enabled ? <div className="flex items-center gap-1.5 font-mono tabular-nums">
                      <select
      aria-label={`${wd.label} start hour`}
      value={rule.startHour}
      onChange={(e) => updateDayHour(wd.key, "startHour", Number(e.target.value))}
      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
    >
                        {Array.from({ length: 18 }, (_, idx) => idx + 5).map((hr) => <option key={hr} value={hr}>
                            {String(hr).padStart(2, "0")}:00
                          </option>)}
                      </select>
                      <span className="text-slate-400">–</span>
                      <select
      aria-label={`${wd.label} end hour`}
      value={rule.endHour}
      onChange={(e) => updateDayHour(wd.key, "endHour", Number(e.target.value))}
      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
    >
                        {Array.from({ length: 18 }, (_, idx) => idx + 6).map((hr) => <option key={hr} value={hr}>
                            {String(hr).padStart(2, "0")}:00
                          </option>)}
                      </select>
                    </div> : <span className="text-[11px] font-medium text-slate-400">Off Duty</span>}
                </div>;
  })}
          </div>
        </div>

        {
    /* 14-Day Interactive Calendar & Hourly Slots */
  }
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              14-Day Slot Calendar
            </p>
            <button
    type="button"
    onClick={() => toggleDateBlocked(selectedDate)}
    className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${isSelectedDateBlocked ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}
  >
              {isSelectedDateBlocked ? `Unblock ${selectedDate}` : `Block Entire Day (${selectedDate})`}
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((d) => {
    const active = selectedDate === d.dateKey;
    const dateBlocked = schedule.blockedDates.includes(d.dateKey);
    const dayOff = !schedule.weekly[d.weekday]?.enabled;
    return <button
      key={d.dateKey}
      type="button"
      onClick={() => setSelectedDate(d.dateKey)}
      className={`rounded-lg border px-2 py-2 text-center text-[11px] transition-colors ${active ? "border-teal-800 bg-teal-800 text-white" : dateBlocked || dayOff ? "border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200/70" : "border-slate-200 bg-white text-slate-800 hover:border-teal-700"}`}
    >
                  <div className="font-medium">{d.dayShort}</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums">{d.label}</div>
                </button>;
  })}
          </div>

          {
    /* Hourly Slots */
  }
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <Clock className="h-3.5 w-3.5 text-teal-800" />
                <span>Slots for {selectedDate} (click open slots to block/unblock)</span>
              </span>
              <span className="text-[11px] text-slate-500">
                {isSelectedDateBlocked ? "Full day blocked" : selectedWeekRule?.enabled ? `Working ${String(selectedWeekRule.startHour).padStart(2, "0")}:00\u2013${String(
    selectedWeekRule.endHour
  ).padStart(2, "0")}:00` : "Weekly day off"}
              </span>
            </div>

            {loadingSlots ? <div className="py-6 text-center text-xs text-slate-500">Checking live slots...</div> : <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {daySlots.map((slot) => {
    const localBlocked = schedule.blockedSlots.includes(slot.slotKey);
    const isBooked = slot.status === "booked";
    const isOutside = isSelectedDateBlocked || !selectedWeekRule?.enabled || slot.hour < selectedWeekRule.startHour || slot.hour >= selectedWeekRule.endHour;
    if (isBooked) {
      return <div
        key={slot.slotKey}
        title={`Booked (${slot.bookingCode || "Active"})`}
        className="flex flex-col items-center justify-center rounded-lg border border-teal-300 bg-teal-50 px-2 py-2 text-[11px] font-semibold text-teal-900"
      >
                        <span className="font-mono tabular-nums">{slot.label}</span>
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[10px]">
                          <Lock className="h-2.5 w-2.5" />
                          <span>{slot.bookingCode || "Booked"}</span>
                        </span>
                      </div>;
    }
    if (isOutside) {
      return <div
        key={slot.slotKey}
        className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-100 px-2 py-2 text-[11px] text-slate-400"
      >
                        <span className="font-mono tabular-nums">{slot.label}</span>
                        <span className="mt-0.5 text-[10px]">Off</span>
                      </div>;
    }
    return <button
      key={slot.slotKey}
      type="button"
      onClick={() => toggleSlotBlocked(slot.slotKey)}
      className={`flex flex-col items-center justify-center rounded-lg border px-2 py-2 text-[11px] font-medium transition-colors ${localBlocked ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100" : "border-slate-200 bg-white text-slate-800 hover:border-teal-700 hover:bg-teal-50/40"}`}
    >
                      <span className="font-mono font-semibold tabular-nums">{slot.label}</span>
                      <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px]">
                        {localBlocked ? <span>Blocked</span> : <>
                            <Check className="h-2.5 w-2.5 text-teal-700" />
                            <span>Open</span>
                          </>}
                      </span>
                    </button>;
  })}
              </div>}
          </div>
        </div>
      </div>
    </section>;
}
export {
  ProviderAvailabilityCalendar
};
