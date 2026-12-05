import { useMemo, useState } from "react";
import { BadgeCheck, CalendarCheck2, ChevronDown, HelpCircle, Lock, QrCode } from "lucide-react";
import { UI_COPY } from "../lib/i18n";
const FAQ_ITEMS = [
  {
    id: "faq-provider-vetting",
    category: "verification",
    categoryLabel: "Service Verification",
    question: "How does Sahulat verify home technicians and clinical health specialists?",
    answer: "Every specialist uploads trade licenses, clinical registrations, and government identification during onboarding. Files are stored privately on the server\u2014never exposed publicly\u2014and inspected by a marketplace administrator before a Verified badge is granted and dispatch access is unlocked."
  },
  {
    id: "faq-unverified-access",
    category: "verification",
    categoryLabel: "Service Verification",
    question: "Can a pending or rejected provider accept my booking?",
    answer: "No. Backend role and verification checks block any unverified, rejected, or suspended provider from claiming open dispatch requests or appearing in the verified specialist directory. If an application is rejected, the provider sees the admin review note and must submit updated documents for re-approval."
  },
  {
    id: "faq-verified-reviews",
    category: "verification",
    categoryLabel: "Service Verification",
    question: "How are specialist ratings and quality reports verified?",
    answer: "Ratings can only be submitted once by the customer who owns a completed appointment. Each submitted score triggers a server-side recalculation of the specialist\u2019s average rating, service rating breakdown, and neighborhood quality report."
  },
  {
    id: "faq-slot-conflicts",
    category: "booking",
    categoryLabel: "Booking & Scheduling",
    question: "How does Sahulat prevent double-bookings and scheduling conflicts?",
    answer: "Verified specialists manage weekly shift hours, day-offs, and hourly blocks from their availability calendar. When you choose a specialist, the booking window fetches live slot availability, disables unavailable or booked times, and enforces duration-aware overlap checks on the server\u2014both at booking creation and dispatch claim. Cancelling an appointment immediately frees the time slot."
  },
  {
    id: "faq-booking-lifecycle",
    category: "booking",
    categoryLabel: "Booking & Scheduling",
    question: "What happens after I submit a booking and how are live updates tracked?",
    answer: "Every appointment is assigned a sequential tracking code (such as SH-2026-0001) and moves through six canonical stages: Requested, Accepted, On the way, In Progress, Completed, or Cancelled. Each transition is recorded in an immutable, append-only timeline and pushed live to your dashboard over JWT-authenticated WebSockets."
  },
  {
    id: "faq-qr-privacy",
    category: "booking",
    categoryLabel: "Booking & Scheduling",
    question: "What information is visible when someone scans a receipt QR code?",
    answer: "Each booking receipt includes a QR code linking to the public tracking page (/track/CODE). Anyone with the code can verify current visit milestones, service title, category, scheduled window, and the specialist\u2019s first name\u2014while customer street addresses, entry/medical notes, pricing, and private chats remain strictly redacted."
  },
  {
    id: "faq-pricing-chat",
    category: "booking",
    categoryLabel: "Booking & Scheduling",
    question: "Are service prices fixed and is my chat with the specialist private?",
    answer: "Yes. Service durations and rates are computed server-side from the active marketplace catalog at the time of booking so totals cannot be altered client-side. All customer\u2013specialist messages use browser-side ECDH P-256 + AES-256-GCM end-to-end encryption with private keys stored locally in your browser."
  },
  {
    id: "faq-cloudinary-profile",
    category: "verification",
    categoryLabel: "Cloudinary & Profiles",
    question: "How does Sahulat store profile pictures and verification documents via Cloudinary?",
    answer: "Signed-in customers, service providers, and admins can open Profile & Docs in the top navigation bar to upload a profile picture and up to 6 documents (CNIC, trade licenses, utility bills, or academic credentials). When Cloudinary credentials are configured in server secrets, Sahulat signs uploads server-side and stores assets directly on Cloudinary; otherwise it uses an access-controlled private vault."
  }
];
function LandingFaqSection({
  language = "en",
  onBookAction,
  onNavigateRoute
}) {
  const copy = UI_COPY[language];
  const isUr = language === "ur";
  const [activeCategory, setActiveCategory] = useState("all");
  const [openIds, setOpenIds] = useState([FAQ_ITEMS[0].id]);
  const visibleItems = useMemo(() => {
    if (activeCategory === "all") return FAQ_ITEMS;
    return FAQ_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);
  const allVisibleOpen = visibleItems.length > 0 && visibleItems.every((item) => openIds.includes(item.id));
  const toggleItem = (id) => {
    setOpenIds(
      (prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };
  const handleToggleAll = () => {
    if (allVisibleOpen) {
      const visibleSet = new Set(visibleItems.map((i) => i.id));
      setOpenIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setOpenIds((prev) => Array.from(/* @__PURE__ */ new Set([...prev, ...visibleItems.map((i) => i.id)])));
    }
  };
  return <section id="faq" className="pt-16">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
        <div dir={isUr ? "rtl" : "ltr"}>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>05. {copy.faqEyebrow}</span>
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
            {copy.faqHeading}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {[
    { id: "all", label: "All Topics" },
    { id: "verification", label: "Service Verification" },
    { id: "booking", label: "Booking & Scheduling" }
  ].map((tab) => <button
    key={tab.id}
    type="button"
    onClick={() => setActiveCategory(tab.id)}
    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${activeCategory === tab.id ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}
  >
                {tab.label}
              </button>)}
          </div>

          <button
    type="button"
    onClick={handleToggleAll}
    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
  >
            {allVisibleOpen ? "Collapse All" : "Expand All"}
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {
    /* Left Context & Quick Links */
  }
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Built for verifiable field trust
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Every service booking combines admin-reviewed specialist credentials, slot-conflict
              enforcement, and privacy-preserving QR receipts.
            </p>

            <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-700">
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 shrink-0 text-teal-800" />
                <span>Private credential review before dispatch</span>
              </li>
              <li className="flex items-center gap-2">
                <CalendarCheck2 className="h-4 w-4 shrink-0 text-teal-800" />
                <span>Overlap-checked specialist time slots</span>
              </li>
              <li className="flex items-center gap-2">
                <QrCode className="h-4 w-4 shrink-0 text-teal-800" />
                <span>Redacted public QR status lookup</span>
              </li>
              <li className="flex items-center gap-2">
                <Lock className="h-4 w-4 shrink-0 text-teal-800" />
                <span>Browser-side E2EE visit messaging</span>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
              <button
    type="button"
    onClick={onBookAction}
    className="rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900 whitespace-nowrap"
  >
                Schedule a Visit
              </button>
              <button
    type="button"
    onClick={() => onNavigateRoute("/track")}
    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
                Track a Code
              </button>
            </div>
          </div>
        </aside>

        {
    /* Right Collapsible Accordion */
  }
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-8">
          {visibleItems.map((item) => {
    const isOpen = openIds.includes(item.id);
    const panelId = `${item.id}-panel`;
    const buttonId = `${item.id}-button`;
    return <div key={item.id}>
                <h3>
                  <button
      id={buttonId}
      type="button"
      aria-expanded={isOpen}
      aria-controls={panelId}
      onClick={() => toggleItem(item.id)}
      className="flex w-full items-start justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-700"
    >
                    <div className="space-y-1">
                      <span className="inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                        {item.categoryLabel}
                      </span>
                      <p className="font-display text-base font-semibold leading-snug text-slate-900">
                        {item.question}
                      </p>
                    </div>
                    <ChevronDown
      aria-hidden="true"
      className={`mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${isOpen ? "rotate-180 text-teal-800" : ""}`}
    />
                  </button>
                </h3>

                {isOpen && <div
      id={panelId}
      role="region"
      aria-labelledby={buttonId}
      className="border-t border-slate-100 bg-slate-50/50 px-6 py-4 text-sm leading-relaxed text-slate-600"
    >
                    {item.answer}
                  </div>}
              </div>;
  })}
        </div>
      </div>
    </section>;
}
export {
  LandingFaqSection
};
