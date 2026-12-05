import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BadgeCheck,
  BarChart3,
  Briefcase,
  ClipboardList,
  Eye,
  FileText,
  MapPin,
  Plus,
  QrCode,
  Search,
  ShieldAlert,
  Star,
  Users,
  X
} from "lucide-react";
import { api } from "../lib/api";
import { BOOKING_STATUS_META } from "../lib/bookingStatus";
import { getCategoryLabel } from "../lib/i18n";
import { BookingTimeline } from "./BookingTimeline";
import { DocumentPreviewModal, formatDocumentSize } from "./DocumentPreviewModal";
import { Sahulat3DViewer } from "./three/Sahulat3DViewer";
function getBookingArea(b) {
  if (b.area?.trim()) return b.area.trim();
  if (b.address.includes(",")) {
    const seg = b.address.split(",").map((s) => s.trim()).filter(Boolean).pop();
    if (seg) return seg;
  }
  return "Metro Central";
}
function AdminWorkspace({
  currentUser,
  realtimeTick,
  onServicesChanged,
  onProvidersChanged,
  onOpenReceipt
}) {
  const [section, setSection] = useState("overview");
  const [metrics, setMetrics] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [reviewReport, setReviewReport] = useState(null);
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [bookingCategoryFilter, setBookingCategoryFilter] = useState("all");
  const [bookingAreaFilter, setBookingAreaFilter] = useState("all");
  const [reviewSearch, setReviewSearch] = useState("");
  const [reviewStarFilter, setReviewStarFilter] = useState("all");
  const [reviewCategoryFilter, setReviewCategoryFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [userVerifyFilter, setUserVerifyFilter] = useState("all");
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("home");
  const [newSummary, setNewSummary] = useState("");
  const [newDuration, setNewDuration] = useState(60);
  const [newPrice, setNewPrice] = useState(50);
  const [newChecklist, setNewChecklist] = useState("");
  const [reviewProvider, setReviewProvider] = useState(null);
  const [reviewNote, setReviewNote] = useState("");
  const [historyBooking, setHistoryBooking] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);
  const loadOverview = useCallback(async () => {
    try {
      const res = await api.adminOverview();
      setMetrics(res.metrics);
      setAnalytics(res.analytics);
      setReviewReport(res.reviewReport);
      setUsers(res.users);
      setServices(res.services);
      setBookings(res.bookings);
      setAuditLogs(res.auditLogs);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load marketplace console.");
    } finally {
      setLoading(false);
    }
  }, []);
  const bookingAreas = useMemo(() => {
    const set = /* @__PURE__ */ new Set();
    for (const b of bookings) set.add(getBookingArea(b));
    return Array.from(set).sort();
  }, [bookings]);
  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter !== "all" && b.status !== bookingStatusFilter) return false;
      if (bookingCategoryFilter !== "all" && b.category !== bookingCategoryFilter) return false;
      if (bookingAreaFilter !== "all" && getBookingArea(b) !== bookingAreaFilter) return false;
      if (!q) return true;
      return b.code.toLowerCase().includes(q) || b.serviceTitle.toLowerCase().includes(q) || b.customerName.toLowerCase().includes(q) || (b.providerName || "").toLowerCase().includes(q) || getBookingArea(b).toLowerCase().includes(q) || b.address.toLowerCase().includes(q);
    });
  }, [bookings, bookingSearch, bookingStatusFilter, bookingCategoryFilter, bookingAreaFilter]);
  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter !== "all" && u.role !== userRoleFilter) return false;
      const vStatus = u.verificationStatus ?? (u.verified ? "verified" : "pending");
      if (userVerifyFilter !== "all" && (u.role !== "provider" || vStatus !== userVerifyFilter)) {
        return false;
      }
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.licenseId || "").toLowerCase().includes(q) || (u.city || "").toLowerCase().includes(q);
    });
  }, [users, userSearch, userRoleFilter, userVerifyFilter]);
  const filteredReviews = useMemo(() => {
    if (!reviewReport) return [];
    const q = reviewSearch.trim().toLowerCase();
    return reviewReport.reviews.filter((r) => {
      if (reviewCategoryFilter !== "all" && r.category !== reviewCategoryFilter) return false;
      if (reviewStarFilter === "5" && r.rating !== 5) return false;
      if (reviewStarFilter === "4" && r.rating !== 4) return false;
      if (reviewStarFilter === "low" && r.rating > 3) return false;
      if (!q) return true;
      return r.bookingCode.toLowerCase().includes(q) || r.serviceTitle.toLowerCase().includes(q) || r.customerDisplayName.toLowerCase().includes(q) || (r.providerName || "").toLowerCase().includes(q) || r.area.toLowerCase().includes(q) || r.comment.toLowerCase().includes(q);
    });
  }, [reviewReport, reviewSearch, reviewStarFilter, reviewCategoryFilter]);
  useEffect(() => {
    loadOverview();
  }, [loadOverview, realtimeTick]);
  const handleVerifyProvider = async (providerId, decision, note) => {
    setBusyId(providerId);
    setError(null);
    try {
      await api.adminVerifyProvider(providerId, decision, note);
      await loadOverview();
      onProvidersChanged();
      setReviewProvider(null);
      setReviewNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update provider verification.");
    } finally {
      setBusyId(null);
    }
  };
  const handleToggleSuspend = async (userId, suspended) => {
    setBusyId(userId);
    setError(null);
    try {
      await api.adminSetUserStatus(userId, suspended);
      await loadOverview();
      onProvidersChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user status.");
    } finally {
      setBusyId(null);
    }
  };
  const handleToggleService = async (service) => {
    setBusyId(service._id);
    setError(null);
    try {
      await api.adminUpdateService(service._id, { active: !service.active });
      await loadOverview();
      onServicesChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update service.");
    } finally {
      setBusyId(null);
    }
  };
  const handleCreateService = async (e) => {
    e.preventDefault();
    setError(null);
    setBusyId("create-service");
    try {
      const checklist = newChecklist.split("\n").map((line) => line.trim()).filter(Boolean);
      await api.adminCreateService({
        title: newTitle.trim(),
        category: newCategory,
        summary: newSummary.trim(),
        durationMinutes: newDuration,
        basePriceUsd: newPrice,
        checklist
      });
      setNewTitle("");
      setNewSummary("");
      setNewChecklist("");
      await loadOverview();
      onServicesChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create service.");
    } finally {
      setBusyId(null);
    }
  };
  const handleAdminCancelBooking = async (bookingId) => {
    setBusyId(bookingId);
    setError(null);
    try {
      await api.updateBookingStatus(bookingId, "cancelled", "Cancelled by marketplace administrator");
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel booking.");
    } finally {
      setBusyId(null);
    }
  };
  const navItems = [
    { id: "overview", label: "Operations Overview", icon: Activity },
    { id: "users", label: "Specialists & Users", icon: Users },
    { id: "catalog", label: "Service Catalog", icon: Briefcase },
    { id: "bookings", label: "Marketplace Bookings", icon: ClipboardList },
    { id: "reviews", label: "Reviews & Ratings", icon: Star },
    { id: "audit", label: "Security Audit Log", icon: ShieldAlert }
  ];
  return <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-6 py-8 lg:flex-row">
      {
    /* Sidebar */
  }
      <aside className="w-full shrink-0 lg:w-64">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="border-b border-slate-100 pb-3">
            <p className="text-xs font-medium text-teal-800">Admin Console</p>
            <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
              {currentUser.name}
            </p>
          </div>
          <nav className="mt-3 space-y-1">
            {navItems.map((item) => {
    const Icon = item.icon;
    const active = section === item.id;
    return <button
      key={item.id}
      type="button"
      onClick={() => setSection(item.id)}
      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap ${active ? "bg-teal-800 text-white" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
    >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>;
  })}
          </nav>
        </div>
      </aside>

      {
    /* Main Content */
  }
      <div className="min-w-0 flex-1 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs text-slate-500">Sahulat Marketplace / Administration</p>
            <h1 className="font-display text-2xl font-semibold text-slate-900">
              {navItems.find((n) => n.id === section)?.label}
            </h1>
          </div>
          <button
    type="button"
    onClick={loadOverview}
    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
            Refresh Data
          </button>
        </div>

        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            {error}
          </div>}

        {loading && !metrics ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-xs text-slate-500">
            Loading marketplace metrics...
          </div> : <>
            {
    /* Overview & KPI Grid */
  }
            {section === "overview" && <Sahulat3DViewer
    defaultModel="dispatch-hub"
    title="Marketplace Dispatch & Cryptographic Vault"
    heightClass="h-[340px]"
  />}

            {(section === "overview" || section === "users") && metrics && <div className="grid grid-cols-2 border border-slate-200 bg-white lg:grid-cols-4">
                <div className="border-b border-r border-slate-200 p-5 lg:border-b-0">
                  <p className="text-xs text-slate-500">Verified Specialists</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                    {metrics.verifiedProviders}
                  </p>
                  <p className="mt-0.5 text-[11px] text-amber-700 tabular-nums">
                    {metrics.pendingProviders} pending review
                  </p>
                </div>
                <div className="border-b border-slate-200 p-5 lg:border-b-0 lg:border-r">
                  <p className="text-xs text-slate-500">Active Bookings</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                    {metrics.activeBookings}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    {metrics.totalBookings} total recorded
                  </p>
                </div>
                <div className="border-r border-slate-200 p-5">
                  <p className="text-xs text-slate-500">Completed Volume</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    ${metrics.grossVolumeUsd}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    {metrics.completedBookings} completed jobs
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-slate-500">Active Services</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                    {metrics.activeServices}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    {metrics.totalUsers} registered accounts
                  </p>
                </div>
              </div>}

            {
    /* Simulated Revenue & Bookings Breakdown Analytics */
  }
            {(section === "overview" || section === "bookings") && analytics && <div className="space-y-6">
                {
    /* Simulated Revenue Ledger */
  }
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                        <BarChart3 className="h-3.5 w-3.5" />
                        <span>Revenue Ledger (Simulated)</span>
                      </p>
                      <h2 className="mt-0.5 font-display text-base font-semibold text-slate-900">
                        Marketplace Gross Volume, Pipeline &amp; Commission Split
                      </h2>
                    </div>
                    <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600">
                      Simulated 12% Platform Fee · No Live Card Billing
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                      <p className="text-[11px] text-slate-500">Realized Revenue</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        ${analytics.revenue.realizedUsd.toFixed(0)}
                      </p>
                      <p className="text-[10px] text-emerald-700">Completed visits</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                      <p className="text-[11px] text-slate-500">Active Pipeline</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        ${analytics.revenue.pipelineUsd.toFixed(0)}
                      </p>
                      <p className="text-[10px] text-teal-800">In-progress / queued</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                      <p className="text-[11px] text-slate-500">Platform Fee (12%)</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-teal-900 tabular-nums">
                        ${analytics.revenue.platformFeeUsd.toFixed(2)}
                      </p>
                      <p className="text-[10px] text-slate-500">Simulated margin</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                      <p className="text-[11px] text-slate-500">Specialist Payout (88%)</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        ${analytics.revenue.providerPayoutUsd.toFixed(2)}
                      </p>
                      <p className="text-[10px] text-slate-500">Net provider share</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                      <p className="text-[11px] text-slate-500">Avg Ticket Value</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                        ${analytics.revenue.averageTicketUsd.toFixed(2)}
                      </p>
                      <p className="text-[10px] text-slate-500">Non-cancelled</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                      <p className="text-[11px] text-slate-500">Category Revenue Split</p>
                      <p className="mt-1 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        H:${analytics.revenue.homeRevenueUsd} · M:${analytics.revenue.healthRevenueUsd} · B:$
                        {analytics.revenue.billsRevenueUsd ?? 0} · T:${analytics.revenue.tutoringRevenueUsd ?? 0}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Cancelled: ${analytics.revenue.cancelledUsd}
                      </p>
                    </div>
                  </div>
                </section>

                {
    /* Bookings by Status, Category, and Area */
  }
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  {
    /* By Status */
  }
                  <section className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="font-display text-sm font-semibold text-slate-900">
                        Bookings by Status
                      </h3>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {bookings.length} total
                      </span>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {analytics.byStatus.map((row) => {
    const meta = BOOKING_STATUS_META[row.status];
    const pct = bookings.length > 0 ? Math.round(row.count / bookings.length * 100) : 0;
    const active = bookingStatusFilter === row.status;
    return <button
      key={row.status}
      type="button"
      onClick={() => {
        setBookingStatusFilter(active ? "all" : row.status);
        setSection("bookings");
      }}
      className={`block w-full rounded-lg border p-2 text-left text-xs transition-colors ${active ? "border-teal-700 bg-teal-50/60" : "border-transparent hover:border-slate-200 hover:bg-slate-50"}`}
    >
                            <div className="flex items-center justify-between">
                              <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                              <span className="font-mono text-slate-700 tabular-nums">
                                {row.count} ({pct}%) · ${row.revenueUsd}
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
      className={`h-full ${row.status === "cancelled" ? "bg-red-500" : row.status === "completed" ? "bg-emerald-600" : "bg-teal-700"}`}
      style={{ width: `${pct}%` }}
    />
                            </div>
                          </button>;
  })}
                    </div>
                  </section>

                  {
    /* By Category */
  }
                  <section className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="font-display text-sm font-semibold text-slate-900">
                        Bookings by Category
                      </h3>
                      <span className="text-[11px] text-slate-500">Click to filter</span>
                    </div>
                    <div className="mt-3 space-y-3">
                      {analytics.byCategory.map((row) => {
    const pct = bookings.length > 0 ? Math.round(row.count / bookings.length * 100) : 0;
    const active = bookingCategoryFilter === row.category;
    return <button
      key={row.category}
      type="button"
      onClick={() => {
        setBookingCategoryFilter(active ? "all" : row.category);
        setSection("bookings");
      }}
      className={`block w-full rounded-lg border p-3 text-left text-xs transition-colors ${active ? "border-teal-700 bg-teal-50/60" : "border-slate-200 bg-slate-50/50 hover:bg-slate-50"}`}
    >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-slate-900">
                                {getCategoryLabel(row.category, "en")}
                              </span>
                              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                                {row.count} ({pct}%)
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                              <div className="h-full bg-teal-800" style={{ width: `${pct}%` }} />
                            </div>
                            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
                              <span>{row.completedCount} completed</span>
                              <span>
                                Realized ${row.revenueUsd} · Pipeline ${row.pipelineUsd}
                              </span>
                            </div>
                          </button>;
  })}
                    </div>
                  </section>

                  {
    /* By Area */
  }
                  <section className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-slate-900">
                        <MapPin className="h-3.5 w-3.5 text-teal-800" />
                        <span>Bookings by Area</span>
                      </h3>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {analytics.byArea.length} zones
                      </span>
                    </div>
                    {analytics.byArea.length === 0 ? <p className="mt-6 text-center text-xs text-slate-500">
                        Area breakdown populates automatically as customer bookings arrive.
                      </p> : <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
                        {analytics.byArea.map((row) => {
    const pct = bookings.length > 0 ? Math.round(row.count / bookings.length * 100) : 0;
    const active = bookingAreaFilter === row.area;
    return <button
      key={row.area}
      type="button"
      onClick={() => {
        setBookingAreaFilter(active ? "all" : row.area);
        setSection("bookings");
      }}
      className={`block w-full rounded-lg border p-2.5 text-left text-xs transition-colors ${active ? "border-teal-700 bg-teal-50/60" : "border-slate-200 hover:bg-slate-50"}`}
    >
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-semibold text-slate-900">
                                  {row.area}
                                </span>
                                <span className="shrink-0 font-mono text-slate-800 tabular-nums">
                                  {row.count} visits (${row.revenueUsd + row.pipelineUsd})
                                </span>
                              </div>
                              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                                <span>
                                  {row.activeCount} active · {row.completedCount} completed
                                </span>
                                <span>{pct}% share</span>
                              </div>
                            </button>;
  })}
                      </div>}
                  </section>
                </div>
              </div>}

            {
    /* Users & Provider Verification */
  }
            {(section === "overview" || section === "users") && <section className="rounded-xl border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Registered Accounts &amp; Specialist Approvals ({filteredUsers.length}/{users.length})
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
    type="search"
    value={userSearch}
    onChange={(e) => setUserSearch(e.target.value)}
    placeholder="Search name, email, license..."
    aria-label="Search accounts"
    className="w-48 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
  />
                    </div>
                    <select
    aria-label="Filter accounts by role"
    value={userRoleFilter}
    onChange={(e) => setUserRoleFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
  >
                      <option value="all">All Roles</option>
                      <option value="customer">Customers</option>
                      <option value="provider">Providers</option>
                      <option value="admin">Admins</option>
                    </select>
                    <select
    aria-label="Filter providers by verification status"
    value={userVerifyFilter}
    onChange={(e) => setUserVerifyFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
  >
                      <option value="all">All Verification</option>
                      <option value="pending">Pending Review</option>
                      <option value="verified">Verified Providers</option>
                      <option value="rejected">Rejected Providers</option>
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-medium">Name / Email</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">Credential &amp; Docs</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredUsers.map((u) => {
    const vStatus = u.verificationStatus ?? (u.verified ? "verified" : "pending");
    const docs = u.verificationDocuments ?? [];
    return <tr key={u.id} className="hover:bg-slate-50/70">
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-1.5 font-medium text-slate-900">
                                <span>{u.name}</span>
                                {u.role === "provider" && u.verified && <BadgeCheck
      aria-label="Verified Specialist"
      className="h-3.5 w-3.5 shrink-0 text-teal-800"
    />}
                              </div>
                              <div className="text-slate-500">{u.email}</div>
                            </td>
                            <td className="px-4 py-3 capitalize text-slate-700">
                              {u.role}
                              {u.specialty ? ` \xB7 ${u.specialty}` : ""}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              <div>
                                {u.licenseId || "\u2014"} · {u.city || "Metro"}
                              </div>
                              {u.role === "provider" && <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  {docs.length === 0 ? <span className="text-[11px] text-slate-400">
                                      No files uploaded
                                    </span> : docs.map((doc) => <button
      key={doc.id}
      type="button"
      onClick={() => setPreviewTarget({ providerId: u.id, doc })}
      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-teal-900 hover:border-teal-600 hover:bg-teal-50"
    >
                                        <FileText className="h-3 w-3" />
                                        <span className="max-w-[110px] truncate">
                                          {doc.originalName}
                                        </span>
                                      </button>)}
                                </div>}
                            </td>
                            <td className="px-4 py-3">
                              {u.suspended ? <span className="font-medium text-red-700">Suspended</span> : u.role === "provider" && vStatus === "rejected" ? <div>
                                  <span className="font-medium text-red-700">Rejected</span>
                                  {u.verificationNote && <p className="mt-0.5 max-w-[180px] truncate text-[11px] text-slate-500">
                                      {u.verificationNote}
                                    </p>}
                                </div> : u.role === "provider" && vStatus === "pending" ? <span className="font-medium text-amber-700">Pending Review</span> : u.role === "provider" && vStatus === "verified" ? <span className="font-medium text-teal-800">Verified</span> : <span className="font-medium text-emerald-700">Active</span>}
                            </td>
                            <td className="px-5 py-3 text-right">
                              <div className="inline-flex flex-wrap items-center justify-end gap-2">
                                {u.role === "provider" && <>
                                    <button
      type="button"
      onClick={() => {
        setReviewProvider(u);
        setReviewNote(u.verificationNote || "");
      }}
      className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap"
    >
                                      Review ({docs.length})
                                    </button>
                                    {vStatus !== "verified" && <button
      type="button"
      disabled={busyId === u.id}
      onClick={() => handleVerifyProvider(u.id, "verified")}
      className="rounded-md bg-teal-800 px-2.5 py-1.5 font-medium text-white hover:bg-teal-900 whitespace-nowrap"
    >
                                        Verify
                                      </button>}
                                    {vStatus !== "rejected" && <button
      type="button"
      disabled={busyId === u.id}
      onClick={() => {
        setReviewProvider(u);
        setReviewNote(u.verificationNote || "");
      }}
      className="rounded-md border border-red-200 px-2.5 py-1.5 font-medium text-red-700 hover:bg-red-50 whitespace-nowrap"
    >
                                        Reject
                                      </button>}
                                  </>}
                                {u.role !== "admin" && u.id !== currentUser.id && <button
      type="button"
      disabled={busyId === u.id}
      onClick={() => handleToggleSuspend(u.id, !u.suspended)}
      className="rounded-md border border-slate-300 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
    >
                                    {u.suspended ? "Restore" : "Suspend"}
                                  </button>}
                              </div>
                            </td>
                          </tr>;
  })}
                    </tbody>
                  </table>
                </div>
              </section>}

            {
    /* Catalog Management */
  }
            {section === "catalog" && <div className="space-y-6">
                <form
    onSubmit={handleCreateService}
    className="rounded-xl border border-slate-200 bg-white p-6"
  >
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Add New Marketplace Service
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-slate-700">Title</label>
                      <input
    type="text"
    required
    minLength={4}
    value={newTitle}
    onChange={(e) => setNewTitle(e.target.value)}
    placeholder="e.g. Solar Inverter Diagnostics"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
  />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Category</label>
                      <select
    value={newCategory}
    onChange={(e) => setNewCategory(e.target.value)}
    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
  >
                        <option value="home">Home Services</option>
                        <option value="health">Health Appointments</option>
                        <option value="bills">Bills &amp; Civic Concierge</option>
                        <option value="tutoring">Home &amp; Online Tutoring</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-slate-700">Price ($)</label>
                        <input
    type="number"
    min={5}
    max={5e3}
    required
    value={newPrice}
    onChange={(e) => setNewPrice(Number(e.target.value))}
    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs tabular-nums"
  />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700">Minutes</label>
                        <input
    type="number"
    min={15}
    max={480}
    required
    value={newDuration}
    onChange={(e) => setNewDuration(Number(e.target.value))}
    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs tabular-nums"
  />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Summary</label>
                      <textarea
    rows={2}
    required
    minLength={10}
    value={newSummary}
    onChange={(e) => setNewSummary(e.target.value)}
    placeholder="Scope of work and certification standards..."
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
  />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Checklist Items (one per line)
                      </label>
                      <textarea
    rows={2}
    value={newChecklist}
    onChange={(e) => setNewChecklist(e.target.value)}
    placeholder="Safety isolation check&#10;Load testing report"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
  />
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
    type="submit"
    disabled={busyId === "create-service"}
    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900"
  >
                      <Plus className="h-4 w-4" />
                      <span>Publish Service</span>
                    </button>
                  </div>
                </form>

                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-medium">Service</th>
                        <th className="px-4 py-3 font-medium">Category</th>
                        <th className="px-4 py-3 font-medium">Duration</th>
                        <th className="px-4 py-3 font-medium">Fixed Rate</th>
                        <th className="px-4 py-3 font-medium">Visibility</th>
                        <th className="px-5 py-3 text-right font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {services.map((svc) => <tr key={svc._id}>
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              {svc.imageUrl && <img
    src={svc.imageUrl}
    alt={svc.title}
    referrerPolicy="no-referrer"
    className="h-9 w-12 shrink-0 rounded border border-slate-200 object-cover"
  />}
                              <span className="font-medium text-slate-900">{svc.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 capitalize text-slate-600">{svc.category}</td>
                          <td className="px-4 py-3 font-mono tabular-nums text-slate-600">
                            {svc.durationMinutes} min
                          </td>
                          <td className="px-4 py-3 font-mono font-semibold tabular-nums text-slate-900">
                            ${svc.basePriceUsd}
                          </td>
                          <td className="px-4 py-3">
                            <span className={svc.active ? "text-emerald-700 font-medium" : "text-slate-500"}>
                              {svc.active ? "Published" : "Archived"}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
    type="button"
    disabled={busyId === svc._id}
    onClick={() => handleToggleService(svc)}
    className="rounded-md border border-slate-300 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
  >
                              {svc.active ? "Archive" : "Activate"}
                            </button>
                          </td>
                        </tr>)}
                    </tbody>
                  </table>
                </div>
              </div>}

            {
    /* Bookings Table */
  }
            {(section === "overview" || section === "bookings") && <section className="rounded-xl border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 xl:flex-row xl:items-center">
                  <div>
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Marketplace Bookings ({filteredBookings.length}/{bookings.length})
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
    type="search"
    value={bookingSearch}
    onChange={(e) => setBookingSearch(e.target.value)}
    placeholder="Search code, customer, service, area..."
    aria-label="Search marketplace bookings"
    className="w-56 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
  />
                    </div>

                    <select
    aria-label="Filter bookings by status"
    value={bookingStatusFilter}
    onChange={(e) => setBookingStatusFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
  >
                      <option value="all">All Statuses</option>
                      <option value="requested">Requested</option>
                      <option value="accepted">Accepted</option>
                      <option value="en_route">On the way</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    <select
    aria-label="Filter bookings by category"
    value={bookingCategoryFilter}
    onChange={(e) => setBookingCategoryFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
  >
                      <option value="all">All Categories</option>
                      <option value="home">Home Services</option>
                      <option value="health">Health Appointments</option>
                      <option value="bills">Bills &amp; Civic Concierge</option>
                      <option value="tutoring">Home &amp; Online Tutoring</option>
                    </select>

                    <select
    aria-label="Filter bookings by area"
    value={bookingAreaFilter}
    onChange={(e) => setBookingAreaFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
  >
                      <option value="all">All Areas</option>
                      {bookingAreas.map((areaName) => <option key={areaName} value={areaName}>
                          {areaName}
                        </option>)}
                    </select>

                    {(bookingSearch || bookingStatusFilter !== "all" || bookingCategoryFilter !== "all" || bookingAreaFilter !== "all") && <button
    type="button"
    onClick={() => {
      setBookingSearch("");
      setBookingStatusFilter("all");
      setBookingCategoryFilter("all");
      setBookingAreaFilter("all");
    }}
    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
  >
                        Reset
                      </button>}
                  </div>
                </div>
                {bookings.length === 0 ? <div className="p-8 text-center text-xs text-slate-500">
                    No customer bookings recorded yet.
                  </div> : filteredBookings.length === 0 ? <div className="p-8 text-center text-xs text-slate-500">
                    No bookings match the active search or status/category/area filters.
                  </div> : <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                        <tr>
                          <th className="px-5 py-3 font-medium">Code</th>
                          <th className="px-4 py-3 font-medium">Service</th>
                          <th className="px-4 py-3 font-medium">Area</th>
                          <th className="px-4 py-3 font-medium">Customer</th>
                          <th className="px-4 py-3 font-medium">Specialist</th>
                          <th className="px-4 py-3 font-medium">Stage</th>
                          <th className="px-4 py-3 font-medium">Amount</th>
                          <th className="px-5 py-3 text-right font-medium">Governance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredBookings.map((b) => {
    const statusMeta = BOOKING_STATUS_META[b.status];
    return <tr key={b._id}>
                              <td className="px-5 py-3 font-mono font-semibold text-slate-900 tabular-nums">
                                {b.code}
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-medium text-slate-800">{b.serviceTitle}</div>
                                <div className="text-[11px] capitalize text-slate-500">
                                  {b.category}
                                </div>
                              </td>
                              <td className="px-4 py-3 text-slate-600">{getBookingArea(b)}</td>
                              <td className="px-4 py-3 text-slate-600">{b.customerName}</td>
                              <td className="px-4 py-3 text-slate-600">
                                {b.providerName || "Unassigned"}
                              </td>
                              <td className={`px-4 py-3 font-medium ${statusMeta.textClass}`}>
                                {statusMeta.label}
                              </td>
                              <td className="px-4 py-3 font-mono tabular-nums text-slate-900">
                                ${b.priceUsd}
                              </td>
                              <td className="px-5 py-3 text-right">
                                <div className="inline-flex items-center justify-end gap-2">
                                  <button
      type="button"
      onClick={() => onOpenReceipt(b)}
      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap"
    >
                                    <QrCode className="h-3.5 w-3.5 text-teal-800" />
                                    <span>Receipt</span>
                                  </button>
                                  <button
      type="button"
      onClick={() => setHistoryBooking(b)}
      className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap"
    >
                                    History ({b.timeline.length})
                                  </button>
                                  {!["completed", "cancelled"].includes(b.status) ? <button
      type="button"
      disabled={busyId === b._id}
      onClick={() => handleAdminCancelBooking(b._id)}
      className="rounded-md border border-slate-300 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
    >
                                      Cancel Job
                                    </button> : <span className="text-slate-400">Closed</span>}
                                </div>
                              </td>
                            </tr>;
  })}
                      </tbody>
                    </table>
                  </div>}
              </section>}

            {
    /* Reviews & Rating Aggregation Report */
  }
            {(section === "overview" || section === "reviews") && reviewReport && <div className="space-y-6">
                {
    /* Summary + Distribution */
  }
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        <span>Reviews &amp; Rating Aggregation Report</span>
                      </p>
                      <h2 className="mt-0.5 font-display text-base font-semibold text-slate-900">
                        Customer Satisfaction across Specialists, Services &amp; Areas
                      </h2>
                    </div>
                    {section === "overview" && <button
    type="button"
    onClick={() => setSection("reviews")}
    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
                        Open Full Rating Report →
                      </button>}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                        <p className="text-[11px] text-slate-500">Marketplace Rating</p>
                        <p className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums">
                          {reviewReport.summary.averageRating.toFixed(1)} ★
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {reviewReport.summary.totalReviews} verified reviews
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                        <p className="text-[11px] text-slate-500">Positive Score (4★–5★)</p>
                        <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                          {reviewReport.summary.positiveRatePct}%
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {metrics && metrics.completedBookings > 0 ? `${Math.round(
    reviewReport.summary.totalReviews / metrics.completedBookings * 100
  )}% of completed jobs` : "0% of completed jobs"}
                        </p>
                      </div>
                      <div className="col-span-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-600 tabular-nums">
                        Completed visits covered:{" "}
                        <span className="font-mono font-semibold text-slate-900">
                          {reviewReport.summary.totalReviews}/{metrics?.completedBookings ?? 0}
                        </span>{" "}
                        · Covering {reviewReport.byService.length} catalog services and{" "}
                        {reviewReport.byProvider.length} providers
                      </div>
                    </div>

                    <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/40 p-4 lg:col-span-7">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Rating Distribution (5★ to 1★)
                      </p>
                      {reviewReport.summary.distribution.map((row) => <div key={row.stars} className="flex items-center gap-3 text-xs">
                          <span className="w-10 shrink-0 font-mono font-semibold text-slate-800 tabular-nums">
                            {row.stars} ★
                          </span>
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                            <div
    className={`h-full transition-all ${row.stars >= 4 ? "bg-emerald-600" : row.stars === 3 ? "bg-amber-500" : "bg-red-500"}`}
    style={{ width: `${row.pct}%` }}
  />
                          </div>
                          <span className="w-20 shrink-0 text-right font-mono text-[11px] text-slate-700 tabular-nums">
                            {row.count} ({row.pct}%)
                          </span>
                        </div>)}
                    </div>
                  </div>
                </section>

                {
    /* Full breakdown visible in dedicated 'reviews' section */
  }
                {section === "reviews" && <>
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                      {
    /* Provider Leaderboard */
  }
                      <section className="rounded-xl border border-slate-200 bg-white lg:col-span-7">
                        <div className="border-b border-slate-200 px-5 py-4">
                          <h3 className="font-display text-sm font-semibold text-slate-900">
                            Specialist Rating Aggregation ({reviewReport.byProvider.length})
                          </h3>
                        </div>
                        {reviewReport.byProvider.length === 0 ? <div className="p-6 text-center text-xs text-slate-500">
                            No specialists registered yet.
                          </div> : <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                                <tr>
                                  <th className="px-4 py-2.5 font-medium">Specialist</th>
                                  <th className="px-3 py-2.5 font-medium">Avg Score</th>
                                  <th className="px-3 py-2.5 font-medium">Reviews</th>
                                  <th className="px-3 py-2.5 font-medium">Positive</th>
                                  <th className="px-4 py-2.5 font-medium text-right">Completed</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {reviewReport.byProvider.map((p) => <tr key={p.providerId} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-2.5">
                                      <div className="flex items-center gap-1.5 font-medium text-slate-900">
                                        <span>{p.providerName}</span>
                                        {p.verified && <BadgeCheck className="h-3.5 w-3.5 text-teal-800" />}
                                      </div>
                                      <span className="text-[11px] capitalize text-slate-500">
                                        {p.specialty}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2.5 font-mono font-semibold text-slate-900 tabular-nums">
                                      {p.reviewCount > 0 ? `${p.averageRating.toFixed(1)} \u2605` : "\u2014"}
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-slate-700 tabular-nums">
                                      {p.reviewCount}
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-emerald-700 tabular-nums">
                                      {p.reviewCount > 0 ? `${p.positiveRatePct}%` : "\u2014"}
                                    </td>
                                    <td className="px-4 py-2.5 text-right font-mono text-slate-600 tabular-nums">
                                      {p.completedJobs}
                                    </td>
                                  </tr>)}
                              </tbody>
                            </table>
                          </div>}
                      </section>

                      {
    /* Service & Area Ratings */
  }
                      <div className="space-y-6 lg:col-span-5">
                        <section className="rounded-xl border border-slate-200 bg-white p-5">
                          <h3 className="border-b border-slate-100 pb-3 font-display text-sm font-semibold text-slate-900">
                            Ratings by Service ({reviewReport.byService.length})
                          </h3>
                          {reviewReport.byService.length === 0 ? <p className="mt-4 text-xs text-slate-500">
                              No service reviews collected yet.
                            </p> : <div className="mt-3 space-y-2.5">
                              {reviewReport.byService.map((svc) => <div
    key={svc.serviceId}
    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs"
  >
                                  <div className="min-w-0">
                                    <p className="truncate font-semibold text-slate-900">
                                      {svc.serviceTitle}
                                    </p>
                                    <p className="text-[11px] capitalize text-slate-500">
                                      {svc.category}
                                      {svc.reviewCount > 0 ? ` \xB7 ${svc.positiveRatePct}% positive` : " \xB7 Awaiting reviews"}
                                    </p>
                                  </div>
                                  <span className="shrink-0 font-mono font-semibold text-slate-900 tabular-nums">
                                    {svc.reviewCount > 0 ? `${svc.averageRating.toFixed(1)} \u2605 (${svc.reviewCount})` : "\u2014"}
                                  </span>
                                </div>)}
                            </div>}
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-5">
                          <h3 className="border-b border-slate-100 pb-3 font-display text-sm font-semibold text-slate-900">
                            Ratings by Area ({reviewReport.byArea.length})
                          </h3>
                          {reviewReport.byArea.length === 0 ? <p className="mt-4 text-xs text-slate-500">
                              Area rating breakdown populates after customer reviews.
                            </p> : <div className="mt-3 space-y-2">
                              {reviewReport.byArea.map((a) => <div
    key={a.area}
    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
  >
                                  <span className="font-medium text-slate-800">{a.area}</span>
                                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                                    {a.averageRating.toFixed(1)} ★ ({a.reviewCount})
                                  </span>
                                </div>)}
                            </div>}
                        </section>
                      </div>
                    </div>

                    {
    /* Searchable & Filterable Customer Review Feed */
  }
                    <section className="rounded-xl border border-slate-200 bg-white">
                      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center">
                        <h3 className="font-display text-base font-semibold text-slate-900">
                          Verified Customer Review Reports ({filteredReviews.length}/
                          {reviewReport.reviews.length})
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="relative">
                            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
    type="search"
    value={reviewSearch}
    onChange={(e) => setReviewSearch(e.target.value)}
    placeholder="Search code, quote, specialist..."
    aria-label="Search review reports"
    className="w-52 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
  />
                          </div>
                          <select
    aria-label="Filter reviews by star rating"
    value={reviewStarFilter}
    onChange={(e) => setReviewStarFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
  >
                            <option value="all">All Stars</option>
                            <option value="5">5 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="low">3 Stars &amp; Below</option>
                          </select>
                          <select
    aria-label="Filter reviews by category"
    value={reviewCategoryFilter}
    onChange={(e) => setReviewCategoryFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
  >
                            <option value="all">All Categories</option>
                            <option value="home">Home</option>
                            <option value="health">Health</option>
                            <option value="bills">Bills</option>
                            <option value="tutoring">Tutoring</option>
                          </select>
                        </div>
                      </div>

                      {filteredReviews.length === 0 ? <div className="p-8 text-center text-xs text-slate-500">
                          No customer reviews match the active filters yet.
                        </div> : <div className="divide-y divide-slate-200">
                          {filteredReviews.map((r) => <div
    key={r.bookingId}
    className="flex flex-col justify-between gap-3 px-5 py-4 text-xs sm:flex-row sm:items-center"
  >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                                    {r.bookingCode}
                                  </span>
                                  <span className="font-medium text-slate-800">{r.serviceTitle}</span>
                                  <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                    {r.area}
                                  </span>
                                </div>
                                {r.comment ? <p className="mt-1 text-slate-700">“{r.comment}”</p> : <p className="mt-1 italic text-slate-400">
                                    Star rating submitted without written comment.
                                  </p>}
                                <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                                  Customer: {r.customerDisplayName} · Specialist:{" "}
                                  {r.providerName || "Assigned Specialist"} ·{" "}
                                  {new Date(r.createdAt).toLocaleString()}
                                </p>
                              </div>
                              <span className="shrink-0 rounded border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono font-semibold text-amber-800 tabular-nums">
                                {r.rating}.0 ★
                              </span>
                            </div>)}
                        </div>}
                    </section>
                  </>}
              </div>}

            {
    /* Security Audit Log */
  }
            {(section === "overview" || section === "audit") && <section className="rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Immutable Admin Audit Log
                  </h2>
                </div>
                {auditLogs.length === 0 ? <div className="p-8 text-center text-xs text-slate-500">
                    No administrative actions logged yet.
                  </div> : <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                        <tr>
                          <th className="px-5 py-3 font-medium">Timestamp</th>
                          <th className="px-4 py-3 font-medium">Action</th>
                          <th className="px-4 py-3 font-medium">Actor</th>
                          <th className="px-5 py-3 font-medium">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {auditLogs.map((log) => <tr key={log._id}>
                            <td className="px-5 py-3 font-mono tabular-nums text-slate-500">
                              {new Date(log.createdAt).toLocaleString()}
                            </td>
                            <td className="px-4 py-3 font-mono font-medium text-slate-900">
                              {log.action}
                            </td>
                            <td className="px-4 py-3 text-slate-600">{log.actorEmail}</td>
                            <td className="px-5 py-3 text-slate-700">{log.details}</td>
                          </tr>)}
                      </tbody>
                    </table>
                  </div>}
              </section>}
          </>}
      </div>

      {
    /* Specialist Credential Review Modal */
  }
      {reviewProvider && <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="review-provider-title"
    className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-4"
  >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-xs font-medium text-teal-800">Specialist Application Review</p>
                <h2
    id="review-provider-title"
    className="font-display text-lg font-semibold text-slate-900"
  >
                  {reviewProvider.name}
                </h2>
              </div>
              <button
    type="button"
    onClick={() => setReviewProvider(null)}
    aria-label="Close application review modal"
    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
  >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-xs">
              <div className="grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div>
                  <span className="text-slate-500">Email</span>
                  <p className="mt-0.5 font-medium text-slate-900">{reviewProvider.email}</p>
                </div>
                <div>
                  <span className="text-slate-500">Specialty &amp; Zone</span>
                  <p className="mt-0.5 font-medium capitalize text-slate-900">
                    {reviewProvider.specialty || "home"} · {reviewProvider.city || "Metro"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">License / Credential ID</span>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900">
                    {reviewProvider.licenseId || "Not provided"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Current Status</span>
                  <p className="mt-0.5 font-semibold capitalize text-slate-900">
                    {reviewProvider.verificationStatus ?? (reviewProvider.verified ? "verified" : "pending")}
                  </p>
                </div>
              </div>

              {reviewProvider.bio && <div>
                  <p className="font-medium text-slate-700">Experience Summary</p>
                  <p className="mt-1 rounded-lg border border-slate-200 bg-white p-3 text-slate-700">
                    {reviewProvider.bio}
                  </p>
                </div>}

              <div>
                <p className="font-medium text-slate-700">
                  Uploaded Verification Documents ({(reviewProvider.verificationDocuments ?? []).length})
                </p>
                {(reviewProvider.verificationDocuments ?? []).length === 0 ? <p className="mt-1 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3 text-slate-500">
                    No files uploaded with this application yet.
                  </p> : <ul className="mt-2 divide-y divide-slate-200 rounded-lg border border-slate-200">
                    {(reviewProvider.verificationDocuments ?? []).map((doc) => <li
    key={doc.id}
    className="flex items-center justify-between gap-3 px-3 py-2.5"
  >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{doc.originalName}</p>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {doc.mimeType} · {formatDocumentSize(doc.sizeBytes)}
                          </p>
                        </div>
                        <button
    type="button"
    onClick={() => setPreviewTarget({ providerId: reviewProvider.id, doc })}
    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
  >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Inspect File</span>
                        </button>
                      </li>)}
                  </ul>}
              </div>

              <div>
                <label htmlFor="admin-review-note" className="block font-medium text-slate-700">
                  Administrator Review Note (required or recommended when rejecting)
                </label>
                <textarea
    id="admin-review-note"
    rows={2}
    value={reviewNote}
    onChange={(e) => setReviewNote(e.target.value)}
    placeholder="e.g. License verified against state registry, or Please re-upload a clear ID scan..."
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
  />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
    type="button"
    disabled={busyId === reviewProvider.id}
    onClick={() => handleVerifyProvider(
      reviewProvider.id,
      "rejected",
      reviewNote.trim() || "Credentials could not be verified."
    )}
    className="rounded-lg border border-red-300 bg-white px-4 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 whitespace-nowrap"
  >
                  Reject Application
                </button>
                <button
    type="button"
    disabled={busyId === reviewProvider.id}
    onClick={() => handleVerifyProvider(reviewProvider.id, "verified", reviewNote.trim())}
    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:opacity-50 whitespace-nowrap"
  >
                  <BadgeCheck className="h-4 w-4" />
                  <span>Approve &amp; Verify Specialist</span>
                </button>
              </div>
            </div>
          </div>
        </div>}

      {historyBooking && <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="booking-history-title"
    className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-4"
  >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="font-mono text-xs font-semibold text-teal-800 tabular-nums">
                  {historyBooking.code}
                </p>
                <h2
    id="booking-history-title"
    className="font-display text-lg font-semibold text-slate-900"
  >
                  {historyBooking.serviceTitle} — Status History
                </h2>
              </div>
              <button
    type="button"
    onClick={() => setHistoryBooking(null)}
    aria-label="Close status history modal"
    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
  >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-3 grid grid-cols-2 gap-3 text-xs text-slate-600">
                <div>
                  <span className="text-slate-400">Customer:</span> {historyBooking.customerName}
                </div>
                <div>
                  <span className="text-slate-400">Specialist:</span>{" "}
                  {historyBooking.providerName || "Unassigned"}
                </div>
              </div>
              <BookingTimeline booking={historyBooking} defaultOpen />
            </div>
          </div>
        </div>}

      <DocumentPreviewModal
    providerId={previewTarget?.providerId ?? null}
    document={previewTarget?.doc ?? null}
    onClose={() => setPreviewTarget(null)}
  />
    </div>;
}
export {
  AdminWorkspace
};
