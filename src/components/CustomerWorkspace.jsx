import { useMemo, useState } from "react";
import { BadgeCheck, Bell, Lock, Plus, QrCode, Search, Star, User } from "lucide-react";
import { api } from "../lib/api";
import { BOOKING_STATUS_META } from "../lib/bookingStatus";
import { getCategoryLabel, getLocalizedService } from "../lib/i18n";
import { BookingTimeline } from "./BookingTimeline";
import { Sahulat3DViewer } from "./three/Sahulat3DViewer";
function CustomerWorkspace({
  user,
  language = "en",
  bookings,
  services,
  providers,
  notifications,
  loading,
  onOpenBookingModal,
  onOpenChat,
  onOpenReceipt,
  onOpenProfile,
  onMarkNotificationRead,
  onBookingUpdated,
  onBrowseMarketplace
}) {
  const isUr = language === "ur";
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [areaFilter, setAreaFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionError, setActionError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [reviewBookingId, setReviewBookingId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const unreadAlerts = notifications.filter((n) => !n.read);
  const bookingAreas = useMemo(() => {
    const set = /* @__PURE__ */ new Set();
    for (const b of bookings) {
      if (b.area?.trim()) set.add(b.area.trim());
    }
    return Array.from(set).sort();
  }, [bookings]);
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter === "active") {
        if (!["requested", "accepted", "en_route", "in_progress"].includes(b.status)) return false;
      } else if (statusFilter !== "all" && b.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && b.category !== categoryFilter) return false;
      if (areaFilter !== "all" && (b.area?.trim() || "") !== areaFilter) return false;
      if (!q) return true;
      return b.code.toLowerCase().includes(q) || b.serviceTitle.toLowerCase().includes(q) || (b.providerName || "").toLowerCase().includes(q) || (b.area || "").toLowerCase().includes(q) || b.address.toLowerCase().includes(q);
    });
  }, [bookings, statusFilter, categoryFilter, areaFilter, searchQuery]);
  const activeCount = bookings.filter(
    (b) => ["requested", "accepted", "en_route", "in_progress"].includes(b.status)
  ).length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;
  const activePipelineUsd = bookings.filter((b) => ["requested", "accepted", "en_route", "in_progress"].includes(b.status)).reduce((sum, b) => sum + b.priceUsd, 0);
  const handleCancel = async (bookingId) => {
    setActionError(null);
    setBusyId(bookingId);
    try {
      const res = await api.updateBookingStatus(bookingId, "cancelled", "Cancelled by customer");
      onBookingUpdated(res.booking);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to cancel booking.");
    } finally {
      setBusyId(null);
    }
  };
  const handleReviewSubmit = async (e, bookingId) => {
    e.preventDefault();
    setActionError(null);
    setBusyId(bookingId);
    try {
      const res = await api.submitReview(bookingId, rating, comment.trim());
      onBookingUpdated(res.booking);
      setReviewBookingId(null);
      setComment("");
      setRating(5);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to submit review.");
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
              Sahulat / {isUr ? "\u06A9\u0633\u0679\u0645\u0631 \u0688\u06CC\u0634 \u0628\u0648\u0631\u0688" : "Customer Dashboard"} ·{" "}
              {user.city || "Metro District"}
            </p>
            <h1 className="mt-0.5 font-display text-2xl font-semibold text-slate-900">
              {isUr ? `\u062E\u0648\u0634 \u0622\u0645\u062F\u06CC\u062F\u060C ${user.name}` : `Welcome back, ${user.name}`}
            </h1>
            <p className="mt-0.5 text-xs font-mono text-slate-500 tabular-nums">
              Device Key: {user.keyFingerprint || "Initializing"} ·{" "}
              {(user.verificationDocuments ?? []).length} docs saved
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onOpenProfile && <button
    type="button"
    onClick={onOpenProfile}
    className="rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100 whitespace-nowrap"
  >
              {isUr ? "\u067E\u0631\u0648\u0641\u0627\u0626\u0644 \u0627\u0648\u0631 \u062F\u0633\u062A\u0627\u0648\u06CC\u0632\u0627\u062A" : "Profile & Cloud Docs"}
            </button>}
          <button
    type="button"
    onClick={onBrowseMarketplace}
    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
            {isUr ? "\u0645\u06A9\u0645\u0644 \u06A9\u06CC\u0679\u0644\u0627\u06AF \u062F\u06CC\u06A9\u06BE\u06CC\u06BA" : "Browse Full Catalog"}
          </button>
          {services.length > 0 && <button
    type="button"
    onClick={() => onOpenBookingModal(services[0])}
    className="inline-flex items-center gap-2 rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900 whitespace-nowrap"
  >
              <Plus className="h-4 w-4" />
              <span>{isUr ? "\u0633\u0631\u0648\u0633 \u0628\u06A9 \u06A9\u0631\u06CC\u06BA" : "Book Service"}</span>
            </button>}
        </div>
      </div>

      {
    /* Interactive 3D Home Twin + Quick Photo Service Selector */
  }
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Sahulat3DViewer
    defaultModel="smart-home"
    title="Customer Home Systems Twin"
    heightClass="h-[360px]"
  />
        </div>
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-teal-800">Quick Residential Booking</p>
            <h2 className="mt-1 font-display text-lg font-semibold text-slate-900">
              Featured Care Visits
            </h2>
            <div className="mt-4 space-y-3">
              {services.slice(0, 4).map((svc) => {
    const localized = getLocalizedService(svc, language);
    return <div
      key={svc._id}
      className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
    >
                    <div className="flex items-center gap-3 min-w-0">
                      {svc.imageUrl && <img
      src={svc.imageUrl}
      alt={localized.title}
      referrerPolicy="no-referrer"
      className="h-12 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
    />}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {localized.title}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {svc.durationMinutes} min · ${svc.basePriceUsd}
                        </p>
                      </div>
                    </div>
                    <button
      type="button"
      onClick={() => onOpenBookingModal(svc)}
      className="rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
    >
                      {isUr ? "\u0628\u06A9 \u06A9\u0631\u06CC\u06BA" : "Book"}
                    </button>
                  </div>;
  })}
            </div>
          </div>
          <button
    type="button"
    onClick={onBrowseMarketplace}
    className="mt-4 w-full rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
  >
            View All {services.length} Services
          </button>
        </div>
      </div>

      {
    /* Metrics Row */
  }
      <div className="mt-6 grid grid-cols-1 border border-slate-200 bg-white sm:grid-cols-3">
        <div className="border-b border-slate-200 p-5 sm:border-b-0 sm:border-r">
          <p className="text-xs text-slate-500">Active Appointments</p>
          <p className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
            {activeCount}
          </p>
        </div>
        <div className="border-b border-slate-200 p-5 sm:border-b-0 sm:border-r">
          <p className="text-xs text-slate-500">Completed Visits</p>
          <p className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
            {completedCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Total Spent (Simulated)</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            $
            {bookings.filter((b) => b.status === "completed").reduce((sum, b) => sum + b.priceUsd, 0)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            Active commitments: ${activePipelineUsd}
          </p>
        </div>
      </div>

      {unreadAlerts.length > 0 && <section
    aria-label="Live status alerts"
    className="mt-6 rounded-xl border border-teal-200 bg-teal-50/70 p-4"
  >
          <div className="flex items-center justify-between gap-2 pb-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-900">
              <Bell className="h-3.5 w-3.5 text-teal-800" />
              <span>Live Updates ({unreadAlerts.length})</span>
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

      {actionError && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {actionError}
        </div>}

      {
    /* Bookings List */
  }
      <section className="mt-8">
        <div className="flex flex-col justify-between gap-4 pb-4 lg:flex-row lg:items-center">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Your Bookings ({filtered.length}/{bookings.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
    type="search"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    placeholder="Search code, service, area..."
    aria-label="Search customer bookings"
    className="w-48 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
  />
            </div>

            <select
    aria-label="Filter bookings by status"
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
  >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="requested">Requested</option>
              <option value="accepted">Accepted</option>
              <option value="en_route">On the way</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
    aria-label="Filter bookings by category"
    value={categoryFilter}
    onChange={(e) => setCategoryFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
  >
              <option value="all">{getCategoryLabel("all", language)}</option>
              <option value="home">{getCategoryLabel("home", language)}</option>
              <option value="health">{getCategoryLabel("health", language)}</option>
              <option value="bills">{getCategoryLabel("bills", language)}</option>
              <option value="tutoring">{getCategoryLabel("tutoring", language)}</option>
            </select>

            {bookingAreas.length > 0 && <select
    aria-label="Filter bookings by area"
    value={areaFilter}
    onChange={(e) => setAreaFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
  >
                <option value="all">All Areas</option>
                {bookingAreas.map((areaName) => <option key={areaName} value={areaName}>
                    {areaName}
                  </option>)}
              </select>}

            {(searchQuery || statusFilter !== "all" || categoryFilter !== "all" || areaFilter !== "all") && <button
    type="button"
    onClick={() => {
      setSearchQuery("");
      setStatusFilter("all");
      setCategoryFilter("all");
      setAreaFilter("all");
    }}
    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
  >
                Reset
              </button>}
          </div>
        </div>

        {loading ? <div className="space-y-3">
            <div className="h-28 rounded-xl border border-slate-200 bg-white p-5" />
            <div className="h-28 rounded-xl border border-slate-200 bg-white p-5" />
          </div> : filtered.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-900">No bookings in this view yet.</p>
            <p className="mt-1 text-xs text-slate-500">
              Schedule a home or clinical service to see live dispatch updates and encrypted
              specialist coordination.
            </p>
            {services.length > 0 && <button
    type="button"
    onClick={() => onOpenBookingModal(services[0])}
    className="mt-4 rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900"
  >
                Schedule First Visit
              </button>}
          </div> : <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {filtered.map((booking) => {
    const statusMeta = BOOKING_STATUS_META[booking.status];
    const canCancel = booking.status === "requested" || booking.status === "accepted";
    const canChat = Boolean(booking.providerId);
    const canReview = booking.status === "completed" && !booking.review;
    return <div key={booking._id} className="p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {booking.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${statusMeta.textClass}`}>
                          {statusMeta.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(booking.scheduledAt).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-slate-900">
                        {booking.serviceTitle}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                        {booking.area && <>
                            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-medium text-slate-700">
                              {booking.area}
                            </span>
                            <span aria-hidden="true">·</span>
                          </>}
                        <span>Address: {booking.address}</span>
                        <span aria-hidden="true">·</span>
                        {booking.providerName ? <span className="inline-flex items-center gap-1.5">
                            <span>Specialist: {booking.providerName}</span>
                            {providers.some(
      (p) => p.id === booking.providerId && p.verified
    ) && <span className="inline-flex items-center gap-1 rounded border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[11px] font-semibold text-teal-900">
                                <BadgeCheck className="h-3 w-3 text-teal-800" />
                                <span>Verified</span>
                              </span>}
                          </span> : <span>Awaiting specialist claim</span>}
                      </div>
                      {booking.notes && <p className="text-xs text-slate-500">Notes: {booking.notes}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                        ${booking.priceUsd}
                      </span>

                      <button
      type="button"
      onClick={() => onOpenReceipt(booking)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
    >
                        <QrCode className="h-3.5 w-3.5 text-teal-800" />
                        <span>Receipt &amp; QR</span>
                      </button>

                      {canChat && <button
      type="button"
      onClick={() => onOpenChat(booking)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-teal-700 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100 whitespace-nowrap"
    >
                          <Lock className="h-3.5 w-3.5" />
                          <span>E2EE Chat</span>
                        </button>}

                      {canCancel && <button
      type="button"
      disabled={busyId === booking._id}
      onClick={() => handleCancel(booking._id)}
      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
    >
                          Cancel
                        </button>}

                      {canReview && <button
      type="button"
      onClick={() => setReviewBookingId(reviewBookingId === booking._id ? null : booking._id)}
      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
    >
                          <Star className="h-3.5 w-3.5" />
                          <span>Leave Review</span>
                        </button>}
                    </div>
                  </div>

                  <BookingTimeline
      booking={booking}
      defaultOpen={booking.status !== "completed" && booking.status !== "cancelled"}
    />

                  {booking.review && <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      Your rating: <span className="font-semibold text-slate-900 tabular-nums">{booking.review.rating}/5</span> — {booking.review.comment}
                    </div>}

                  {reviewBookingId === booking._id && <form
      onSubmit={(e) => handleReviewSubmit(e, booking._id)}
      className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end"
    >
                      <div>
                        <label className="block text-xs font-medium text-slate-700">Rating</label>
                        <select
      value={rating}
      onChange={(e) => setRating(Number(e.target.value))}
      className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
    >
                          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>
                              {n} Stars
                            </option>)}
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-slate-700">Feedback</label>
                        <input
      type="text"
      required
      minLength={2}
      value={comment}
      onChange={(e) => setComment(e.target.value)}
      placeholder="Share feedback on timeliness and service quality..."
      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
    />
                      </div>
                      <button
      type="submit"
      disabled={busyId === booking._id}
      className="rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900 whitespace-nowrap"
    >
                        Submit Review
                      </button>
                    </form>}
                </div>;
  })}
          </div>}
      </section>
    </div>;
}
export {
  CustomerWorkspace
};
