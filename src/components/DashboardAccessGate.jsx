import { useEffect, useState } from "react";
import { ArrowRight, FileText, Lock, ShieldCheck, Upload, X } from "lucide-react";
import { api } from "../lib/api";
import { ensureDeviceKeyPair } from "../lib/crypto";
import { formatDocumentSize } from "./DocumentPreviewModal";
import { Sahulat3DViewer } from "./three/Sahulat3DViewer";
const ROLE_META = {
  customer: {
    title: "Customer Dashboard",
    subtitle: "Schedule fixed-rate residential & clinical visits, inspect home systems in 3D, track live specialist arrival, and message over end-to-end encryption.",
    model: "smart-home",
    modelTitle: "Residential Twin Preview",
    highlights: [
      "Server-verified fixed pricing and instant dispatch requests",
      "Live WebSocket arrival tracking (Requested to Completed)",
      "ECDH P-256 + AES-256-GCM encrypted chat with assigned specialists"
    ]
  },
  provider: {
    title: "Provider Job Desk",
    subtitle: "Claim open marketplace requests atomically, progress active residential and clinical appointments in real time, and coordinate securely.",
    model: "clinical-kit",
    modelTitle: "Clinical & Field Station",
    highlights: [
      "Atomic job claiming prevents double-dispatch conflicts",
      "Real-time status workflow (Accepted, En Route, In Progress, Completed)",
      "Zero-plaintext encrypted customer coordination drawer"
    ]
  },
  admin: {
    title: "Marketplace Admin Console",
    subtitle: "Approve or revoke specialist credentials, publish and price Home & Health services, oversee live bookings, and audit administrative mutations.",
    model: "dispatch-hub",
    modelTitle: "Dispatch & E2EE Vault Topology",
    highlights: [
      "Strict backend role verification on every governance action",
      "Real-time specialist verification & account status controls",
      "Immutable chronological security audit log"
    ]
  }
};
function DashboardAccessGate({
  targetRole,
  currentUser,
  onAuthenticated,
  onNavigateRoute,
  onLogout
}) {
  const meta = ROLE_META[targetRole];
  const [mode, setMode] = useState("login");
  const [bootstrapStatus, setBootstrapStatus] = useState(null);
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
    setError(null);
    setDocuments([]);
    if (targetRole === "admin") {
      api.getBootstrapStatus().then((status) => {
        setBootstrapStatus(status);
        setMode(status.adminClaimed ? "login" : "claim");
      }).catch(() => setMode("login"));
    } else {
      setMode("login");
    }
  }, [targetRole]);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const keyPair = await ensureDeviceKeyPair(normalizedEmail);
      if (mode === "login") {
        const res = await api.login({
          email: normalizedEmail,
          password,
          publicKeyJwk: keyPair.publicKeyJwk
        });
        onAuthenticated(res.token, res.user);
      } else if (mode === "register" && targetRole !== "admin") {
        const res = await api.register({
          role: targetRole,
          name: name.trim(),
          email: normalizedEmail,
          password,
          city: city.trim(),
          specialty: targetRole === "provider" ? specialty : void 0,
          licenseId: targetRole === "provider" ? licenseId.trim() : void 0,
          bio: targetRole === "provider" ? bio.trim() : void 0,
          publicKeyJwk: keyPair.publicKeyJwk,
          documents: targetRole === "provider" ? documents : void 0
        });
        onAuthenticated(res.token, res.user);
      } else if (mode === "claim" && targetRole === "admin") {
        const res = await api.bootstrapAdmin({
          name: name.trim(),
          email: normalizedEmail,
          password,
          adminPasscode: adminPasscode.trim() || void 0,
          publicKeyJwk: keyPair.publicKeyJwk
        });
        onAuthenticated(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to authenticate.");
    } finally {
      setSubmitting(false);
    }
  };
  return <div className="mx-auto max-w-[1360px] px-6 py-10">
      <div className="mb-8 border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-teal-800">
          Sahulat / Dedicated Page · {meta.title}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
          {meta.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">{meta.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {
    /* Left: Role Access or Boundary Control */
  }
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          {currentUser && currentUser.role !== targetRole ? <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-700">
                <ShieldCheck className="h-4 w-4" />
                <span>Role Boundary Enforced</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Signed in as {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                You are currently signed in as <span className="font-medium">{currentUser.email}</span>.
                Backend ownership rules restrict the {meta.title} strictly to{" "}
                <span className="font-medium">{targetRole}</span> accounts.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
    type="button"
    onClick={() => onNavigateRoute(`/dashboard/${currentUser.role}`)}
    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-900"
  >
                  <span>Go to Your Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
    type="button"
    onClick={onLogout}
    className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
  >
                  Sign Out &amp; Switch Account
                </button>
              </div>
            </div> : <div>
              <div className="mb-5 flex items-center gap-4 border-b border-slate-200">
                <button
    type="button"
    onClick={() => {
      setMode("login");
      setError(null);
    }}
    className={`border-b-2 pb-2.5 text-sm font-medium ${mode === "login" ? "border-teal-800 text-teal-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
  >
                  Sign In
                </button>
                {targetRole !== "admin" ? <button
    type="button"
    onClick={() => {
      setMode("register");
      setError(null);
    }}
    className={`border-b-2 pb-2.5 text-sm font-medium ${mode === "register" ? "border-teal-800 text-teal-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
  >
                    Register {targetRole === "customer" ? "Customer" : "Provider"}
                  </button> : bootstrapStatus && !bootstrapStatus.adminClaimed && <button
    type="button"
    onClick={() => {
      setMode("claim");
      setError(null);
    }}
    className={`border-b-2 pb-2.5 text-sm font-medium ${mode === "claim" ? "border-teal-800 text-teal-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
  >
                      First-Run Admin Claim
                    </button>}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {(mode === "register" || mode === "claim") && <div>
                    <label className="block text-xs font-medium text-slate-700">Full Name</label>
                    <input
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="Full name"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
                  </div>}

                <div>
                  <label className="block text-xs font-medium text-slate-700">Email Address</label>
                  <input
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="name@example.com"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">Password</label>
                  <input
    type="password"
    required
    minLength={mode === "login" ? 1 : 8}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder="••••••••"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
  />
                </div>

                {mode === "register" && targetRole === "provider" && <div className="space-y-3 border-t border-slate-100 pt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700">Specialty</label>
                        <select
    value={specialty}
    onChange={(e) => setSpecialty(e.target.value)}
    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
  >
                          <option value="home">Home Services</option>
                          <option value="health">Health Appointments</option>
                          <option value="bills">Bills &amp; Civic Concierge</option>
                          <option value="tutoring">Home &amp; Online Tutoring</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700">City / Zone</label>
                        <input
    type="text"
    value={city}
    onChange={(e) => setCity(e.target.value)}
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
  />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        License / Credential ID
                      </label>
                      <input
    type="text"
    value={licenseId}
    onChange={(e) => setLicenseId(e.target.value)}
    placeholder="e.g. RN-44810 or HVAC-992"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
  />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Experience Summary
                      </label>
                      <input
    type="text"
    value={bio}
    onChange={(e) => setBio(e.target.value)}
    placeholder="Certified field specialist"
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
  />
                    </div>
                    <div>
                      <label htmlFor="gate-docs" className="block text-xs font-medium text-slate-700">
                        Credential Documents (PDF, JPG, PNG, WEBP · max 3)
                      </label>
                      <label
    htmlFor="gate-docs"
    className="mt-1 flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 hover:border-teal-700 hover:bg-teal-50/40"
  >
                        <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                          <Upload className="h-4 w-4 text-teal-800" />
                          <span>Attach License / Certification</span>
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {documents.length}/3
                        </span>
                      </label>
                      <input
    id="gate-docs"
    type="file"
    multiple
    accept=".pdf,image/jpeg,image/png,image/webp"
    onChange={(e) => {
      const picked = Array.from(e.target.files || []);
      e.target.value = "";
      if (picked.length === 0) return;
      const combined = [...documents, ...picked];
      if (combined.length > 3) {
        setError("Maximum 3 documents can be attached during registration.");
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

                {mode === "claim" && bootstrapStatus?.envPasscodeRequired && <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Server Admin Passcode
                    </label>
                    <input
    type="password"
    required
    value={adminPasscode}
    onChange={(e) => setAdminPasscode(e.target.value)}
    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
  />
                  </div>}

                {error && <div
    role="alert"
    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
  >
                    {error}
                  </div>}

                <button
    type="submit"
    disabled={submitting}
    className="w-full rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50"
  >
                  {submitting ? "Authenticating..." : mode === "login" ? `Sign In to ${meta.title}` : mode === "claim" ? "Claim Administrator Access" : `Create ${targetRole === "customer" ? "Customer" : "Provider"} Account`}
                </button>
              </form>

              <ul className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                {meta.highlights.map((item, idx) => <li key={idx} className="flex items-start gap-2">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                    <span>{item}</span>
                  </li>)}
              </ul>
            </div>}
        </div>

        {
    /* Right: Dedicated Role 3D Interactive Model */
  }
        <div className="lg:col-span-7">
          <Sahulat3DViewer
    defaultModel={meta.model}
    title={meta.modelTitle}
    heightClass="h-[480px]"
  />
        </div>
      </div>
    </div>;
}
export {
  DashboardAccessGate
};
