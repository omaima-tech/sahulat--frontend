import { useEffect, useState } from "react";
import { FileText, Sparkles, Upload, X } from "lucide-react";
import { api } from "../lib/api";
import { ensureDeviceKeyPair } from "../lib/crypto";
import { formatDocumentSize } from "./DocumentPreviewModal";
function AuthModal({
  open,
  language = "en",
  initialTab,
  initialRegisterRole = "customer",
  onClose,
  onAuthenticated,
  onRequestAiHelp
}) {
  const isUr = language === "ur";
  const [tab, setTab] = useState(initialTab);
  const [bootstrapStatus, setBootstrapStatus] = useState(null);
  const [role, setRole] = useState(initialRegisterRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Metro District");
  const [specialty, setSpecialty] = useState("home");
  const [licenseId, setLicenseId] = useState("");
  const [bio, setBio] = useState("");
  const [documents, setDocuments] = useState([]);
  const [adminPasscode, setAdminPasscode] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    setTab(initialTab);
    setRole(initialRegisterRole);
    setError(null);
    setDocuments([]);
  }, [initialTab, initialRegisterRole, open]);
  useEffect(() => {
    if (!open) return;
    api.getBootstrapStatus().then(setBootstrapStatus).catch(() => setBootstrapStatus(null));
  }, [open]);
  if (!open) return null;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const deviceKey = await ensureDeviceKeyPair(normalizedEmail);
      if (tab === "login") {
        const res = await api.login({
          email: normalizedEmail,
          password,
          publicKeyJwk: deviceKey.publicKeyJwk
        });
        onAuthenticated(res.token, res.user);
        onClose();
      } else if (tab === "register") {
        const res = await api.register({
          role,
          name: name.trim(),
          email: normalizedEmail,
          password,
          city: city.trim(),
          specialty: role === "provider" ? specialty : void 0,
          licenseId: role === "provider" ? licenseId.trim() : void 0,
          bio: role === "provider" ? bio.trim() : void 0,
          publicKeyJwk: deviceKey.publicKeyJwk,
          documents: role === "provider" ? documents : void 0
        });
        onAuthenticated(res.token, res.user);
        onClose();
      } else {
        const res = await api.bootstrapAdmin({
          name: name.trim(),
          email: normalizedEmail,
          password,
          adminPasscode: adminPasscode.trim() || void 0,
          publicKeyJwk: deviceKey.publicKeyJwk
        });
        onAuthenticated(res.token, res.user);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };
  return <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="auth-modal-title"
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
  >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="auth-modal-title" className="font-display text-lg font-semibold text-slate-900">
            {tab === "login" ? isUr ? "\u0633\u06C1\u0648\u0644\u062A \u0645\u06CC\u06BA \u0633\u0627\u0626\u0646 \u0627\u0646 \u06A9\u0631\u06CC\u06BA" : "Sign in to Sahulat" : tab === "register" ? isUr ? "\u0633\u06C1\u0648\u0644\u062A \u0627\u06A9\u0627\u0624\u0646\u0679 \u0628\u0646\u0627\u0626\u06CC\u06BA" : "Create Sahulat Account" : "Claim Marketplace Admin"}
          </h2>
          <div className="flex items-center gap-2">
            {onRequestAiHelp && <button
    type="button"
    onClick={() => {
      onClose();
      onRequestAiHelp(
        tab === "login" ? "Help me sign in to my Sahulat account" : tab === "admin" ? "How does First-Run Admin Setup work?" : "Help me register as a Customer or Service Provider"
      );
    }}
    className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-900 hover:bg-teal-100 whitespace-nowrap"
  >
                <Sparkles className="h-3 w-3 text-teal-800" />
                <span>AI Login Help</span>
              </button>}
            <button
    type="button"
    onClick={onClose}
    aria-label="Close authentication modal"
    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
  >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="border-b border-slate-200 px-6 pt-3">
          <div className="flex items-center gap-2">
            <button
    type="button"
    onClick={() => {
      setTab("login");
      setError(null);
    }}
    className={`border-b-2 pb-2.5 text-sm font-medium transition-colors whitespace-nowrap ${tab === "login" ? "border-teal-800 text-teal-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
  >
              Sign In
            </button>
            <button
    type="button"
    onClick={() => {
      setTab("register");
      setError(null);
    }}
    className={`border-b-2 pb-2.5 pl-4 text-sm font-medium transition-colors whitespace-nowrap ${tab === "register" ? "border-teal-800 text-teal-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
  >
              Register
            </button>
            {bootstrapStatus && !bootstrapStatus.adminClaimed && <button
    type="button"
    onClick={() => {
      setTab("admin");
      setError(null);
    }}
    className={`border-b-2 pb-2.5 pl-4 text-sm font-medium transition-colors whitespace-nowrap ${tab === "admin" ? "border-teal-800 text-teal-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
  >
                First-Run Admin Setup
              </button>}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {tab === "admin" && bootstrapStatus?.adminClaimed && <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              An administrator is already configured. Sign in via the Sign In tab using your
              administrator email and password.
            </div>}

          {tab === "register" && <div>
              <span className="block text-xs font-medium text-slate-700">Account Type</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
                <button
    type="button"
    onClick={() => setRole("customer")}
    className={`rounded-md py-2 text-xs font-semibold transition-colors ${role === "customer" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"}`}
  >
                  Customer (Book Care)
                </button>
                <button
    type="button"
    onClick={() => setRole("provider")}
    className={`rounded-md py-2 text-xs font-semibold transition-colors ${role === "provider" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"}`}
  >
                  Service Provider
                </button>
              </div>
            </div>}

          {(tab === "register" || tab === "admin") && <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-slate-700">
                Full Name
              </label>
              <input
    id="auth-name"
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="e.g. Ayesha Tariq"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
            </div>}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700">
              Email Address
            </label>
            <input
    id="auth-email"
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="name@example.com"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700">
              Password {tab !== "login" ? "(minimum 8 characters)" : ""}
            </label>
            <input
    id="auth-password"
    type="password"
    required
    minLength={tab === "login" ? 1 : 8}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="••••••••"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
          </div>

          {tab === "register" && role === "provider" && <div className="space-y-3 border-t border-slate-100 pt-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="auth-specialty" className="block text-xs font-medium text-slate-700">
                    Specialty
                  </label>
                  <select
    id="auth-specialty"
    value={specialty}
    onChange={(e) => setSpecialty(e.target.value)}
    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  >
                    <option value="home">{isUr ? "\u06AF\u06BE\u0631\u06CC\u0644\u0648 \u062E\u062F\u0645\u0627\u062A" : "Home Services"}</option>
                    <option value="health">{isUr ? "\u0635\u062D\u062A \u06A9\u06CC \u0627\u067E\u0627\u0626\u0646\u0679\u0645\u0646\u0679\u0633" : "Health Appointments"}</option>
                    <option value="bills">{isUr ? "\u0628\u0644 \u0627\u0648\u0631 \u0633\u0631\u06A9\u0627\u0631\u06CC \u0641\u06CC\u0633" : "Bills & Civic Concierge"}</option>
                    <option value="tutoring">{isUr ? "\u06C1\u0648\u0645 \u0679\u06CC\u0648\u0634\u0646" : "Home & Online Tutoring"}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="auth-city" className="block text-xs font-medium text-slate-700">
                    Service Zone / City
                  </label>
                  <input
    id="auth-city"
    type="text"
    value={city}
    onChange={(e) => setCity(e.target.value)}
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
                </div>
              </div>
              <div>
                <label htmlFor="auth-license" className="block text-xs font-medium text-slate-700">
                  License / Trade Credential ID
                </label>
                <input
    id="auth-license"
    type="text"
    value={licenseId}
    onChange={(e) => setLicenseId(e.target.value)}
    placeholder="e.g. RN-44810 or HVAC-992"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
              </div>
              <div>
                <label htmlFor="auth-bio" className="block text-xs font-medium text-slate-700">
                  Experience Summary
                </label>
                <input
    id="auth-bio"
    type="text"
    value={bio}
    onChange={(e) => setBio(e.target.value)}
    placeholder="6 years residential diagnostics & certified safety inspection"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
              </div>
              <div>
                <label htmlFor="auth-docs" className="block text-xs font-medium text-slate-700">
                  Credential &amp; ID Documents (Cloudinary / Vault · PDF, JPG, PNG, WEBP · max 3 files)
                </label>
                <label
    htmlFor="auth-docs"
    className="mt-1 flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 hover:border-teal-700 hover:bg-teal-50/40"
  >
                  <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                    <Upload className="h-4 w-4 text-teal-800" />
                    <span>Attach License / Government ID</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {documents.length}/3 selected
                  </span>
                </label>
                <input
    id="auth-docs"
    type="file"
    multiple
    accept=".pdf,image/jpeg,image/png,image/webp"
    onChange={(e) => {
      const picked = Array.from(e.target.files || []);
      e.target.value = "";
      if (picked.length === 0) return;
      const combined = [...documents, ...picked];
      if (combined.length > 3) {
        setError("Maximum 3 verification documents can be attached on registration.");
        return;
      }
      const oversized = combined.find((f) => f.size > 5 * 1024 * 1024);
      if (oversized) {
        setError(`File "${oversized.name}" exceeds the 5 MB limit.`);
        return;
      }
      setError(null);
      setDocuments(combined);
    }}
    className="sr-only"
  />
                {documents.length > 0 && <ul className="mt-2 space-y-1.5">
                    {documents.map((file, idx) => <li
    key={`${file.name}-${idx}`}
    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
  >
                        <span className="flex min-w-0 items-center gap-2">
                          <FileText className="h-3.5 w-3.5 shrink-0 text-teal-800" />
                          <span className="truncate font-medium">{file.name}</span>
                        </span>
                        <span className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {formatDocumentSize(file.size)}
                          </span>
                          <button
    type="button"
    onClick={() => setDocuments((prev) => prev.filter((_, i) => i !== idx))}
    aria-label={`Remove ${file.name}`}
    className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
  >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      </li>)}
                  </ul>}
              </div>
            </div>}

          {tab === "admin" && bootstrapStatus?.envPasscodeRequired && <div>
              <label htmlFor="auth-passcode" className="block text-xs font-medium text-slate-700">
                Server Admin Passcode
              </label>
              <input
    id="auth-passcode"
    type="password"
    required
    value={adminPasscode}
    onChange={(e) => setAdminPasscode(e.target.value)}
    placeholder="Enter configured ADMIN_PASSCODE"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
            </div>}

          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </div>}

          <div className="flex items-center justify-between pt-2">
            <p className="text-[11px] text-slate-500">
              Generates local ECDH P-256 keys automatically for E2EE chat.
            </p>
            <button
    type="submit"
    disabled={submitting || tab === "admin" && Boolean(bootstrapStatus?.adminClaimed)}
    className="rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-900 disabled:opacity-50 whitespace-nowrap shrink-0"
  >
              {submitting ? "Authenticating..." : tab === "login" ? "Sign In" : tab === "register" ? "Create Account" : "Claim Admin"}
            </button>
          </div>
        </form>
      </div>
    </div>;
}
export {
  AuthModal
};
