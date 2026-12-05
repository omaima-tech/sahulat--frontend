import { useState } from "react";
import { Lock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
function Footer({ user, language = "en", onNavigateRoute, onOpenAuth }) {
  const [activeNotice, setActiveNotice] = useState(null);
  const isUr = language === "ur";
  return <footer className="mt-20 border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto max-w-[1360px] px-6 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {
    /* Brand & Architecture Summary */
  }
          <div className="space-y-4 lg:col-span-4 lg:pr-6">
            <button
    type="button"
    onClick={() => onNavigateRoute("/")}
    className="font-display text-2xl font-bold tracking-tight text-slate-900"
  >
              Sahulat
            </button>
            <p className="text-sm leading-relaxed text-slate-600">
              {isUr ? "\u06AF\u06BE\u0631\u06CC\u0644\u0648 \u062E\u062F\u0645\u0627\u062A\u060C \u0635\u062D\u062A \u06A9\u06CC \u0627\u067E\u0627\u0626\u0646\u0679\u0645\u0646\u0679\u0633\u060C \u0628\u0644 \u0627\u062F\u0627\u0626\u06CC\u06AF\u06CC \u0627\u0648\u0631 \u06C1\u0648\u0645 \u0679\u06CC\u0648\u0634\u0646 \u06A9\u0627 \u062A\u0635\u062F\u06CC\u0642 \u0634\u062F\u06C1 \u067E\u0644\u06CC\u0679 \u0641\u0627\u0631\u0645 \u2014 \u06A9\u0644\u0627\u0624\u0688\u06CC\u0646\u0631\u06CC \u062F\u0633\u062A\u0627\u0648\u06CC\u0632\u0627\u062A \u0627\u0648\u0631 \u0628\u0631\u0627\u06C1\u0650 \u0631\u0627\u0633\u062A \u0679\u0631\u06CC\u06A9\u0646\u06AF \u06A9\u06D2 \u0633\u0627\u062A\u06BE\u06D4" : "Full-stack Home Services, Health Appointments, Bills Concierge, and Home Tutoring marketplace. Built with Cloudinary document storage, atomic WebSocket dispatch, and encrypted E2EE messaging."}
            </p>
            <div className="space-y-1.5 pt-1 text-xs text-slate-500">
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-teal-800" />
                <span>Backend Role &amp; Resource Ownership Enforced</span>
              </p>
              <p className="flex items-center gap-2">
                <Lock className="h-4 w-4 shrink-0 text-teal-800" />
                <span>ECDH P-256 + AES-256-GCM Browser Encryption</span>
              </p>
            </div>
          </div>

          {
    /* Services Quick Links */
  }
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              {isUr ? "\u062E\u062F\u0645\u0627\u062A \u06A9\u06D2 \u0634\u0639\u0628\u06D2" : "Marketplace Categories"}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/", "services", "home")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  {isUr ? "\u06AF\u06BE\u0631\u06CC\u0644\u0648 \u062E\u062F\u0645\u0627\u062A (\u0627\u06D2 \u0633\u06CC\u060C \u0628\u062C\u0644\u06CC\u060C \u067E\u0644\u0645\u0628\u0646\u06AF)" : "Home Services (HVAC, Electrical, Plumbing)"}
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/", "services", "health")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  {isUr ? "\u0635\u062D\u062A \u06A9\u06CC \u0627\u067E\u0627\u0626\u0646\u0679\u0645\u0646\u0679\u0633 (\u0646\u0631\u0633\u0646\u06AF\u060C \u0641\u0632\u06CC\u0648\u062A\u06BE\u0631\u0627\u067E\u06CC)" : "Health Appointments (Nursing, Physio, Lab)"}
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/", "services", "bills")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  {isUr ? "\u0628\u0644 \u0627\u062F\u0627\u0626\u06CC\u06AF\u06CC \u0627\u0648\u0631 \u0633\u0631\u06A9\u0627\u0631\u06CC \u0641\u06CC\u0633 \u0633\u0631\u0648\u0633" : "Bills & Civic Concierge Desk"}
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/", "services", "tutoring")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  {isUr ? "\u06C1\u0648\u0645 \u0679\u06CC\u0648\u0634\u0646 \u0627\u0648\u0631 \u0627\u0645\u062A\u062D\u0627\u0646\u06CC \u062A\u06CC\u0627\u0631\u06CC" : "Home & Online Tutoring (STEM & Languages)"}
                </button>
              </li>
            </ul>
          </div>

          {
    /* Dedicated Dashboards & Explorer */
  }
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Platform Pages
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  Marketplace Catalog
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/dashboard/customer")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  Customer Dashboard
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/dashboard/provider")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  Provider Job Desk
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/dashboard/admin")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  Admin Console
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/track")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  Public QR Tracker
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/", "models-3d")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  3D Spatial Explorer
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => onNavigateRoute("/", "faq")}
    className="text-left transition-colors hover:text-teal-800 hover:underline underline-offset-4"
  >
                  Verification &amp; Booking FAQ
                </button>
              </li>
            </ul>
          </div>

          {
    /* Dispatch Desk & Contact Details */
  }
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Dispatch &amp; Support Desk
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <span>Metro Operations Hub · All Active Residential Zones</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                <a
    href="mailto:support@sahulat.services"
    className="hover:text-teal-800 hover:underline underline-offset-4"
  >
                  support@sahulat.services
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="font-mono tabular-nums text-slate-700">+1 (800) 555-0194</span>
              </li>
              <li className="pt-1 text-xs text-slate-500">
                Service Hours: Daily 07:00 – 22:00 · Real-Time Dispatch
              </li>
            </ul>

            <div className="mt-5">
              {user ? <button
    type="button"
    onClick={() => onNavigateRoute(`/dashboard/${user.role}`)}
    className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
  >
                  Go to {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard
                </button> : <button
    type="button"
    onClick={() => onOpenAuth("register")}
    className="rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-900"
  >
                  Create Customer or Provider Account
                </button>}
            </div>
          </div>
        </div>

        {
    /* Inline Policy / Guarantee Drawer */
  }
        {activeNotice && <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
            <div className="flex items-center justify-between gap-4">
              <span className="font-semibold text-slate-900">
                {activeNotice === "privacy" ? "Privacy & End-to-End Encryption Notice" : activeNotice === "sla" ? "Specialist Verification & Service Standards" : "Platform Governance & Terms"}
              </span>
              <button
    type="button"
    onClick={() => setActiveNotice(null)}
    className="font-medium text-teal-800 hover:underline"
  >
                Close
              </button>
            </div>
            <p className="mt-1.5">
              {activeNotice === "privacy" ? "All customer-provider messages are encrypted in the browser using Web Crypto ECDH P-256 key exchange and AES-256-GCM authenticated encryption. Private keys stay in your browser IndexedDB keystore and are never uploaded to the server." : activeNotice === "sla" ? "Every service provider undergoes administrator credential verification before claiming open jobs. Booking prices are fixed and computed server-side from the active catalog." : "Every booking mutation, status update, and admin action enforces server-side HMAC authentication, role checks, and ownership rules, with administrative changes logged chronologically."}
            </p>
          </div>}

        {
    /* Quiet Bottom Bar */
  }
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {(/* @__PURE__ */ new Date()).getFullYear()} Sahulat Home &amp; Health Services. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
    type="button"
    onClick={() => setActiveNotice(activeNotice === "privacy" ? null : "privacy")}
    className="hover:text-slate-900 hover:underline underline-offset-4"
  >
              Privacy &amp; E2EE Notice
            </button>
            <button
    type="button"
    onClick={() => setActiveNotice(activeNotice === "sla" ? null : "sla")}
    className="hover:text-slate-900 hover:underline underline-offset-4"
  >
              Verification Standards
            </button>
            <button
    type="button"
    onClick={() => setActiveNotice(activeNotice === "terms" ? null : "terms")}
    className="hover:text-slate-900 hover:underline underline-offset-4"
  >
              Governance Terms
            </button>
          </div>
        </div>
      </div>
    </footer>;
}
export {
  Footer
};
