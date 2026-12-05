import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ExternalLink,
  GraduationCap,
  Lock,
  QrCode,
  Receipt,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  User,
  Wrench
} from "lucide-react";
import QRCode from "qrcode";
import {
  getCategoryLabel,
  getLocalizedService,
  getShortCategoryLabel,
  UI_COPY
} from "../lib/i18n";
import { LandingFaqSection } from "./LandingFaqSection";
import { Sahulat3DViewer } from "./three/Sahulat3DViewer";
const CATEGORY_FALLBACKS = {
  home: {
    label: "Home Engineering",
    bg: "bg-gradient-to-br from-slate-100 via-slate-50 to-teal-50"
  },
  health: {
    label: "Clinical Home Care",
    bg: "bg-gradient-to-br from-teal-50 via-slate-50 to-slate-100"
  },
  bills: {
    label: "Bills & Civic Desk",
    bg: "bg-gradient-to-br from-amber-50 via-slate-50 to-slate-100"
  },
  tutoring: {
    label: "Home Tutoring",
    bg: "bg-gradient-to-br from-indigo-50 via-slate-50 to-teal-50"
  }
};
function ServiceMedia({ service, language }) {
  const [imgError, setImgError] = useState(false);
  const fallback = CATEGORY_FALLBACKS[service.category];
  const localized = getLocalizedService(service, language);
  if (!service.imageUrl || imgError) {
    return <div
      className={`flex h-48 w-full flex-col justify-between border-b border-slate-200 p-5 ${fallback.bg}`}
    >
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>{getShortCategoryLabel(service.category, language)}</span>
          <span className="tabular-nums font-mono">{service.durationMinutes} min</span>
        </div>
        <div className="flex items-center gap-3 text-teal-900">
          {service.category === "health" ? <Stethoscope className="h-6 w-6 stroke-[1.75]" /> : service.category === "bills" ? <Receipt className="h-6 w-6 stroke-[1.75]" /> : service.category === "tutoring" ? <GraduationCap className="h-6 w-6 stroke-[1.75]" /> : <Wrench className="h-6 w-6 stroke-[1.75]" />}
          <span className="font-display text-base font-semibold text-slate-900">
            {localized.title}
          </span>
        </div>
      </div>;
  }
  return <div className="h-48 w-full overflow-hidden border-b border-slate-200 bg-slate-100">
      <img
    src={service.imageUrl}
    alt={localized.title}
    referrerPolicy="no-referrer"
    onError={() => setImgError(true)}
    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
  />
    </div>;
}
function MarketplaceLanding({
  services,
  providers,
  reviewReport,
  user,
  language = "en",
  bookings = [],
  selectedCategory,
  onSelectCategory,
  onBookService,
  onOpenProfile,
  onOpenAuth,
  onNavigateRoute
}) {
  const copy = UI_COPY[language];
  const isUr = language === "ur";
  const [localFilter, setLocalFilter] = useState("all");
  const categoryFilter = selectedCategory ?? localFilter;
  const setCategoryFilter = (cat) => {
    setLocalFilter(cat);
    onSelectCategory?.(cat);
  };
  const [query, setQuery] = useState("");
  const [priceCap, setPriceCap] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [heroError, setHeroError] = useState(false);
  const [providerQuery, setProviderQuery] = useState("");
  const [providerSpecialtyFilter, setProviderSpecialtyFilter] = useState("all");
  const [providerAreaFilter, setProviderAreaFilter] = useState("all");
  const [reviewCategoryFilter, setReviewCategoryFilter] = useState("all");
  const defaultTrackCode = bookings[0]?.code || "SH-2026-0001";
  const [qrInputCode, setQrInputCode] = useState(defaultTrackCode);
  const [qrPreviewUrl, setQrPreviewUrl] = useState(null);
  useEffect(() => {
    if (bookings.length > 0) {
      setQrInputCode(bookings[0].code);
    }
  }, [bookings]);
  const activeQrCode = (qrInputCode.trim() || "SH-2026-0001").toUpperCase();
  const activeQrTarget = `${window.location.origin}/track/${encodeURIComponent(activeQrCode)}`;
  useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(activeQrTarget, {
      width: 220,
      margin: 1,
      color: { dark: "#0F172A", light: "#FFFFFF" }
    }).then((url) => {
      if (mounted) setQrPreviewUrl(url);
    }).catch(() => {
      if (mounted) setQrPreviewUrl(null);
    });
    return () => {
      mounted = false;
    };
  }, [activeQrTarget]);
  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = services.filter((s) => {
      if (categoryFilter !== "all" && s.category !== categoryFilter) return false;
      if (priceCap === "under60" && s.basePriceUsd >= 60) return false;
      if (priceCap === "60plus" && s.basePriceUsd < 60) return false;
      if (!q) return true;
      return s.title.toLowerCase().includes(q) || (s.titleUr || "").toLowerCase().includes(q) || s.summary.toLowerCase().includes(q) || (s.summaryUr || "").toLowerCase().includes(q) || s.checklist.some((c) => c.toLowerCase().includes(q)) || (s.checklistUr || []).some((c) => c.toLowerCase().includes(q));
    });
    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.basePriceUsd - b.basePriceUsd);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.basePriceUsd - a.basePriceUsd);
    }
    if (sortBy === "duration_asc") {
      return [...list].sort((a, b) => a.durationMinutes - b.durationMinutes);
    }
    return list;
  }, [services, categoryFilter, priceCap, sortBy, query]);
  const providerAreas = useMemo(() => {
    const areas = /* @__PURE__ */ new Set();
    for (const p of providers) {
      if (p.city?.trim()) areas.add(p.city.trim());
    }
    return Array.from(areas).sort();
  }, [providers]);
  const filteredProviders = useMemo(() => {
    const q = providerQuery.trim().toLowerCase();
    return providers.filter((p) => {
      if (providerSpecialtyFilter !== "all" && p.specialty !== providerSpecialtyFilter) return false;
      if (providerAreaFilter !== "all" && (p.city?.trim() || "") !== providerAreaFilter) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || (p.city || "").toLowerCase().includes(q) || (p.bio || "").toLowerCase().includes(q);
    });
  }, [providers, providerSpecialtyFilter, providerAreaFilter, providerQuery]);
  const serviceRatingsMap = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const item of reviewReport?.byService ?? []) {
      map.set(item.serviceId, {
        averageRating: item.averageRating,
        reviewCount: item.reviewCount
      });
    }
    return map;
  }, [reviewReport]);
  const publicReviews = useMemo(() => {
    if (!reviewReport) return [];
    return reviewReport.reviews.filter((r) => reviewCategoryFilter === "all" || r.category === reviewCategoryFilter).slice(0, 6);
  }, [reviewReport, reviewCategoryFilter]);
  const handleHeroBook = () => {
    if (services.length > 0) {
      onBookService(services[0]);
    } else {
      onOpenAuth("register");
    }
  };
  return <main className="mx-auto max-w-[1360px] px-6 pb-20">
      {
    /* Hero Split */
  }
      <section className="grid grid-cols-1 items-stretch gap-10 py-12 lg:grid-cols-12 lg:py-16">
        <div
    dir={isUr ? "rtl" : "ltr"}
    className="flex flex-col justify-between gap-8 lg:col-span-6 lg:pr-6"
  >
          <div className="space-y-6">
            <p className="text-sm font-medium text-teal-800">{copy.heroBadge}</p>
            <h1
    className="font-display font-semibold tracking-tight text-slate-900 [text-wrap:balance]"
    style={{ fontSize: "clamp(2.15rem, 3.8vw, 3.35rem)", lineHeight: 1.12 }}
  >
              {copy.heroTitle}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600">{copy.heroDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
    type="button"
    onClick={handleHeroBook}
    className="inline-flex items-center gap-2 rounded-lg bg-teal-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
  >
              <span>{copy.heroBookNow}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            {user ? <>
                <button
    type="button"
    onClick={() => onNavigateRoute(`/dashboard/${user.role}`)}
    className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
  >
                  {copy.heroWorkspace}
                </button>
                {onOpenProfile && <button
    type="button"
    onClick={onOpenProfile}
    className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900 transition-colors hover:bg-teal-100 whitespace-nowrap shrink-0"
  >
                    {copy.heroProfileBtn}
                  </button>}
              </> : <button
    type="button"
    onClick={() => onNavigateRoute("/dashboard/provider")}
    className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
  >
                {isUr ? "\u0688\u06CC\u0634 \u0628\u0648\u0631\u0688\u0632 \u062F\u06CC\u06A9\u06BE\u06CC\u06BA" : "Open Dashboards"}
              </button>}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[340px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            {!heroError ? <img
    src="/src/assets/images/hero_sahulat_care_1796538662349.jpg"
    alt="Verified Sahulat home healthcare specialist reviewing visit checklist inside residence"
    referrerPolicy="no-referrer"
    onError={() => setHeroError(true)}
    className="h-full w-full object-cover lg:h-full"
  /> : <div className="flex h-full min-h-[340px] items-center justify-center bg-slate-100 p-8 text-slate-600">
                Verified Home &amp; Clinical Care Dispatch
              </div>}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6 text-white">
              <p className="text-xs font-medium text-teal-200">
                Credentialed Specialists · Live Dispatch · E2EE Coordination
              </p>
              <p className="mt-1 text-sm text-slate-100">
                Every visit tracks real-time arrival state and secures residential entry notes
                between assigned participants only.
              </p>
            </div>
          </div>
        </div>
      </section>

      {
    /* 4-Column Full-Width Operational Summary Strip */
  }
      <section className="grid grid-cols-2 border-y border-slate-200 bg-white lg:grid-cols-4">
        <div className="border-b border-r border-slate-200 p-5 lg:border-b-0">
          <p className="text-xs font-medium text-slate-500">Active Service Catalog</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-slate-900 tabular-nums">
            {services.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Fixed-rate home &amp; clinical visits</p>
        </div>
        <div className="border-b border-slate-200 p-5 lg:border-b-0 lg:border-r">
          <p className="text-xs font-medium text-slate-500">Verified Specialists</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-slate-900 tabular-nums">
            {providers.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Admin-vetted active providers</p>
        </div>
        <div className="border-r border-slate-200 p-5">
          <p className="text-xs font-medium text-slate-500">Message Confidentiality</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900">ECDH P-256</p>
          <p className="mt-0.5 text-xs text-slate-500">Browser-side AES-256-GCM encryption</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Authorization Model</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-slate-900">Role + Owner</p>
          <p className="mt-0.5 text-xs text-slate-500">Enforced on every backend mutation</p>
        </div>
      </section>

      {
    /* Prominent QR Receipt & Public Tracking Showcase */
  }
      <section
    id="qr-tracking"
    className="mt-12 overflow-hidden rounded-2xl border border-slate-200 bg-white"
  >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200 p-7 lg:col-span-7 lg:border-b-0 lg:border-r lg:p-10">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teal-800">
                <QrCode className="h-4 w-4" />
                <span>Public QR Receipt &amp; Live Tracking</span>
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Scan any receipt QR to verify live visit status without exposing private data.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
                Every booking receives a sequential tracking ID (e.g.{" "}
                <span className="font-mono font-semibold text-slate-900">SH-2026-0001</span>) and
                a printable QR receipt. Family members, building reception, or clinics can scan the
                code to check milestone progress while street addresses, notes, pricing, and
                encrypted chat remain strictly private.
              </p>
            </div>

            <form
    onSubmit={(e) => {
      e.preventDefault();
      onNavigateRoute(`/track/${encodeURIComponent(activeQrCode)}`);
    }}
    className="flex flex-col gap-3 sm:flex-row sm:items-center"
  >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
    type="text"
    value={qrInputCode}
    onChange={(e) => setQrInputCode(e.target.value)}
    placeholder="Enter booking code (e.g. SH-2026-0001)"
    aria-label="Enter tracking number for QR preview and lookup"
    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 font-mono text-sm text-slate-900 uppercase placeholder:normal-case placeholder:font-sans focus:border-teal-700 focus:outline-none"
  />
              </div>
              <button
    type="submit"
    className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-900 whitespace-nowrap shrink-0"
  >
                <span>Open Public Tracker</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </form>

            {bookings.length > 0 && <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500">Your recent codes:</span>
                {bookings.slice(0, 3).map((b) => <button
    key={b._id}
    type="button"
    onClick={() => setQrInputCode(b.code)}
    className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums transition-colors ${activeQrCode === b.code ? "border-teal-700 bg-teal-50 text-teal-900" : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"}`}
  >
                    {b.code}
                  </button>)}
              </div>}

            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 text-xs sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="font-semibold text-slate-900">Shown on Public QR Scan</p>
                <p className="mt-1 text-slate-600">
                  Tracking ID, service category &amp; title, scheduled window, verified specialist
                  first name, and append-only status timestamps.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="font-semibold text-slate-900">Redacted for Privacy</p>
                <p className="mt-1 text-slate-600">
                  Customer full name, street address, medical/entry notes, prices, actor IDs, and
                  E2EE messages are never sent to `/api/track`.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-slate-50 p-7 lg:col-span-5 lg:p-10">
            <div className="w-full max-w-xs rounded-xl border border-slate-200 bg-white p-5 text-center shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-left">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Receipt QR Preview
                  </p>
                  <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {activeQrCode}
                  </p>
                </div>
                <span className="rounded border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-900">
                  Live Link
                </span>
              </div>

              <div className="my-4 flex items-center justify-center rounded-lg border border-slate-100 bg-white p-3">
                {qrPreviewUrl ? <img
    src={qrPreviewUrl}
    alt={`QR code linking to public tracker for ${activeQrCode}`}
    className="h-44 w-44 object-contain"
  /> : <div className="flex h-44 w-44 items-center justify-center text-xs text-slate-400">
                    Generating QR...
                  </div>}
              </div>

              <p className="break-all font-mono text-[10px] text-slate-500">
                /track/{encodeURIComponent(activeQrCode)}
              </p>

              <button
    type="button"
    onClick={() => onNavigateRoute(`/track/${encodeURIComponent(activeQrCode)}`)}
    className="mt-4 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
  >
                Preview Limited Status View →
              </button>
            </div>
          </div>
        </div>
      </section>

      {
    /* 01. Service Catalog */
  }
      <section id="services" className="pt-16">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
          <div dir={isUr ? "rtl" : "ltr"}>
            <p className="text-xs font-medium text-teal-800">01. {copy.servicesEyebrow}</p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
              {isUr ? "\u06AF\u06BE\u0631\u06CC\u0644\u0648 \u062E\u062F\u0645\u0627\u062A\u060C \u0635\u062D\u062A\u060C \u0628\u0644 \u0627\u0648\u0631 \u0679\u06CC\u0648\u0634\u0646" : "Home, Health, Bills & Tutoring"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {["all", "home", "health", "bills", "tutoring"].map((cat) => <button
    key={cat}
    type="button"
    onClick={() => setCategoryFilter(cat)}
    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${categoryFilter === cat ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}
  >
                  {cat === "all" ? getCategoryLabel("all", language) : getShortCategoryLabel(cat, language)}
                </button>)}
            </div>

            <select
    aria-label="Filter services by price tier"
    value={priceCap}
    onChange={(e) => setPriceCap(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none"
  >
              <option value="all">All Price Tiers</option>
              <option value="under60">Under $60</option>
              <option value="60plus">$60 and above</option>
            </select>

            <select
    aria-label="Sort services"
    value={sortBy}
    onChange={(e) => setSortBy(
      e.target.value
    )}
    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none"
  >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="duration_asc">Shortest Visit</option>
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
    type="search"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search services..."
    aria-label="Search services"
    className="w-52 rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
  />
            </div>
          </div>
        </div>

        {filteredServices.length === 0 ? <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-800">
              No services match your current filter.
            </p>
            <button
    type="button"
    onClick={() => {
      setCategoryFilter("all");
      setPriceCap("all");
      setSortBy("featured");
      setQuery("");
    }}
    className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
  >
              Reset Filters
            </button>
          </div> : <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {filteredServices.map((service) => {
    const svcRating = serviceRatingsMap.get(service._id);
    const localized = getLocalizedService(service, language);
    return <article
      key={service._id}
      dir={isUr ? "rtl" : "ltr"}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
    >
                  <div>
                    <ServiceMedia service={service} language={language} />
                    <div className="p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <div className="flex items-center gap-2">
                          <span>{getShortCategoryLabel(service.category, language)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{service.durationMinutes} min</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            ${service.basePriceUsd}
                          </span>
                        </div>
                        {svcRating && svcRating.reviewCount > 0 && <span className="font-mono text-[11px] font-semibold text-amber-700 tabular-nums">
                            {svcRating.averageRating.toFixed(1)} ★ ({svcRating.reviewCount})
                          </span>}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-slate-900">
                        {localized.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {localized.summary}
                      </p>
                      <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                        {localized.checklist.slice(0, 3).map((item, idx) => <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                            <span>{item}</span>
                          </li>)}
                      </ul>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 px-5 py-4">
                    <button
      type="button"
      onClick={() => onBookService(service)}
      className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
    >
                      {isUr ? "\u0628\u06A9\u0646\u06AF \u0634\u06CC\u0688\u0648\u0644 \u06A9\u0631\u06CC\u06BA" : "Schedule Visit"}
                    </button>
                  </div>
                </article>;
  })}
          </div>}
      </section>

      {
    /* 02. Verified Specialists */
  }
      <section id="specialists" className="pt-16">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
          <div dir={isUr ? "rtl" : "ltr"}>
            <p className="text-xs font-medium text-teal-800">
              02. {isUr ? "\u062A\u0635\u062F\u06CC\u0642 \u0634\u062F\u06C1 \u0645\u0627\u06C1\u0631\u06CC\u0646" : "Active Workforce"}
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
              {isUr ? "\u0627\u06CC\u0688\u0645\u0646 \u06A9\u06D2 \u062A\u0635\u062F\u06CC\u0642 \u0634\u062F\u06C1 \u0645\u0627\u06C1\u0631\u06CC\u0646" : "Admin-Verified Specialists"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {providers.length > 0 && <>
                <select
    aria-label="Filter specialists by category"
    value={providerSpecialtyFilter}
    onChange={(e) => setProviderSpecialtyFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none"
  >
                  <option value="all">{isUr ? "\u062A\u0645\u0627\u0645 \u0634\u0639\u0628\u06D2" : "All Specialties"}</option>
                  <option value="home">{getCategoryLabel("home", language)}</option>
                  <option value="health">{getCategoryLabel("health", language)}</option>
                  <option value="bills">{getCategoryLabel("bills", language)}</option>
                  <option value="tutoring">{getCategoryLabel("tutoring", language)}</option>
                </select>

                {providerAreas.length > 0 && <select
    aria-label="Filter specialists by area"
    value={providerAreaFilter}
    onChange={(e) => setProviderAreaFilter(e.target.value)}
    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-700 focus:outline-none"
  >
                    <option value="all">All Areas</option>
                    {providerAreas.map((areaName) => <option key={areaName} value={areaName}>
                        {areaName}
                      </option>)}
                  </select>}

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
    type="search"
    value={providerQuery}
    onChange={(e) => setProviderQuery(e.target.value)}
    placeholder="Search specialists..."
    aria-label="Search specialists"
    className="w-48 rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
  />
                </div>
              </>}

            {!user && <button
    type="button"
    onClick={() => onOpenAuth("register")}
    className="text-sm font-medium text-teal-800 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
  >
                Apply as a Specialist →
              </button>}
          </div>
        </div>

        {providers.length === 0 ? <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Open Live Dispatch Active
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-slate-600">
                  Customers can submit bookings directly to the marketplace dispatch pool, or
                  register a specialist account and approve it from the Admin Console for direct
                  specialist selection.
                </p>
              </div>
              {!user && <button
    type="button"
    onClick={() => onOpenAuth("register")}
    className="rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-900 whitespace-nowrap shrink-0"
  >
                  Register Specialist
                </button>}
            </div>
          </div> : filteredProviders.length === 0 ? <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-800">
              No verified specialists match your current search filters.
            </p>
            <button
    type="button"
    onClick={() => {
      setProviderQuery("");
      setProviderSpecialtyFilter("all");
      setProviderAreaFilter("all");
    }}
    className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
  >
              Reset Specialist Filters
            </button>
          </div> : <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProviders.map((provider) => {
    const matchingService = services.find((s) => s.category === provider.specialty) ?? services[0];
    return <div
      key={provider.id}
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
    >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        {getShortCategoryLabel(provider.specialty || "home", language)}
                        {" \xB7 "}
                        {provider.city || "Metro District"}
                      </span>
                      <span className="font-mono tabular-nums text-slate-800">
                        {provider.rating.toFixed(1)} ★ ({provider.reviewCount})
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-teal-50 text-teal-800">
                          {provider.avatarUrl ? <img
      src={provider.avatarUrl}
      alt={provider.name}
      className="h-full w-full object-cover"
    /> : <User className="h-4 w-4" />}
                        </span>
                        <h3 className="truncate font-display text-lg font-semibold text-slate-900">
                          {provider.name}
                        </h3>
                      </div>
                      {provider.verified && <span className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-900 whitespace-nowrap shrink-0">
                          <BadgeCheck className="h-3.5 w-3.5 text-teal-800" />
                          <span>{isUr ? "\u062A\u0635\u062F\u06CC\u0642 \u0634\u062F\u06C1" : "Verified"}</span>
                        </span>}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {provider.bio || "Verified field specialist available for scheduled appointments."}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {provider.completedJobs} completed visits
                    </span>
                    {matchingService && <button
      type="button"
      onClick={() => onBookService(matchingService, provider.id)}
      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
    >
                        Request Specialist
                      </button>}
                  </div>
                </div>;
  })}
          </div>}
      </section>

      {
    /* Verified Customer Reviews & Rating Aggregation Report */
  }
      {reviewReport && <section id="reviews-report" className="pt-16">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                <span>Verified Rating Aggregation</span>
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
                Customer Reviews &amp; Quality Report
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {["all", "home", "health", "bills", "tutoring"].map((cat) => <button
    key={cat}
    type="button"
    onClick={() => setReviewCategoryFilter(cat)}
    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${reviewCategoryFilter === cat ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}
  >
                  {cat === "all" ? isUr ? "\u062A\u0645\u0627\u0645 \u0631\u06CC\u0648\u06CC\u0648\u0632" : "All Reviews" : getShortCategoryLabel(cat, language)}
                </button>)}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Overall Marketplace Rating</p>
                  <p className="mt-1 font-display text-4xl font-semibold text-slate-900 tabular-nums">
                    {reviewReport.summary.averageRating.toFixed(1)}
                    <span className="ml-1.5 text-2xl text-amber-500">★</span>
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-mono font-semibold text-emerald-700 tabular-nums">
                    {reviewReport.summary.positiveRatePct}% positive
                  </p>
                  <p className="mt-0.5 text-slate-500 tabular-nums">
                    {reviewReport.summary.totalReviews} verified visit reviews
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {reviewReport.summary.distribution.map((row) => <div key={row.stars} className="flex items-center gap-3 text-xs">
                    <span className="w-9 shrink-0 font-mono font-semibold text-slate-800 tabular-nums">
                      {row.stars} ★
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
    className={`h-full ${row.stars >= 4 ? "bg-teal-700" : row.stars === 3 ? "bg-amber-500" : "bg-red-500"}`}
    style={{ width: `${row.pct}%` }}
  />
                    </div>
                    <span className="w-16 shrink-0 text-right font-mono text-[11px] text-slate-600 tabular-nums">
                      {row.count} ({row.pct}%)
                    </span>
                  </div>)}
              </div>
            </div>

            <div className="lg:col-span-7">
              {publicReviews.length === 0 ? <div className="flex h-full items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                  Verified customer reviews submitted after completed appointments appear here
                  automatically with live star aggregation.
                </div> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {publicReviews.map((r) => <div
    key={r.bookingId}
    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-xs"
  >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-amber-600 tabular-nums">
                            {"\u2605".repeat(r.rating)} ({r.rating}.0)
                          </span>
                          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            {r.area}
                          </span>
                        </div>
                        <p className="mt-2 font-semibold text-slate-900">{r.serviceTitle}</p>
                        {r.comment && <p className="mt-1 line-clamp-3 leading-relaxed text-slate-600">
                            “{r.comment}”
                          </p>}
                      </div>
                      <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] text-slate-500 tabular-nums">
                        {r.customerDisplayName} · Specialist:{" "}
                        {r.providerName || "Verified Specialist"}
                      </p>
                    </div>)}
                </div>}
            </div>
          </div>
        </section>}

      {
    /* 03. Interactive 3D Equipment & Architecture */
  }
      <section id="models-3d" className="pt-16">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-medium text-teal-800">03. Interactive 3D Models</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
            Inspect Home Systems, Clinical Kits &amp; Dispatch Core
          </h2>
        </div>
        <div className="mt-8">
          <Sahulat3DViewer
    defaultModel="smart-home"
    title="Sahulat 3D Spatial Explorer"
    heightClass="h-[480px]"
  />
        </div>
      </section>

      {
    /* 04. Dedicated Role Dashboards & Security */
  }
      <section id="architecture" className="pt-16">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-medium text-teal-800">04. Role-Isolated Dashboards</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
            Three Dedicated Pages for Every Participant
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <ShieldCheck className="h-5 w-5 text-teal-800" />
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Customer Dashboard
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Book fixed-price home and health visits, inspect the Smart Home 3D Twin, track
                specialist arrival live, and message over E2EE chat.
              </p>
            </div>
            <button
    type="button"
    onClick={() => onNavigateRoute("/dashboard/customer")}
    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline underline-offset-4"
  >
              <span>Open Customer Page</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <Stethoscope className="h-5 w-5 text-teal-800" />
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Provider Dashboard
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Claim open dispatch requests atomically, inspect the Clinical Care 3D Kit, update
                visit status live, and coordinate via encrypted chat.
              </p>
            </div>
            <button
    type="button"
    onClick={() => onNavigateRoute("/dashboard/provider")}
    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline underline-offset-4"
  >
              <span>Open Provider Page</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <Lock className="h-5 w-5 text-teal-800" />
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
                Admin Dashboard
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Approve specialists, publish catalog services, monitor marketplace bookings, and
                inspect the 3D Dispatch Vault and security audit log.
              </p>
            </div>
            <button
    type="button"
    onClick={() => onNavigateRoute("/dashboard/admin")}
    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline underline-offset-4"
  >
              <span>Open Admin Page</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {
    /* 05. Verification & Booking FAQ */
  }
      <LandingFaqSection
    language={language}
    onBookAction={handleHeroBook}
    onNavigateRoute={onNavigateRoute}
  />
    </main>;
}
export {
  MarketplaceLanding
};
