import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { X, CheckCircle2, QrCode, Lock, LogOut } from 'lucide-react';
import { QrCodeBadge } from './QrCodeBadge';
import { PasswordInput } from './PasswordInput';
import { useAuth } from '../context/AuthContext';
import { sahulatApi } from '../lib/sahulatApi';

const DEFAULT_AMOUNTS = {
  'Smart Load Distribution & Hybrid Solar Architecture': 24500,
  'Concealed Inverter HVAC & Acoustic Airflow': 18500,
  'Pressurized Copper Manifolds & Smart Water Guard': 14200,
  'Bespoke Joinery, Acoustic Panels & Envelope Sealing': 32000,
  'Biometric Access & Smart Telemetry Controls': 28500,
  'Thermal Roof Shield & Acoustic Generator Enclosure': 45000,
};

const getDefaultSchedule = () => {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setHours(10, 0, 0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const triggerBookingConfetti = () => {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const colors = ['#0E6B53', '#5FD1B0', '#F4A93C', '#1D4ED8', '#FFFFFF'];
  confetti({
    particleCount: 75,
    spread: 70,
    origin: { y: 0.6 },
    colors,
    zIndex: 100,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 38,
      angle: 60,
      spread: 55,
      origin: { x: 0.15, y: 0.65 },
      colors,
      zIndex: 100,
    });
    confetti({
      particleCount: 38,
      angle: 120,
      spread: 55,
      origin: { x: 0.85, y: 0.65 },
      colors,
      zIndex: 100,
    });
  }, 180);
};

