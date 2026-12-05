import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  Bell,
  Clock,
  Eye,
  FileText,
  Lock,
  QrCode,
  Search,
  Star,
  Upload,
  User,
  X
} from "lucide-react";
import { api } from "../lib/api";
import { BOOKING_STATUS_META } from "../lib/bookingStatus";
import { getCategoryLabel } from "../lib/i18n";
import { BookingTimeline } from "./BookingTimeline";
import { DocumentPreviewModal, formatDocumentSize } from "./DocumentPreviewModal";
import { ProviderAvailabilityCalendar } from "./ProviderAvailabilityCalendar";
import { Sahulat3DViewer } from "./three/Sahulat3DViewer";
const NEXT_STAGE = {
  accepted: { next: "en_route", label: "Mark On the way" },
  en_route: { next: "in_progress", label: "Start Service" },
  in_progress: { next: "completed", label: "Complete Visit" }
};
function ProviderWorkspace({
  user,
  language = "en",
  bookings,
  notifications,
  loading,
  onOpenChat,
  onOpenReceipt,
  onOpenProfile,
  onMarkNotificationRead,
  onBookingUpdated,
  onUserUpdated
}) {
  const isUr = language === "ur";
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [licenseInput, setLicenseInput] = useState(user.licenseId || "");
  const [uploadingDocs, setUploadingDocs] = useState(false);
  const [docSuccess, setDocSuccess] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [jobSearch, setJobSearch] = useState("");
  const [jobAreaFilter, setJobAreaFilter] = useState("all");
  const [assignedStatusFilter, setAssignedStatusFilter] = useState("all");
  const verificationStatus = user.verificationStatus ?? (user.verified ? "verified" : "pending");
  const uploadedDocs = user.verificationDocuments ?? [];
  const unreadAlerts = notifications.filter((n) => !n.read);
  const openDispatchAll = bookings.filter(
    (b) => b.status === "requested" && (b.providerId === null || b.providerId === user.id)
  );
  const myJobsAll = bookings.filter((b) => b.providerId === user.id && b.status !== "requested");
  const jobAreas = useMemo(() => {
    const set = /* @__PURE__ */ new Set();
    for (const b of [...openDispatchAll, ...myJobsAll]) {
      if (b.area?.trim()) set.add(b.area.trim());
    }
    return Array.from(set).sort();
  }, [openDispatchAll, myJobsAll]);
  const openDispatch = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return openDispatchAll.filter((b) => {
      if (jobAreaFilter !== "all" && (b.area?.trim() || "") !== jobAreaFilter) return false;
      if (!q) return true;
      return b.code.toLowerCase().includes(q) || b.serviceTitle.toLowerCase().includes(q) || b.customerName.toLowerCase().includes(q) || (b.area || "").toLowerCase().includes(q) || b.address.toLowerCase().includes(q);
    });
  }, [openDispatchAll, jobSearch, jobAreaFilter]);
  const myJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return myJobsAll.filter((b) => {
      if (assignedStatusFilter !== "all" && b.status !== assignedStatusFilter) return false;
      if (jobAreaFilter !== "all" && (b.area?.trim() || "") !== jobAreaFilter) return false;
      if (!q) return true;
      return b.code.toLowerCase().includes(q) || b.serviceTitle.toLowerCase().includes(q) || b.customerName.toLowerCase().includes(q) || (b.area || "").toLowerCase().includes(q) || b.address.toLowerCase().includes(q);
    });
  }, [myJobsAll, jobSearch, jobAreaFilter, assignedStatusFilter]);
  const simulatedEarningsUsd = Math.round(
    myJobsAll.filter((j) => j.status === "completed").reduce((sum, j) => sum + j.priceUsd * 0.88, 0) * 100
  ) / 100;
  const bookingsTick = useMemo(
    () => bookings.reduce(
      (sum, b) => sum + b.timeline.length + (b.status === "cancelled" ? 1 : 0),
      0
    ),
    [bookings]
  );
  const reviewStats = useMemo(() => {
    const reviewed = myJobsAll.filter((b) => b.status === "completed" && b.review).sort(
      (a, b) => new Date(b.review.createdAt).getTime() - new Date(a.review.createdAt).getTime()
    );
    const total = reviewed.length;
    const sum = reviewed.reduce((acc, b) => acc + (b.review?.rating ?? 0), 0);
    const average = total > 0 ? Math.round(sum / total * 10) / 10 : user.rating;
    const positiveCount = reviewed.filter((b) => (b.review?.rating ?? 0) >= 4).length;
    const positiveRatePct = total > 0 ? Math.round(positiveCount / total * 100) : 0;
    const distribution = [5, 4, 3, 2, 1].map((star) => {
      const count = reviewed.filter((b) => b.review?.rating === star).length;
      const pct = total > 0 ? Math.round(count / total * 100) : 0;
      return { star, count, pct };
    });
    return { reviewed, total, average, positiveRatePct, distribution };
  }, [myJobsAll, user.rating]);
  const handleAccept = async (bookingId) => {
    setError(null);
    setBusyId(bookingId);
    try {
      const res = await api.acceptBooking(bookingId);
      onBookingUpdated(res.booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to claim booking.");
    } finally {
      setBusyId(null);
    }
  };
  const handleAdvance = async (bookingId, nextStatus) => {
    setError(null);
    setBusyId(bookingId);
    try {
      const res = await api.updateBookingStatus(bookingId, nextStatus);
      onBookingUpdated(res.booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update booking status.");
    } finally {
      setBusyId(null);
    }
  };
  return <div className="mx-auto max-w-[1360px] px-6 py-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-teal-50 text-teal-800">
            {user.avatarUrl ? <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" /> : <User className="h-6 w-6" />}
          </div>
          <div>
            <p className="text-xs font-medium text-teal-800">
              Sahulat / {isUr ? "\u067E\u0631\u0648\u0648\u0627\u0626\u06CC\u0688\u0631 \u0688\u06CC\u0634 \u0628\u0648\u0631\u0688" : "Provider Dashboard"} ·{" "}
              {getCategoryLabel(user.specialty || "home", language)}
            </p>
            <h1 className="mt-0.5 font-display text-2xl font-semibold text-slate-900">{user.name}</h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Credential: {user.licenseId || "Registered"} · Zone: {user.city || "Metro District"} ·{" "}
              <span className="font-mono tabular-nums">
                Key: {user.keyFingerprint || "Initializing"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {onOpenProfile && <button
    type="button"
    onClick={onOpenProfile}
    className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100 whitespace-nowrap"
  >
              {isUr ? "\u067E\u0631\u0648\u0641\u0627\u0626\u0644 \u0627\u0648\u0631 \u062F\u0633\u062A\u0627\u0648\u06CC\u0632\u0627\u062A" : "Profile & Cloud Docs"}
            </button>}
          {verificationStatus === "verified" ? <span className="inline-flex items-center gap-1.5 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-teal-900">
              <BadgeCheck className="h-4 w-4 text-teal-800" />
              <span>Verified Specialist · Dispatch Eligible</span>
            </span> : verificationStatus === "rejected" ? <span className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-red-800">
              <AlertTriangle className="h-4 w-4" />
              <span>Verification Rejected</span>
            </span> : <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-800">
              <Clock className="h-4 w-4" />
              <span>Pending Admin Verification</span>
            </span>}
        </div>
      </div>

      {verificationStatus === "rejected" && <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">
          <p className="font-semibold">Application Rejected by Marketplace Administration</p>
          <p className="mt-1 text-xs leading-relaxed text-red-800">
            {user.verificationNote ? `Reason: ${user.verificationNote}` : "Your submitted credentials did not pass verification review."}{" "}
            Upload updated credential documents below to resubmit your profile for admin approval.
          </p>
        </div>}

      {verificationStatus === "pending" && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          Your specialist application is pending administrator verification. Ensure your license and
          ID documents are uploaded below—once an Admin approves your credentials, live dispatch
          claiming unlocks automatically.
        </div>}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Sahulat3DViewer
    defaultModel={user.specialty === "home" ? "smart-home" : "clinical-kit"}
    title="Specialist Equipment & Diagnostics Twin"
    heightClass="h-[340px]"
  />
        </div>
        <div className="grid grid-cols-1 border border-slate-200 bg-white lg:col-span-5">
          <div className="border-b border-slate-200 p-5">
            <p className="text-xs text-slate-500">Open Dispatch Queue</p>
            <p className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
              {openDispatch.length}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Requests waiting in your specialty pool
            </p>
          </div>
          <div className="border-b border-slate-200 p-5">
            <p className="text-xs text-slate-500">Active Assigned Visits</p>
            <p className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
              {myJobs.filter((j) => ["accepted", "en_route", "in_progress"].includes(j.status)).length}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Synchronized live via WebSocket
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-slate-500">Completed / Simulated Payout (88%)</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {user.completedJobs} · ${simulatedEarningsUsd.toFixed(0)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
              Rating: {user.rating.toFixed(1)}★ customer score
            </p>
          </div>
        </div>
      </div>

      {unreadAlerts.length > 0 && <section
    aria-label="Live provider alerts"
    className="mt-6 rounded-xl border border-teal-200 bg-teal-50/70 p-4"
  >
          <div className="flex items-center justify-between gap-2 pb-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-900">
              <Bell className="h-3.5 w-3.5 text-teal-800" />
              <span>Live Dispatch &amp; Verification Alerts ({unreadAlerts.length})</span>
            </p>
          </div>
          <div className="space-y-2">
            {unreadAlerts.slice(0, 3).map((alert) => <div
    key={alert._id}
    className="flex flex-col justify-between gap-2 rounded-lg border border-teal-200 bg-white px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
  >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">
                    {alert.bookingCode ? <span className="mr-1.5 font-mono text-teal-800 tabular-nums">
                        {alert.bookingCode}
                      </span> : null}
                    {alert.title}
                  </p>
                  <p className="mt-0.5 text-slate-600">{alert.message}</p>
                </div>
                <button
    type="button"
    onClick={() => onMarkNotificationRead(alert._id)}
    className="shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
                  Mark read
                </button>
              </div>)}
          </div>
        </section>}

      {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>}

      {
    /* Search & Filters Bar */
  }
      <div className="mt-8 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
    type="search"
    value={jobSearch}
    onChange={(e) => setJobSearch(e.target.value)}
    placeholder="Search dispatch & jobs by code, customer, service, or area..."
    aria-label="Search provider jobs"
    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
  />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {jobAreas.length > 0 && <select
    aria-label="Filter jobs by area"
    value={jobAreaFilter}
    onChange={(e) => setJobAreaFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
  >
              <option value="all">All Areas</option>
              {jobAreas.map((areaName) => <option key={areaName} value={areaName}>
                  {areaName}
                </option>)}
            </select>}
          <select
    aria-label="Filter assigned jobs by status"
    value={assignedStatusFilter}
    onChange={(e) => setAssignedStatusFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
  >
            <option value="all">All Assigned Stages</option>
            <option value="accepted">Accepted</option>
            <option value="en_route">On the way</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {(jobSearch || jobAreaFilter !== "all" || assignedStatusFilter !== "all") && <button
    type="button"
    onClick={() => {
      setJobSearch("");
      setJobAreaFilter("all");
      setAssignedStatusFilter("all");
    }}
    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
  >
              Reset
            </button>}
        </div>
      </div>

      {
    /* Open Dispatch Queue */
  }
      <section className="mt-6">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Live Dispatch Requests ({openDispatch.length})
        </h2>
        <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {loading ? <div className="p-6 text-xs text-slate-500">Loading dispatch queue...</div> : openDispatch.length === 0 ? <div className="p-8 text-center text-xs text-slate-500">
              No pending customer requests match your current filter. New bookings appear here in
              real time.
            </div> : openDispatch.map((job) => <div
    key={job._id}
    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
  >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {job.code}
                    </span>
                    {job.area && <>
                        <span aria-hidden="true">·</span>
                        <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-medium text-slate-700">
                          {job.area}
                        </span>
                      </>}
                    <span aria-hidden="true">·</span>
                    <span>Customer: {job.customerName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{new Date(job.scheduledAt).toLocaleString()}</span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                    {job.serviceTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Address: {job.address}
                    {job.notes ? ` \xB7 Note: ${job.notes}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                    ${job.priceUsd}
                  </span>
                  <button
    type="button"
    disabled={!user.verified || busyId === job._id}
    onClick={() => handleAccept(job._id)}
    className="rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-50 whitespace-nowrap"
  >
                    {busyId === job._id ? "Claiming..." : "Accept Job"}
                  </button>
                </div>
              </div>)}
        </div>
      </section>

      {
    /* Assigned Visits */
  }
      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Assigned Jobs ({myJobs.length})
        </h2>
        <div className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {myJobs.length === 0 ? <div className="p-8 text-center text-xs text-slate-500">
              No assigned visits match your current filter.
            </div> : myJobs.map((job) => {
    const stageAction = NEXT_STAGE[job.status];
    const statusMeta = BOOKING_STATUS_META[job.status];
    const canProviderCancel = job.status === "accepted" || job.status === "en_route";
    return <div key={job._id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {job.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${statusMeta.textClass}`}>
                          {statusMeta.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(job.scheduledAt).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                        {job.serviceTitle}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {job.area ? `${job.area} \xB7 ` : ""}Customer: {job.customerName} · Address:{" "}
                        {job.address}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                        ${job.priceUsd}
                      </span>

                      <button
      type="button"
      onClick={() => onOpenReceipt(job)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
    >
                        <QrCode className="h-3.5 w-3.5 text-teal-800" />
                        <span>Receipt &amp; QR</span>
                      </button>

                      <button
      type="button"
      onClick={() => onOpenChat(job)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100 whitespace-nowrap"
    >
                        <Lock className="h-3.5 w-3.5" />
                        <span>E2EE Chat</span>
                      </button>

                      {canProviderCancel && <button
      type="button"
      disabled={busyId === job._id}
      onClick={() => handleAdvance(job._id, "cancelled")}
      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
    >
                          Cancel
                        </button>}

                      {stageAction && <button
      type="button"
      disabled={busyId === job._id}
      onClick={() => handleAdvance(job._id, stageAction.next)}
      className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap"
    >
                          {stageAction.label}
                        </button>}
                    </div>
                  </div>
                  <BookingTimeline booking={job} />
                </div>;
  })}
        </div>
      </section>

      {
    /* Provider Availability & Slot Conflict Calendar */
  }
      <ProviderAvailabilityCalendar
    user={user}
    realtimeBookingTick={bookingsTick}
    onUserUpdated={onUserUpdated}
  />

      {
    /* Customer Reviews & Rating Aggregation Report */
  }
      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              <span>Customer Reviews &amp; Rating Report</span>
            </p>
            <h2 className="mt-0.5 font-display text-lg font-semibold text-slate-900">
              Aggregated Specialist Rating Breakdown
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono font-semibold text-slate-900 tabular-nums">
              {reviewStats.average.toFixed(1)} ★ ({reviewStats.total} reviews)
            </span>
            {reviewStats.total > 0 && <span className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono font-semibold text-emerald-800 tabular-nums">
                {reviewStats.positiveRatePct}% positive (4★–5★)
              </span>}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Star Distribution
            </p>
            {reviewStats.distribution.map((row) => <div key={row.star} className="flex items-center gap-3 text-xs">
                <span className="w-9 shrink-0 font-mono font-semibold text-slate-800 tabular-nums">
                  {row.star} ★
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
    className="h-full bg-amber-500 transition-all"
    style={{ width: `${row.pct}%` }}
  />
                </div>
                <span className="w-16 shrink-0 text-right font-mono text-[11px] text-slate-600 tabular-nums">
                  {row.count} ({row.pct}%)
                </span>
              </div>)}
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Verified Visit Feedback
            </p>
            {reviewStats.reviewed.length === 0 ? <div className="mt-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                Completed visits reviewed by customers appear here automatically with live rating
                recomputation.
              </div> : <div className="mt-2 max-h-64 divide-y divide-slate-200 overflow-y-auto rounded-lg border border-slate-200">
                {reviewStats.reviewed.map((job) => <div key={job._id} className="p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {job.code}
                        </span>
                        <span className="font-medium text-slate-700">{job.serviceTitle}</span>
                      </div>
                      <span className="font-mono font-semibold text-amber-600 tabular-nums">
                        {"\u2605".repeat(job.review.rating)} ({job.review.rating}/5)
                      </span>
                    </div>
                    {job.review.comment && <p className="mt-1.5 text-slate-700">“{job.review.comment}”</p>}
                    <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                      {job.customerName} · {new Date(job.review.createdAt).toLocaleDateString()}
                    </p>
                  </div>)}
              </div>}
          </div>
        </div>
      </section>

      {
    /* Credential & Verification Documents */
  }
      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Credential &amp; Verification Documents
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Stored privately on the server and accessible only to you and marketplace administrators.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-600 tabular-nums">
            {uploadedDocs.length}/6 files on record
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Submitted Files
            </h3>
            {uploadedDocs.length === 0 ? <div className="mt-3 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-5 text-xs text-slate-500">
                No credential documents uploaded yet. Attach a valid trade license, clinical
                registration, or government ID to expedite verification.
              </div> : <ul className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200">
                {uploadedDocs.map((doc) => <li
    key={doc.id}
    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText className="h-4 w-4 shrink-0 text-teal-800" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">{doc.originalName}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {formatDocumentSize(doc.sizeBytes)} ·{" "}
                          {new Date(doc.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <button
    type="button"
    onClick={() => setPreviewDoc(doc)}
    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
  >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Inspect</span>
                    </button>
                  </li>)}
              </ul>}
          </div>

          <form
    onSubmit={async (e) => {
      e.preventDefault();
      if (selectedDocs.length === 0) {
        setError("Please select at least one PDF, JPG, PNG, or WEBP file.");
        return;
      }
      setError(null);
      setDocSuccess(null);
      setUploadingDocs(true);
      try {
        const res = await api.uploadProviderDocuments(selectedDocs, licenseInput);
        onUserUpdated(res.user);
        setSelectedDocs([]);
        setDocSuccess(
          res.user.verificationStatus === "verified" ? "Documents added to your verified profile." : "Documents uploaded and submitted for administrator review."
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to upload documents.");
      } finally {
        setUploadingDocs(false);
      }
    }}
    className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 lg:col-span-6"
  >
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Upload / Resubmit Credentials
            </h3>
            <div>
              <label htmlFor="provider-license-input" className="block text-xs font-medium text-slate-700">
                License / Trade Credential ID
              </label>
              <input
    id="provider-license-input"
    type="text"
    value={licenseInput}
    onChange={(e) => setLicenseInput(e.target.value)}
    placeholder="e.g. RN-44810 or HVAC-992"
    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
  />
            </div>

            <div>
              <label
    htmlFor="provider-doc-upload"
    className="flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-slate-300 bg-white px-3 py-3 text-xs text-slate-600 hover:border-teal-700"
  >
                <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                  <Upload className="h-4 w-4 text-teal-800" />
                  <span>Select PDF or Image Documents (max 3 per batch, 5 MB each)</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {selectedDocs.length}/3
                </span>
              </label>
              <input
    id="provider-doc-upload"
    type="file"
    multiple
    accept=".pdf,image/jpeg,image/png,image/webp"
    disabled={uploadedDocs.length >= 6}
    onChange={(e) => {
      const picked = Array.from(e.target.files || []);
      e.target.value = "";
      if (picked.length === 0) return;
      const combined = [...selectedDocs, ...picked];
      if (combined.length > 3) {
        setError("Select up to 3 documents per upload.");
        return;
      }
      if (uploadedDocs.length + combined.length > 6) {
        setError("Maximum 6 documents stored per provider account.");
        return;
      }
      const oversized = combined.find((f) => f.size > 5 * 1024 * 1024);
      if (oversized) {
        setError(`File "${oversized.name}" exceeds the 5 MB limit.`);
        return;
      }
      setError(null);
      setDocSuccess(null);
      setSelectedDocs(combined);
    }}
    className="sr-only"
  />
            </div>

            {selectedDocs.length > 0 && <ul className="space-y-1.5">
                {selectedDocs.map((file, idx) => <li
    key={`${file.name}-${idx}`}
    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
  >
                    <span className="truncate font-medium">{file.name}</span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {formatDocumentSize(file.size)}
                      </span>
                      <button
    type="button"
    onClick={() => setSelectedDocs((prev) => prev.filter((_, i) => i !== idx))}
    aria-label={`Remove ${file.name}`}
    className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
  >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  </li>)}
              </ul>}

            {docSuccess && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                {docSuccess}
              </div>}

            <button
    type="submit"
    disabled={uploadingDocs || selectedDocs.length === 0 || uploadedDocs.length >= 6}
    className="w-full rounded-lg bg-teal-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-50"
  >
              {uploadingDocs ? "Uploading Credentials..." : "Upload & Submit for Review"}
            </button>
          </form>
        </div>
      </section>

      <DocumentPreviewModal
    providerId={previewDoc ? user.id : null}
    document={previewDoc}
    onClose={() => setPreviewDoc(null)}
  />
    </div>;
}
export {
  ProviderWorkspace
};
