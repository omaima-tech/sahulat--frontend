import React, { useState } from 'react';
import { AlertCircle, ArrowRight, ShieldCheck, UserCheck, Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandSignature } from './BrandSignature';
import { PasswordInput } from './PasswordInput';

export function SignInDashboard({ lang = 'en', onSuccess, onContinueAsGuest }) {
  const isUr = lang === 'ur';
  const { login, register, registerAdmin } = useAuth();

  const [role, setRole] = useState('customer');
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Gulberg III, Lahore');
  const [inviteCode, setInviteCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const roles = [
    {
      id: 'customer',
      label: isUr ? 'کسٹمر' : 'Customer',
      desc: isUr ? 'بکنگ، والٹ اور کیو آر ٹریکنگ' : 'Bookings, Wallet & QR Tracking',
      icon: UserCheck,
    },
    {
      id: 'provider',
      label: isUr ? 'پرووائیڈر' : 'Provider',
      desc: isUr ? 'دستاویزات اور لائیو جابز' : 'Verification & Field Jobs',
      icon: Wrench,
    },
    {
      id: 'admin',
      label: isUr ? 'ایڈمن' : 'Admin',
      desc: isUr ? 'تصدیق اور پلیٹ فارم کنٹرول' : 'Approvals & Governance',
      icon: ShieldCheck,
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      let signedInUser = null;
      if (mode === 'login') {
        signedInUser = await login({ email: email.trim(), password });
      } else if (role === 'admin') {
        signedInUser = await registerAdmin({
          name: name.trim(),
          email: email.trim(),
          password,
          inviteCode: inviteCode.trim(),
        });
      } else {
        signedInUser = await register({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          phone: phone.trim(),
          area: area.trim(),
        });
      }
      setPassword('');
      onSuccess?.(signedInUser?.role || role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label={isUr ? 'سہولت سائن ان ڈیش بورڈ' : 'Sahulat Sign In Dashboard'}
      className="py-10 sm:py-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Editorial Access Summary */}
          <div className="lg:col-span-5 bg-[#182923] dark:bg-[#0B1512] text-white p-7 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <BrandSignature size="lg" inverted />

              <div className="space-y-2.5 pt-2">
                <p className="font-mono text-xs uppercase tracking-wider text-[#5FD1B0]">
                  {isUr ? 'مصدقہ جے ڈبلیو ٹی رسائی' : 'Authenticated Workspace Access'}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white">
                  {isUr
                    ? 'اپنے سہولت ڈیش بورڈ میں سائن ان کریں'
                    : 'Sign In to Your Sahulat Dashboard'}
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  {isUr
                    ? 'کسٹمر، سروس پرووائیڈر یا ایڈمن پورٹل کھولنے، لائیو کیو آر ٹریکنگ دیکھنے اور والٹ ادائیگیوں کے لیے لاگ ان یا نیا اکاؤنٹ بنائیں۔'
                    : 'Access role-specific Customer, Provider, and Admin operations, live QR dispatch tracking, and verified wallet payments.'}
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/10">
                {roles.map((r) => {
                  const Icon = r.icon;
                  const active = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setRole(r.id);
                        setError(null);
                      }}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-start transition-colors cursor-pointer border ${
                        active
                          ? 'bg-[#0E6B53]/35 border-[#5FD1B0]/60 text-white'
                          : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-[#5FD1B0]">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold">{r.label}</div>
                        <div className="text-xs text-neutral-300 truncate">{r.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <p className="text-xs text-neutral-400">
                {isUr
                  ? 'صرف سروسز، تھری ڈی ماڈلز اور نقشہ دیکھنا چاہتے ہیں؟'
                  : 'Want to preview services, 3D assemblies, and our office map first?'}
              </p>
              <button
                type="button"
                onClick={onContinueAsGuest}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 hover:border-[#5FD1B0] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>{isUr ? 'سائن ان کے بغیر ویب سائٹ دیکھیں' : 'Continue to Website'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Sign-In / Registration Form */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#14231F] dark:text-white">
                    {mode === 'login'
                      ? isUr
                        ? 'اکاؤنٹ سائن ان'
                        : 'Account Sign In'
                      : role === 'admin'
                        ? isUr
                          ? 'ایڈمن رجسٹریشن'
                          : 'Admin Invite Registration'
                        : isUr
                          ? 'نیا اکاؤنٹ بنائیں'
                          : 'Create Account'}
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    {isUr ? 'منتخب کردار:' : 'Selected portal:'}{' '}
                    <span className="font-semibold text-[#0E6B53] dark:text-[#5FD1B0] capitalize">
                      {roles.find((r) => r.id === role)?.label}
                    </span>
                  </p>
                </div>

                {/* Sign In / Register Switch */}
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-[#0D1714] border border-neutral-200 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      mode === 'login'
                        ? 'bg-white dark:bg-[#1E312B] text-[#14231F] dark:text-white shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {isUr ? 'لاگ ان' : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      mode === 'register'
                        ? 'bg-white dark:bg-[#1E312B] text-[#14231F] dark:text-white shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {isUr ? 'رجسٹر' : 'Register'}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-center gap-2 text-xs text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <>
                    <div>
                      <label
                        htmlFor="signin-name"
                        className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                      >
                        {isUr ? 'مکمل نام' : 'Full Name'}
                      </label>
                      <input
                        id="signin-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ayesha Siddiqui"
                        className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                      />
                    </div>

                    {role !== 'admin' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label
                            htmlFor="signin-phone"
                            className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                          >
                            {isUr ? 'فون نمبر' : 'Phone'}
                          </label>
                          <input
                            id="signin-phone"
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+92 300 5550192"
                            className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="signin-area"
                            className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                          >
                            {isUr ? 'علاقہ / شہر' : 'Area / City'}
                          </label>
                          <input
                            id="signin-area"
                            type="text"
                            value={area}
                            onChange={(e) => setArea(e.target.value)}
                            placeholder="Gulberg III, Lahore"
                            className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label
                          htmlFor="signin-invite"
                          className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                        >
                          {isUr ? 'ایڈمن انوائٹ کوڈ' : 'Admin Invite Code'}
                        </label>
                        <PasswordInput
                          id="signin-invite"
                          required
                          isUr={isUr}
                          value={inviteCode}
                          onChange={(e) => setInviteCode(e.target.value)}
                          placeholder={isUr ? 'انوائٹ کوڈ درج کریں' : 'Enter server ADMIN_INVITE_CODE'}
                          className="font-mono rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                        />
                      </div>
                    )}
                  </>
                )}

                <div>
                  <label
                    htmlFor="signin-email"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    {isUr ? 'ای میل ایڈریس' : 'Email Address'}
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signin-password"
                    className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                  >
                    {isUr ? 'پاس ورڈ' : 'Password'}
                  </label>
                  <PasswordInput
                    id="signin-password"
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    isUr={isUr}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {submitting
                    ? isUr
                      ? 'تصدیق ہو رہی ہے...'
                      : 'Signing in...'
                    : mode === 'login'
                      ? isUr
                        ? 'لاگ ان کر کے ڈیش بورڈ کھولیں'
                        : 'Sign In & Open Dashboard'
                      : isUr
                        ? 'اکاؤنٹ بنا کر آگے بڑھیں'
                        : 'Create Account & Continue'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