export function BookingModal({
  open,
  initialService,
  lang = 'en',
  onBookingCreated,
  onTrackInPortal,
  onClose,
}) {
  const isUr = lang === 'ur';
  const { user, token, login, register, logout } = useAuth();

  // Quick inline Customer Auth when user is not logged in
  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authArea, setAuthArea] = useState('Gulberg III, Lahore');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Booking payload fields matching backend Booking schema
  const [category, setCategory] = useState(
    initialService || 'Smart Load Distribution & Hybrid Solar Architecture'
  );
  const [area, setArea] = useState('Gulberg III, Lahore');
  const [address, setAddress] = useState('');
  const [scheduledAt, setScheduledAt] = useState(getDefaultSchedule);
  const [amount, setAmount] = useState(24500);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [createdTrackingCode, setCreatedTrackingCode] = useState(null);
  const [slotInfo, setSlotInfo] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const srv = initialService || 'Smart Load Distribution & Hybrid Solar Architecture';
    setCategory(srv);
    setAmount(DEFAULT_AMOUNTS[srv] || 18500);
    if (user?.area) {
      setArea(user.area);
    }
    setScheduledAt(getDefaultSchedule());
    setSubmitted(false);
    setCreatedTrackingCode(null);
    setError(null);
  }, [initialService, open, user?.area]);

  useEffect(() => {
    if (!open || !scheduledAt) return;
    const datePart = String(scheduledAt).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return;
    let active = true;
    sahulatApi
      .getAvailableSlots(datePart)
      .then((res) => {
        if (active) setSlotInfo(res);
      })
      .catch(() => {
        if (active) setSlotInfo(null);
      });
    return () => {
      active = false;
    };
  }, [open, scheduledAt]);

  if (!open) return null;

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setAuthSubmitting(true);
    try {
      if (authMode === 'login') {
        await login({ email: authEmail.trim(), password: authPassword });
      } else {
        await register({
          name: authName.trim(),
          email: authEmail.trim(),
          password: authPassword,
          role: 'customer',
          phone: authPhone.trim(),
          area: authArea.trim(),
        });
      }
      setAuthPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    if (!area.trim() || !address.trim()) {
      setError(
        isUr
          ? 'براہ کرم علاقہ اور مکمل پتہ درج کریں۔'
          : 'Please enter both your service area and site street address.'
      );
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await sahulatApi.createBooking(
        {
          category: category.trim(),
          area: area.trim(),
          address: address.trim(),
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
          amount: Number(amount) || 0,
        },
        token
      );

      const booking = res.booking || res;
      const tracking =
        booking.trackingNumber || res.trackingNumber || booking._id || booking.id;

      setCreatedTrackingCode(tracking ? String(tracking) : null);
      setSubmitted(true);
      triggerBookingConfetti();
      onBookingCreated?.(tracking);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isUr
            ? 'بکنگ جمع کرواتے وقت مسئلہ پیش آیا۔'
            : 'Unable to submit booking request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isCustomer = Boolean(token && user && user.role === 'customer');
  const isWrongRole = Boolean(token && user && user.role !== 'customer');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <span className="font-mono text-xs text-[#0E6B53] dark:text-[#5FD1B0]">
              {isUr ? 'سہولت ڈسپیچ · لائیو بیک اینڈ' : 'Sahulat Dispatch · Live Backend'}
            </span>
            <h3
              id="booking-modal-title"
              className="font-display text-lg font-bold text-[#14231F] dark:text-[#EDF3F0]"
            >
              {isUr ? 'آن سائٹ انجینئرنگ معائنہ بک کریں' : 'Schedule On-Site Engineering Inspection'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isUr ? 'بکنگ ونڈو بند کریں' : 'Close booking dialog'}
            className="p-1.5 rounded-lg text-neutral-500 hover:text-[#14231F] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 sm:p-7 space-y-5">
            <div className="text-center space-y-2">
              <CheckCircle2
                className="w-10 h-10 text-[#0E6B53] dark:text-[#5FD1B0] mx-auto"
                aria-hidden="true"
              />
              <h4 className="font-display text-xl font-bold text-[#14231F] dark:text-[#EDF3F0]">
                {isUr ? 'معائنہ کی درخواست موصول ہو گئی' : 'Inspection Booking Confirmed'}
              </h4>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
                {isUr ? (
                  <>
                    {area} میں <strong className="text-[#14231F] dark:text-white">{category}</strong> کی بکنگ محفوظ ہو چکی ہے۔ لائیو ٹریکنگ کے لیے نیچے دیا گیا کیو آر پاس محفوظ رکھیں۔
                  </>
                ) : (
                  <>
                    Your live dispatch booking for{' '}
                    <strong className="text-[#14231F] dark:text-white">{category}</strong> in{' '}
                    {area} has been recorded. Save your QR tracking pass below.
                  </>
                )}
              </p>
            </div>

            {createdTrackingCode && <QrCodeBadge trackingCode={createdTrackingCode} lang={lang} size={132} />}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:border-[#0E6B53] transition-colors cursor-pointer"
              >
                {isUr ? 'بند کریں' : 'Done'}
              </button>
              {createdTrackingCode && onTrackInPortal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onTrackInPortal(createdTrackingCode);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0E6B53] text-white text-xs sm:text-sm font-semibold hover:bg-[#0A4D3C] transition-colors cursor-pointer"
                >
                  <QrCode className="w-4 h-4" aria-hidden="true" />
                  <span>{isUr ? 'پورٹل میں لائیو ٹریک کریں' : 'Track Live in Portal'}</span>
                </button>
              )}
            </div>
          </div>
        ) : isWrongRole ? (
          <div className="p-6 space-y-4">
            <div className="rounded-xl p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-sm text-amber-900 dark:text-amber-200">
              {isUr
                ? `آپ اس وقت بطور "${user.role}" لاگ ان ہیں۔ سروس بک کرنے کے لیے کسٹمر اکاؤنٹ سے سائن ان کریں۔`
                : `You are currently signed in as "${user.role}". Only Customer accounts can submit new service bookings.`}
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-400 cursor-pointer"
              >
                {isUr ? 'بند کریں' : 'Close'}
              </button>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E6B53] text-white text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUr ? 'کسٹمر اکاؤنٹ پر سوئچ کریں' : 'Switch to Customer Account'}</span>
              </button>
            </div>
          </div>
        ) : !isCustomer ? (
          <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200 dark:border-neutral-800">
              <Lock className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {isUr
                  ? 'بکنگ محفوظ کرنے، ٹریکنگ نمبر حاصل کرنے اور والٹ ادائیگی کے لیے کسٹمر لاگ ان یا رجسٹریشن درکار ہے۔'
                  : 'Sign in or create a Customer account to confirm your booking, generate a live tracking number, and access Wallet payments.'}
              </div>
            </div>

            <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setError(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-[#0E6B53] text-white'
                    : 'bg-neutral-100 dark:bg-[#0D1714] text-neutral-600 dark:text-neutral-300'
                }`}
              >
                {isUr ? 'لاگ ان کریں' : 'Customer Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setError(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-[#0E6B53] text-white'
                    : 'bg-neutral-100 dark:bg-[#0D1714] text-neutral-600 dark:text-neutral-300'
                }`}
              >
                {isUr ? 'نیا کسٹمر اکاؤنٹ بنائیں' : 'Create Customer Account'}
              </button>
            </div>

            {error && (
              <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-900">
                {error}
              </p>
            )}

            {authMode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    {isUr ? 'مکمل نام' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Ayesha Siddiqui"
                    className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    {isUr ? 'فون نمبر' : 'Phone'}
                  </label>
                  <input
                    type="text"
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value)}
                    placeholder="+92 300 5550192"
                    className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    {isUr ? 'علاقہ / شہر' : 'Area / City'}
                  </label>
                  <input
                    type="text"
                    value={authArea}
                    onChange={(e) => setAuthArea(e.target.value)}
                    placeholder="Gulberg III, Lahore"
                    className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  {isUr ? 'ای میل' : 'Email Address'}
                </label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  {isUr ? 'پاس ورڈ' : 'Password'}
                </label>
                <PasswordInput
                  isUr={isUr}
                  required
                  autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-400 cursor-pointer"
              >
                {isUr ? 'منسوخ کریں' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={authSubmitting}
                className="px-5 py-2.5 rounded-xl bg-[#0E6B53] text-white text-sm font-semibold hover:bg-[#0A4D3C] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authSubmitting
                  ? isUr
                    ? 'تصدیق ہو رہی ہے...'
                    : 'Signing in...'
                  : authMode === 'login'
                    ? isUr
                      ? 'لاگ ان کر کے بکنگ جاری رکھیں'
                      : 'Sign In & Continue'
                    : isUr
                      ? 'رجسٹر کر کے بکنگ جاری رکھیں'
                      : 'Register & Continue'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmitBooking} className="p-6 space-y-4">
            <div className="flex items-center justify-between text-xs px-3.5 py-2 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200 dark:border-neutral-800">
              <span className="text-neutral-600 dark:text-neutral-300">
                {isUr ? 'کسٹمر:' : 'Booking as:'}{' '}
                <strong className="text-[#14231F] dark:text-white">{user.name}</strong> ({user.email})
              </span>
              <button
                type="button"
                onClick={logout}
                className="text-[#0E6B53] dark:text-[#5FD1B0] font-semibold hover:underline cursor-pointer"
              >
                {isUr ? 'سائن آؤٹ' : 'Sign Out'}
              </button>
            </div>

            {error && (
              <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-900">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bk-category"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                >
                  {isUr ? 'سروس / شعبہ' : 'Service Category'}
                </label>
                <input
                  id="bk-category"
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
                />
              </div>

              <div>
                <label
                  htmlFor="bk-area"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                >
                  {isUr ? 'علاقہ / شہر' : 'Area / Sector'}
                </label>
                <input
                  id="bk-area"
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Gulberg III, Lahore"
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="bk-address"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
              >
                {isUr ? 'مکمل سائٹ پتہ' : 'Full Site Address'}
              </label>
              <input
                id="bk-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House 14-B, Street 6, Gulberg III, Lahore"
                className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bk-schedule"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                >
                  {isUr ? 'مطلوبہ تاریخ اور وقت' : 'Preferred Schedule'}
                </label>
                <input
                  id="bk-schedule"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
                />
              </div>

              <div>
                <label
                  htmlFor="bk-amount"
                  className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1"
                >
                  {isUr ? 'سروس فیس (PKR)' : 'Service Amount (PKR)'}
                </label>
                <input
                  id="bk-amount"
                  type="number"
                  min={0}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-2 text-sm text-[#14231F] dark:text-[#EDF3F0] focus:outline-none focus:border-[#0E6B53]"
                />
              </div>
            </div>

            {slotInfo?.slots?.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                  <span>
                    {isUr
                      ? `${slotInfo.date} کے دستیاب وقت (${slotInfo.weekday})`
                      : `Engineer Slots for ${slotInfo.date} (${slotInfo.weekday})`}
                  </span>
                  <span className="font-mono tabular-nums">
                    {slotInfo.verifiedProviderCount} {isUr ? 'تصدیق شدہ ماہرین' : 'verified'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {slotInfo.slots.slice(0, 8).map((slot) => {
                    const currentHour = Number(String(scheduledAt || '').slice(11, 13));
                    const selected = currentHour === slot.hour;
                    const datePrefix = String(scheduledAt || slotInfo.date).slice(0, 10);
                    return (
                      <button
                        key={slot.hour}
                        type="button"
                        disabled={!slot.available}
                        onClick={() =>
                          setScheduledAt(`${datePrefix}T${String(slot.hour).padStart(2, '0')}:00`)
                        }
                        className={`px-2.5 py-1 rounded-lg font-mono text-[11px] border transition-colors whitespace-nowrap ${
                          !slot.available
                            ? 'opacity-40 border-neutral-200 dark:border-neutral-800 text-neutral-400 cursor-not-allowed line-through'
                            : selected
                              ? 'bg-[#0E6B53] border-[#0E6B53] text-white font-semibold cursor-pointer'
                              : 'border-neutral-200 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] text-neutral-700 dark:text-neutral-200 hover:border-[#0E6B53] cursor-pointer'
                        }`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-[#14231F] dark:hover:text-white cursor-pointer"
              >
                {isUr ? 'منسوخ کریں' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-[#0E6B53] text-white text-sm font-semibold hover:bg-[#0A4D3C] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? isUr
                    ? 'محفوظ ہو رہا ہے...'
                    : 'Confirming...'
                  : isUr
                    ? 'معائنہ کی تصدیق کریں'
                    : 'Confirm Booking & Generate QR'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
