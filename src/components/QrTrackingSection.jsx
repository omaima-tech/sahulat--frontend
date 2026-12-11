import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { QrCodeBadge } from './QrCodeBadge';
import { useAuth } from '../context/AuthContext';
import { sahulatApi } from '../lib/sahulatApi';

const BACKEND_STAGES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];

const STAGE_LABELS = {
  en: ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'],
  ur: ['درخواست', 'منظور', 'راستے میں', 'کام جاری', 'مکمل'],
};

function normalizeBookings(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.bookings)) return res.bookings;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

function formatPkr(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`;
}

export function QrTrackingSection({
  lang,
  labels,
  initialTrackCode,
  refreshSignal,
  onOpenPortals,
}) {
  const isUr = lang === 'ur';
  const { token, user } = useAuth();

  const [inputCode, setInputCode] = useState(initialTrackCode || '');
  const [recentBookings, setRecentBookings] = useState([]);
  const [trackedBooking, setTrackedBooking] = useState(null);
  const [isPublicView, setIsPublicView] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const isAuthenticated = Boolean(token && user);

  const lookupBooking = useCallback(
    async (rawCode, currentBookings) => {
      const clean = String(rawCode || '').trim();
      if (!clean) return;

      setLoading(true);
      setError(null);
      try {
        if (token && user) {
          const list = currentBookings || normalizeBookings(await sahulatApi.listBookings(token));
          if (!currentBookings) {
            setRecentBookings(list);
          }

          const upper = clean.toUpperCase();
          const match = list.find(
            (b) =>
              String(b.trackingNumber || '').toUpperCase() === upper ||
              String(b._id || b.id || '').toUpperCase() === upper
          );

          if (match) {
            const res = await sahulatApi.getBooking(match._id || match.id, token);
            setTrackedBooking(res.booking || res);
            setIsPublicView(false);
            return;
          }

          if (/^[a-fA-F0-9]{24}$/.test(clean)) {
            const res = await sahulatApi.getBooking(clean, token);
            setTrackedBooking(res.booking || res);
            setIsPublicView(false);
            return;
          }
        }

        // Public limited-info QR lookup (no login required, excludes PII & billing)
        const pubRes = await sahulatApi.publicTrackBooking(clean);
        setTrackedBooking(pubRes.booking || pubRes);
        setIsPublicView(true);
      } catch (err) {
        setTrackedBooking(null);
        setIsPublicView(false);
        setError(
          err instanceof Error
            ? err.message
            : isUr
              ? 'ٹریکنگ کوڈ کی تصدیق نہیں ہو سکی۔'
              : 'Tracking code could not be verified.'
        );
      } finally {
        setLoading(false);
      }
    },
    [token, user, isUr]
  );

  // Load recent bookings or auto-load public QR link when ?track= is present
  useEffect(() => {
    let cancelled = false;

    if (!isAuthenticated) {
      setRecentBookings([]);
      if (initialTrackCode) {
        setInputCode(initialTrackCode);
        void lookupBooking(initialTrackCode);
      } else {
        setTrackedBooking(null);
        setIsPublicView(false);
        setError(null);
      }
      return () => {
        cancelled = true;
      };
    }

    const loadInitial = async () => {
      try {
        const res = await sahulatApi.listBookings(token);
        if (cancelled) return;
        const list = normalizeBookings(res);
        setRecentBookings(list);

        if (initialTrackCode) {
          setInputCode(initialTrackCode);
          await lookupBooking(initialTrackCode, list);
        } else if (list.length > 0 && !trackedBooking) {
          const first = list[0];
          const firstCode = first.trackingNumber || first._id || first.id;
          setInputCode(firstCode || '');
          const detailRes = await sahulatApi.getBooking(first._id || first.id, token);
          if (!cancelled) {
            setTrackedBooking(detailRes.booking || detailRes);
            setIsPublicView(false);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load bookings.');
        }
      }
    };

    void loadInitial();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token, initialTrackCode, refreshSignal]);

  // Poll active tracked booking every 15s for live updates
  const trackedId = trackedBooking?._id || trackedBooking?.id;
  const trackedCodeValue = trackedBooking?.trackingNumber;
  useEffect(() => {
    if (!trackedBooking) return undefined;
    const id = window.setInterval(async () => {
      try {
        if (isAuthenticated && trackedId && !isPublicView) {
          const res = await sahulatApi.getBooking(trackedId, token);
          setTrackedBooking(res.booking || res);
        } else if (trackedCodeValue) {
          const pubRes = await sahulatApi.publicTrackBooking(trackedCodeValue);
          setTrackedBooking(pubRes.booking || pubRes);
        }
      } catch {
        // Ignore background poll error
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [isAuthenticated, isPublicView, trackedId, trackedCodeValue, token, trackedBooking]);

  const stages = STAGE_LABELS[lang] || STAGE_LABELS.en;
  const activeStageIndex =
    trackedBooking?.status === 'Cancelled'
      ? -1
      : Math.max(0, BACKEND_STAGES.indexOf(trackedBooking?.status || 'Requested'));

  const trackingNumber =
    trackedBooking?.trackingNumber || trackedBooking?._id || trackedBooking?.id || '';
  const historyList = Array.isArray(trackedBooking?.statusHistory)
    ? [...trackedBooking.statusHistory].reverse()
    : [];

  const assignedProviderName =
    trackedBooking?.provider?.name || trackedBooking?.providerName || null;

  return (
    <div className="rounded-2xl bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 overflow-hidden">
      {/* Header & Public/Authenticated Lookup Form */}
      <div className="p-6 sm:p-8 border-b border-neutral-100 dark:border-neutral-800 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5 max-w-xl">
            <div className="w-11 h-11 rounded-xl bg-[#DDEFE6] dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0] flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#14231F] dark:text-white">
                {isUr ? 'کیو آر اور پبلک ڈسپیچ ٹریکنگ' : 'Instant QR & Public Dispatch Tracking'}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed">
                {isUr
                  ? 'کسی بھی رسید کا کیو آر اسکین کریں یا ٹریکنگ نمبر (جیسے SHL-2100-...) درج کر کے اسٹیٹس اور تصدیق شدہ انجینئر کی معلومات دیکھیں۔'
                  : 'Scan any receipt QR or enter a tracking number (e.g. SHL-2100-...) to verify live progress. Personal contact and billing details stay private unless signed in.'}
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void lookupBooking(inputCode);
            }}
            className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full lg:w-auto"
          >
            <div className="relative flex-1 sm:w-72">
              <Search
                className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                placeholder={labels.placeholder}
                aria-label="Enter QR tracking number"
                className="w-full font-mono text-xs sm:text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] pl-10 pr-3.5 py-2.5 text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
              />
            </div>
            <button
              type="submit"
              disabled={loading || inputCode.trim().length < 3}
              className="px-5 py-2.5 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {loading ? (isUr ? 'تلاش...' : 'Checking...') : labels.btn}
            </button>
          </form>
        </div>

        {/* Quick chips from user's real bookings */}
        {isAuthenticated && recentBookings.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-neutral-500 dark:text-neutral-400 font-medium">
              {isUr ? 'آپ کی حالیہ بکنگز:' : 'Your Bookings:'}
            </span>
            {recentBookings.slice(0, 6).map((b) => {
              const code = b.trackingNumber || b._id || b.id;
              const isSelected = trackingNumber === code;
              return (
                <button
                  key={b._id || b.id || code}
                  type="button"
                  onClick={() => {
                    setInputCode(code);
                    void lookupBooking(code, recentBookings);
                  }}
                  className={`font-mono px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#0E6B53] bg-[#DDEFE6]/60 dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0] font-semibold'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:border-[#0E6B53]'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-center gap-2 text-xs sm:text-sm text-red-700 dark:text-red-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Empty State vs Tracking Details */}
      {!trackedBooking ? (
        <div className="p-8 sm:p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200 dark:border-neutral-800 flex items-center justify-center mx-auto text-[#0E6B53] dark:text-[#5FD1B0]">
            <QrCode className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h4 className="font-display text-lg font-bold text-[#14231F] dark:text-white">
              {loading
                ? isUr
                  ? 'بکنگ ریکارڈ لوڈ ہو رہا ہے...'
                  : 'Loading tracking record...'
                : isUr
                  ? 'ٹریکنگ نمبر درج کریں یا پورٹل میں لاگ ان کریں'
                  : 'Enter a Tracking Code or Sign In'}
            </h4>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {isUr
                ? 'آپ بغیر لاگ ان کیے کسی بھی درست ٹریکنگ کوڈ کا عوامی اسٹیٹس چیک کر سکتے ہیں، یا اپنی مکمل بکنگز اور رسید کے لیے سائن ان کریں۔'
                : 'Anyone with a booking tracking code can verify live status above without signing in, or sign in via Role Portals to manage bookings and Wallet payments.'}
            </p>
          </div>
          {!isAuthenticated && onOpenPortals && (
            <button
              type="button"
              onClick={onOpenPortals}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{isUr ? 'سائن ان کے لیے رول پورٹلز کھولیں' : 'Open Role Portals to Sign In'}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono font-bold text-sm text-[#0E6B53] dark:text-[#5FD1B0]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {trackingNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                  {trackedBooking.status}
                </span>
                {isPublicView && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      {isUr ? 'محدود پبلک ویو' : 'Public Limited View'}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {!isPublicView && trackedBooking.amount !== undefined && (
                  <>
                    <span className="font-mono text-xs font-semibold text-[#14231F] dark:text-white tabular-nums">
                      {formatPkr(trackedBooking.amount)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                      <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                      {trackedBooking.paid
                        ? isUr
                          ? 'ادا شدہ'
                          : 'Paid'
                        : isUr
                          ? 'واجب الادا'
                          : 'Unpaid'}
                    </span>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => void lookupBooking(trackingNumber)}
                  aria-label="Refresh tracking status"
                  className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-500 hover:text-[#0E6B53] cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <div>
              <h4 className="font-display text-xl sm:text-2xl font-bold text-[#14231F] dark:text-white">
                {trackedBooking.category}
              </h4>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1 flex flex-wrap items-center gap-2">
                <span>
                  {isUr ? 'تفویض کردہ پرووائیڈر:' : 'Assigned Provider:'}{' '}
                  <strong className="text-[#14231F] dark:text-white">
                    {assignedProviderName || (isUr ? 'ابھی تفویض نہیں ہوا' : 'Awaiting Assignment')}
                  </strong>
                </span>
                {assignedProviderName && trackedBooking.providerVerified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isUr ? 'تصدیق شدہ پرووائیڈر' : 'Verified Provider'}</span>
                  </span>
                )}
              </p>
            </div>

            {/* Detail Metadata Grid (Private PII hidden in public limited view) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/70 dark:border-neutral-800">
                <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  <UserCheck className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                  {isUr ? 'کسٹمر' : 'Customer'}
                </span>
                <p className="font-semibold text-xs sm:text-sm text-[#14231F] dark:text-white mt-1 truncate">
                  {isPublicView
                    ? isUr
                      ? 'رازداری سے محفوظ'
                      : 'Protected (Sign in)'
                    : trackedBooking.customer?.name || user?.name || 'Client'}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/70 dark:border-neutral-800">
                <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  <MapPin className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                  {isPublicView
                    ? isUr
                      ? 'سروس علاقہ'
                      : 'Service Area'
                    : isUr
                      ? 'علاقہ اور پتہ'
                      : 'Area & Site'}
                </span>
                <p className="font-semibold text-xs sm:text-sm text-[#14231F] dark:text-white mt-1 truncate">
                  {trackedBooking.area}
                  {!isPublicView && trackedBooking.address ? ` · ${trackedBooking.address}` : ''}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/70 dark:border-neutral-800">
                <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  <Calendar className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                  {isUr ? 'طے شدہ وقت' : 'Scheduled'}
                </span>
                <p className="font-semibold text-xs sm:text-sm text-[#14231F] dark:text-white mt-1 truncate">
                  {trackedBooking.scheduledAt
                    ? new Date(trackedBooking.scheduledAt).toLocaleString()
                    : isUr
                      ? 'فوری درخواست'
                      : 'Flexible Window'}
                </p>
              </div>
            </div>

            {/* 5-Stage Progress Bar */}
            {trackedBooking.status === 'Cancelled' ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-red-700 dark:text-red-300">
                {isUr ? 'یہ بکنگ منسوخ کر دی گئی ہے۔' : 'This booking has been cancelled.'}
              </div>
            ) : (
              <div className="pt-1">
                <div className="grid grid-cols-5 gap-2">
                  {stages.map((label, idx) => {
                    const reached = idx <= activeStageIndex;
                    return (
                      <div key={label} className="space-y-1.5">
                        <div
                          className={`h-2 rounded-full transition-colors ${
                            reached ? 'bg-[#0E6B53] dark:bg-[#5FD1B0]' : 'bg-neutral-200 dark:bg-neutral-800'
                          }`}
                        />
                        <p
                          className={`text-[11px] font-medium truncate ${
                            reached
                              ? 'text-[#0E6B53] dark:text-[#5FD1B0]'
                              : 'text-neutral-400 dark:text-neutral-500'
                          }`}
                        >
                          {label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Status History Timeline */}
            {historyList.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  {isUr ? 'لائیو اسٹیٹس ہسٹری' : 'Status Timeline'}
                </p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {historyList.map((entry, idx) => (
                    <div
                      key={`${entry.status}-${idx}`}
                      className="flex items-start justify-between gap-3 px-3 py-2 rounded-lg bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/60 dark:border-neutral-800 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#14231F] dark:text-white">
                          {entry.status}
                        </span>
                        {entry.role && (
                          <span className="text-neutral-500 dark:text-neutral-400 ml-1.5">
                            · {entry.role}
                          </span>
                        )}
                        {entry.note && (
                          <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5">
                            {entry.note}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-neutral-500 dark:text-neutral-400 shrink-0">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {entry.at ? new Date(entry.at).toLocaleString() : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {onOpenPortals && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-neutral-500 dark:text-neutral-400">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                  {isUr
                    ? 'والٹ ادائیگی، مکمل رسید یا جاب اپڈیٹ کے لیے رول پورٹلز کھولیں'
                    : 'Need full receipt, address details, or Wallet payment? Open Role Portals.'}
                </span>
                <button
                  type="button"
                  onClick={onOpenPortals}
                  className="inline-flex items-center gap-1 font-semibold text-[#0E6B53] dark:text-[#5FD1B0] hover:underline cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isUr ? 'رول پورٹلز پر جائیں' : 'Jump to Role Portals'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <QrCodeBadge trackingCode={trackingNumber} lang={lang} size={136} />
          </div>
        </div>
      )}
    </div>
  );
}
