const BOOKING_STATUS_META = {
  requested: {
    label: "Requested",
    textClass: "text-amber-800",
    borderClass: "border-amber-200 bg-amber-50 text-amber-800"
  },
  accepted: {
    label: "Accepted",
    textClass: "text-teal-800",
    borderClass: "border-teal-200 bg-teal-50 text-teal-900"
  },
  en_route: {
    label: "On the way",
    textClass: "text-sky-800",
    borderClass: "border-sky-200 bg-sky-50 text-sky-900"
  },
  in_progress: {
    label: "In Progress",
    textClass: "text-teal-900 font-semibold",
    borderClass: "border-teal-300 bg-teal-50 text-teal-900"
  },
  completed: {
    label: "Completed",
    textClass: "text-emerald-800",
    borderClass: "border-emerald-200 bg-emerald-50 text-emerald-900"
  },
  cancelled: {
    label: "Cancelled",
    textClass: "text-slate-600",
    borderClass: "border-slate-200 bg-slate-100 text-slate-700"
  }
};
const BOOKING_FLOW_STEPS = [
  "requested",
  "accepted",
  "en_route",
  "in_progress",
  "completed"
];
export {
  BOOKING_FLOW_STEPS,
  BOOKING_STATUS_META
};
