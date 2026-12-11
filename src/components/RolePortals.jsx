import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Unlock,
  Wrench,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  QrCode,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Wallet,
  Bell,
  FileText,
  Upload,
  LogOut,
  Plus,
  Download,
  Printer,
  Calendar,
} from 'lucide-react';
import { QrCodeBadge } from './QrCodeBadge';
import { PasswordInput } from './PasswordInput';
import { useAuth } from '../context/AuthContext';
import { generateIdempotencyKey, sahulatApi } from '../lib/sahulatApi';
import { exportBookingsToCsv } from '../lib/exportReports';

const BACKEND_STAGES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];

const STAGE_LABELS = {
  en: ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'],
  ur: ['درخواست', 'منظور', 'راستے میں', 'کام جاری', 'مکمل'],
};

function normalizeArray(res, keys) {
  if (Array.isArray(res)) return res;
  for (const k of keys) {
    if (Array.isArray(res?.[k])) return res[k];
  }
  return [];
}

function formatPkr(amount) {
  const num = Number(amount || 0);
  return `PKR ${num.toLocaleString('en-PK')}`;
}

function StatusPipeline({ status, lang }) {
  const labels = STAGE_LABELS[lang] || STAGE_LABELS.en;
  if (status === 'Cancelled') {
    return (
      <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-[11px] font-semibold text-red-700 dark:text-red-300">
        {lang === 'ur' ? 'بکنگ منسوخ' : 'Cancelled'}
      </div>
    );
  }
  const activeIdx = Math.max(0, BACKEND_STAGES.indexOf(status));

  return (
    <div className="grid grid-cols-5 gap-1.5 mt-3">
      {labels.map((label, idx) => {
        const reached = idx <= activeIdx;
        return (
          <div key={label} className="space-y-1">
            <div
              className={`h-1.5 rounded-full transition-colors ${
                reached ? 'bg-[#0E6B53] dark:bg-[#5FD1B0]' : 'bg-neutral-200 dark:bg-neutral-800'
              }`}
            />
            <p
              className={`text-[10px] font-medium truncate ${
                reached ? 'text-[#0E6B53] dark:text-[#5FD1B0]' : 'text-neutral-400 dark:text-neutral-500'
              }`}
            >
              {label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function RoleAuthCard({ role, lang, allowAdminRegister = false }) {
  const isUr = lang === 'ur';
  const { user, login, register, registerAdmin, logout } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Gulberg III, Lahore');
  const [inviteCode, setInviteCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const roleTitles = {
    customer: isUr ? 'کسٹمر پورٹل سائن ان' : 'Customer JWT Sign In',
    provider: isUr ? 'سروس پرووائیڈر پورٹل سائن ان' : 'Provider JWT Sign In',
    admin: isUr ? 'محدود ایڈمن پورٹل سائن ان' : 'Restricted Admin JWT Sign In',
  };

  if (user && user.role !== role) {
    return (
      <div className="max-w-md mx-auto py-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200 dark:border-neutral-800 flex items-center justify-center mx-auto text-[#0E6B53] dark:text-[#5FD1B0]">
          <Lock className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-[#14231F] dark:text-white">
            {isUr
              ? `آپ بطور "${user.role}" لاگ ان ہیں`
              : `Signed in as "${user.role}" (${user.email})`}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            {isUr
              ? `اس پورٹل کے لیے "${role}" اکاؤنٹ درکار ہے۔ سوئچ کرنے کے لیے پہلے سائن آؤٹ کریں۔`
              : `This workspace requires a "${role}" JWT account. Sign out to switch accounts.`}
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>{isUr ? 'سائن آؤٹ کر کے اکاؤنٹ تبدیل کریں' : `Sign Out to Switch to ${role}`}</span>
        </button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: email.trim(), password });
      } else if (role === 'admin' && allowAdminRegister) {
        await registerAdmin({
          name: name.trim(),
          email: email.trim(),
          password,
          inviteCode: inviteCode.trim(),
        });
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          phone: phone.trim(),
          area: area.trim(),
        });
      }
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-6 space-y-5">
      <div className="text-center space-y-1.5">
        <div className="w-11 h-11 rounded-xl bg-[#14231F] dark:bg-[#0D1714] text-[#5FD1B0] flex items-center justify-center mx-auto border border-neutral-700">
          <ShieldCheck className="w-5 h-5" aria-hidden="true" />
        </div>
        <h3 className="font-display text-xl font-bold text-[#14231F] dark:text-white">
          {roleTitles[role]}
        </h3>
        <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
          {role === 'admin'
            ? isUr
              ? 'ایڈمن ڈیش بورڈ اور پرووائیڈر تصدیق کے لیے مجاز ایڈمن لاگ ان یا انوائٹ کوڈ رجسٹریشن درکار ہے۔'
              : 'Authenticate with your Admin account or register using your server ADMIN_INVITE_CODE.'
            : isUr
              ? 'بیک اینڈ سے محفوظ جے ڈبلیو ٹی سیشن شروع کرنے کے لیے لاگ ان یا رجسٹر کریں۔'
              : `Sign in or register a ${role} account connected directly to your Sahulat backend.`}
        </p>
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
            mode === 'login'
              ? 'bg-[#0E6B53] text-white'
              : 'bg-neutral-100 dark:bg-[#0D1714] text-neutral-600 dark:text-neutral-300'
          }`}
        >
          {isUr ? 'لاگ ان' : 'Sign In'}
        </button>
        {(role !== 'admin' || allowAdminRegister) && (
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === 'register'
                ? 'bg-[#0E6B53] text-white'
                : 'bg-neutral-100 dark:bg-[#0D1714] text-neutral-600 dark:text-neutral-300'
            }`}
          >
            {role === 'admin'
              ? isUr
                ? 'انوائٹ کوڈ سے ایڈمن رجسٹر'
                : 'Admin Invite Register'
              : isUr
                ? 'نیا اکاؤنٹ'
                : 'Register'}
          </button>
        )}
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

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'register' && (
          <>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isUr ? 'مکمل نام' : 'Full Name'}
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
            />
            {role !== 'admin' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={isUr ? 'فون (+92...)' : 'Phone (+92 300...)'}
                  className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                />
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder={isUr ? 'علاقہ / شہر' : 'Area / City'}
                  className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                />
              </div>
            ) : (
              <PasswordInput
                isUr={isUr}
                required
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder={isUr ? 'ایڈمن انوائٹ کوڈ درج کریں' : 'Admin Invite Code'}
                className="font-mono rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
              />
            )}
          </>
        )}

        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={isUr ? 'ای میل ایڈریس' : 'Email Address'}
          className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
        />
        <PasswordInput
          isUr={isUr}
          required
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={isUr ? 'پاس ورڈ' : 'Password'}
          className="rounded-xl border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3.5 py-2.5 text-sm text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {submitting
            ? isUr
              ? 'تصدیق ہو رہی ہے...'
              : 'Authenticating...'
            : mode === 'login'
              ? isUr
                ? 'لاگ ان کریں'
                : 'Sign In'
              : isUr
                ? 'اکاؤنٹ بنائیں'
                : 'Create Account'}
        </button>
      </form>
    </div>
  );
}

export function RolePortals({
  lang,
  tabsLabels,
  onBookInspection,
  onVerifyTrackingCode,
  refreshSignal,
  requestedTab,
  requestedTabSignal,
}) {
  const isUr = lang === 'ur';
  const { user, token, logout } = useAuth();

  const [activeTab, setActiveTab] = useState(requestedTab || 'customer');
  const [expandedQrId, setExpandedQrId] = useState(null);
  const [statusFeedback, setStatusFeedback] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // Notifications state (shared across authenticated roles)
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Customer Wallet & Bookings state
  const [bookings, setBookings] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [topupAmount, setTopupAmount] = useState('15000');
  const [receiptData, setReceiptData] = useState(null);

  // Provider Profile, Apply & Available Jobs state
  const [providerProfile, setProviderProfile] = useState(null);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [applyCategory, setApplyCategory] = useState('Hybrid Solar & Smart Electrical');
  const [applyAreas, setApplyAreas] = useState('Gulberg, DHA Phase 5, Model Town');
  const [applyDocType, setApplyDocType] = useState('pec-license');
  const [applyFiles, setApplyFiles] = useState([]);
  const [noteDrafts, setNoteDrafts] = useState({});
  const [availDays, setAvailDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [availStartHour, setAvailStartHour] = useState(9);
  const [availEndHour, setAvailEndHour] = useState(18);
  const [availBlockedDates, setAvailBlockedDates] = useState([]);
  const [newBlockedDate, setNewBlockedDate] = useState('');

  // Admin state
  const [adminDashboard, setAdminDashboard] = useState(null);
  const [adminProviders, setAdminProviders] = useState([]);
  const [adminProviderFilter, setAdminProviderFilter] = useState('pending');
  const [rejectReasons, setRejectReasons] = useState({});
  const [adminSearch, setAdminSearch] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState('');
  const [adminCategoryFilter, setAdminCategoryFilter] = useState('');
  const [adminAreaFilter, setAdminAreaFilter] = useState('');

  // Auto-align initial tab when user role is already authenticated
  useEffect(() => {
    if (user?.role === 'customer' || user?.role === 'provider' || user?.role === 'admin') {
      setActiveTab(user.role);
    }
  }, [user?.role]);

  // Switch tab explicitly when triggered from navbar Dashboards menu
  useEffect(() => {
    if (requestedTab === 'customer' || requestedTab === 'provider' || requestedTab === 'admin') {
      setActiveTab(requestedTab);
    }
  }, [requestedTab, requestedTabSignal]);

  const loadRoleData = async () => {
    if (!token || !user) return;
    setActionError(null);
    try {
      const unreadRes = await sahulatApi.unreadNotificationCount(token).catch(() => null);
      if (unreadRes) {
        setUnreadCount(Number(unreadRes.count ?? unreadRes.unreadCount ?? 0));
      }

      if (user.role === 'customer') {
        const [bRes, wRes] = await Promise.all([
          sahulatApi.listBookings(token),
          sahulatApi.getWallet(token).catch(() => null),
        ]);
        setBookings(normalizeArray(bRes, ['bookings', 'data']));
        if (wRes) {
          const wObj = wRes.wallet || wRes;
          setWalletBalance(Number(wObj.balance ?? 0));
          setTransactions(normalizeArray(wRes, ['transactions']).length > 0
            ? normalizeArray(wRes, ['transactions'])
            : Array.isArray(wObj.transactions)
              ? wObj.transactions
              : []);
        }
      } else if (user.role === 'provider') {
        const [pRes, bRes] = await Promise.all([
          sahulatApi.getMyProviderProfile(token).catch(() => null),
          sahulatApi.listBookings(token),
        ]);
        const prof = pRes?.provider || pRes || null;
        setProviderProfile(prof);
        if (prof?.availability) {
          if (Array.isArray(prof.availability.days) && prof.availability.days.length > 0) {
            setAvailDays(prof.availability.days);
          }
          if (Number.isFinite(prof.availability.startHour)) {
            setAvailStartHour(prof.availability.startHour);
          }
          if (Number.isFinite(prof.availability.endHour)) {
            setAvailEndHour(prof.availability.endHour);
          }
          if (Array.isArray(prof.availability.blockedDates)) {
            setAvailBlockedDates(prof.availability.blockedDates);
          }
        }
        setBookings(normalizeArray(bRes, ['bookings', 'data']));
        if (prof?.verificationStatus === 'verified') {
          const avRes = await sahulatApi.availableBookings(token).catch(() => []);
          setAvailableJobs(normalizeArray(avRes, ['bookings', 'available', 'data']));
        } else {
          setAvailableJobs([]);
        }
      } else if (user.role === 'admin') {
        const [dashRes, provRes, bRes] = await Promise.all([
          sahulatApi.adminDashboard(token).catch(() => null),
          sahulatApi.adminListProviders(adminProviderFilter, token).catch(() => []),
          sahulatApi.listBookings(token).catch(() => []),
        ]);
        setAdminDashboard(dashRes?.dashboard || dashRes?.stats || dashRes || null);
        setAdminProviders(normalizeArray(provRes, ['providers', 'data']));
        setBookings(normalizeArray(bRes, ['bookings', 'data']));
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not sync portal data.');
    }
  };

  useEffect(() => {
    if (!token || !user) return;
    void loadRoleData();

    // Poll bookings & unread notifications every 15s (serverless-safe per README)
    const timer = window.setInterval(() => {
      void loadRoleData();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [token, user?.id, user?.role, adminProviderFilter, refreshSignal]);

  const toggleNotifications = async () => {
    const next = !notificationsOpen;
    setNotificationsOpen(next);
    if (next && token) {
      try {
        const res = await sahulatApi.listNotifications(token);
        setNotifications(normalizeArray(res, ['notifications', 'data']));
      } catch {
        // Ignore
      }
    }
  };

  const handleMarkNotificationRead = async (id) => {
    if (!token) return;
    await sahulatApi.markNotificationRead(id, token);
    setNotifications((prev) => prev.map((n) => ((n._id || n.id) === id ? { ...n, read: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleMarkAllRead = async () => {
    if (!token) return;
    await sahulatApi.markAllNotificationsRead(token);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleWalletTopUp = async (e) => {
    e.preventDefault();
    const num = Number(topupAmount);
    if (!token || !num || num <= 0) return;
    setBusyId('topup');
    setActionError(null);
    setStatusFeedback(null);
    try {
      await sahulatApi.topUpWallet(num, generateIdempotencyKey('topup'), token);
      setStatusFeedback(isUr ? `والٹ میں PKR ${num} شامل ہو گئے۔` : `Added ${formatPkr(num)} to Wallet.`);
      await loadRoleData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Wallet top-up failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handlePayBooking = async (bookingId) => {
    if (!token) return;
    setBusyId(`pay-${bookingId}`);
    setActionError(null);
    setStatusFeedback(null);
    try {
      await sahulatApi.payBooking(bookingId, generateIdempotencyKey('pay'), token);
      setStatusFeedback(isUr ? 'والٹ کے ذریعے ادائیگی مکمل ہو گئی۔' : 'Booking payment completed via Wallet.');
      await loadRoleData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Payment failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleViewReceipt = async (bookingId) => {
    if (!token) return;
    setBusyId(`rec-${bookingId}`);
    setActionError(null);
    try {
      const res = await sahulatApi.getBookingReceipt(bookingId, token);
      setReceiptData(res.receipt || res);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to fetch receipt.');
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    if (!token) return;
    setBusyId(`st-${bookingId}`);
    setActionError(null);
    setStatusFeedback(null);
    try {
      await sahulatApi.updateBookingStatus(
        bookingId,
        { status, note: noteDrafts[bookingId]?.trim() || undefined },
        token
      );
      setStatusFeedback(isUr ? `اسٹیٹس "${status}" میں اپ ڈیٹ ہو گیا۔` : `Updated booking status to ${status}.`);
      await loadRoleData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleProviderApply = async (e) => {
    e.preventDefault();
    if (!token) return;
    setBusyId('apply');
    setActionError(null);
    setStatusFeedback(null);
    try {
      const formData = new FormData();
      formData.append('category', applyCategory.trim());
      formData.append('areas', applyAreas.trim());
      formData.append('docType', applyDocType);
      for (const file of applyFiles) {
        formData.append('documents', file);
      }
      await sahulatApi.applyAsProvider(formData, token);
      setStatusFeedback(
        isUr
          ? 'پرووائیڈر کی درخواست اور دستاویزات تصدیق کے لیے جمع ہو گئیں۔'
          : 'Provider verification application submitted to Admin.'
      );
      setApplyFiles([]);
      await loadRoleData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Provider application failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAdminVerify = async (providerId, action) => {
    if (!token) return;
    setBusyId(`ver-${providerId}`);
    setActionError(null);
    setStatusFeedback(null);
    try {
      await sahulatApi.adminVerifyProvider(
        providerId,
        {
          action,
          rejectionReason: action === 'reject' ? rejectReasons[providerId] || 'Incomplete documentation' : undefined,
        },
        token
      );
      setStatusFeedback(
        action === 'verify'
          ? isUr
            ? 'پرووائیڈر کی تصدیق ہو گئی۔'
            : 'Provider verified successfully.'
          : isUr
            ? 'پرووائیڈر کی درخواست مسترد کر دی گئی۔'
            : 'Provider application rejected.'
      );
      await loadRoleData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Verification update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveAvailability = async (e) => {
    e.preventDefault();
    if (!token) return;
    setBusyId('avail');
    setActionError(null);
    setStatusFeedback(null);
    try {
      await sahulatApi.updateProviderAvailability(
        {
          days: availDays,
          startHour: Number(availStartHour),
          endHour: Number(availEndHour),
          blockedDates: availBlockedDates,
        },
        token
      );
      setStatusFeedback(
        isUr
          ? 'دستیابی شیڈول محفوظ ہو گیا۔ متصادم بکنگز خودکار طور پر روکی جائیں گی۔'
          : 'Availability calendar saved. Conflicting time slots are automatically protected.'
      );
      await loadRoleData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save availability.');
    } finally {
      setBusyId(null);
    }
  };

  const toggleAvailDay = (day) => {
    setAvailDays((prev) =>
      prev.includes(day) ? (prev.length > 1 ? prev.filter((d) => d !== day) : prev) : [...prev, day]
    );
  };

  const handleAddBlockedDate = () => {
    if (!newBlockedDate) return;
    setAvailBlockedDates((prev) => (prev.includes(newBlockedDate) ? prev : [...prev, newBlockedDate]));
    setNewBlockedDate('');
  };

  const adminCategoryOptions = [...new Set(bookings.map((b) => b.category).filter(Boolean))];
  const adminAreaOptions = [...new Set(bookings.map((b) => b.area).filter(Boolean))];

  const filteredAdminBookings = bookings.filter((b) => {
    if (adminStatusFilter && b.status !== adminStatusFilter) return false;
    if (adminCategoryFilter && b.category !== adminCategoryFilter) return false;
    if (adminAreaFilter && b.area !== adminAreaFilter) return false;
    if (!adminSearch.trim()) return true;
    const q = adminSearch.trim().toLowerCase();
    return (
      String(b.trackingNumber || '').toLowerCase().includes(q) ||
      String(b.category || '').toLowerCase().includes(q) ||
      String(b.area || '').toLowerCase().includes(q) ||
      String(b.customer?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Bar: Role Switcher + Authenticated User/Notifications Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Role dashboards"
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-neutral-200/75 dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800"
        >
          <button
            role="tab"
            aria-selected={activeTab === 'customer'}
            type="button"
            onClick={() => setActiveTab('customer')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'customer'
                ? 'bg-white dark:bg-[#1E312B] text-[#14231F] dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#14231F] dark:hover:text-white'
            }`}
          >
            <UserCheck className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
            <span>{tabsLabels.customer}</span>
          </button>

          <button
            role="tab"
            aria-selected={activeTab === 'provider'}
            type="button"
            onClick={() => setActiveTab('provider')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'provider'
                ? 'bg-white dark:bg-[#1E312B] text-[#14231F] dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#14231F] dark:hover:text-white'
            }`}
          >
            <Wrench className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
            <span>{tabsLabels.provider}</span>
          </button>

          <button
            role="tab"
            aria-selected={activeTab === 'admin'}
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-white dark:bg-[#1E312B] text-[#14231F] dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-[#14231F] dark:hover:text-white'
            }`}
          >
            {user?.role === 'admin' ? (
              <Unlock className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4 text-[#F4A93C]" aria-hidden="true" />
            )}
            <span>{tabsLabels.admin}</span>
          </button>
        </div>

        {token && user && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void toggleNotifications()}
              className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131F1B] text-xs font-medium text-[#14231F] dark:text-white hover:border-[#0E6B53] cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
              <span>{isUr ? 'اطلاعات' : 'Alerts'}</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#0E6B53] text-white text-[10px] font-bold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => void loadRoleData()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131F1B] text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:border-[#0E6B53] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isUr ? 'ریکارڈ تازہ کریں' : 'Sync'}</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131F1B] text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:border-red-500 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isUr ? 'سائن آؤٹ' : 'Sign Out'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Notifications Drawer Panel */}
      {notificationsOpen && token && user && (
        <div className="rounded-2xl p-5 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-display font-bold text-sm text-[#14231F] dark:text-white">
              {isUr ? 'اکاؤنٹ اطلاعات' : 'Account Notifications'}
            </h4>
            {notifications.some((n) => !n.read) && (
              <button
                type="button"
                onClick={() => void handleMarkAllRead()}
                className="text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0] hover:underline cursor-pointer"
              >
                {isUr ? 'سب کو پڑھا ہوا نشان زد کریں' : 'Mark all read'}
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {isUr ? 'کوئی نئی اطلاع موجود نہیں۔' : 'No notifications yet.'}
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {notifications.map((n) => {
                const nid = n._id || n.id;
                return (
                  <div
                    key={nid}
                    className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                      n.read
                        ? 'bg-[#F5F7F4]/60 dark:bg-[#0D1714]/60 border-neutral-200/70 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                        : 'bg-[#DDEFE6]/40 dark:bg-[#0E6B53]/20 border-[#0E6B53]/40 text-[#14231F] dark:text-white font-medium'
                    }`}
                  >
                    <span>{n.message}</span>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => void handleMarkNotificationRead(nid)}
                        className="text-[11px] font-semibold text-[#0E6B53] dark:text-[#5FD1B0] shrink-0 cursor-pointer"
                      >
                        {isUr ? 'پڑھ لیا' : 'Mark read'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Global Action Banners */}
      {actionError && (
        <div
          role="alert"
          className="rounded-xl p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-center gap-2 text-xs sm:text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}
      {statusFeedback && (
        <div className="rounded-xl p-3.5 bg-[#DDEFE6]/60 dark:bg-[#0E6B53]/25 border border-[#0E6B53]/30 flex items-center gap-2 text-xs sm:text-sm text-[#0E6B53] dark:text-[#5FD1B0]">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusFeedback}</span>
        </div>
      )}

      {/* Receipt Inspection Modal / Inline Printable Card */}
      {receiptData && (
        <div className="print-only-clean rounded-2xl p-6 bg-white dark:bg-[#131F1B] border-2 border-[#0E6B53] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
              <h4 className="font-display font-bold text-base text-[#14231F] dark:text-white">
                {isUr ? 'سرکاری بکنگ رسید' : 'Official Booking Receipt'} ·{' '}
                <span className="font-mono text-[#0E6B53] dark:text-[#5FD1B0]">
                  {receiptData.trackingNumber || receiptData.booking?.trackingNumber}
                </span>
              </h4>
            </div>
            <div className="no-print flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0] hover:border-[#0E6B53] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUr ? 'پرنٹ / PDF محفوظ کریں' : 'Print / Save PDF'}</span>
              </button>
              <button
                type="button"
                onClick={() => setReceiptData(null)}
                className="text-xs font-semibold text-neutral-500 hover:text-[#14231F] dark:hover:text-white cursor-pointer"
              >
                {isUr ? 'بند کریں' : 'Close Receipt'}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-neutral-500 block">{isUr ? 'شعبہ' : 'Category'}</span>
              <span className="font-semibold text-[#14231F] dark:text-white">
                {receiptData.category || receiptData.booking?.category}
              </span>
            </div>
            <div>
              <span className="text-neutral-500 block">{isUr ? 'رقم' : 'Amount'}</span>
              <span className="font-mono font-bold text-[#14231F] dark:text-white tabular-nums">
                {formatPkr(receiptData.amount ?? receiptData.booking?.amount)}
              </span>
            </div>
            <div>
              <span className="text-neutral-500 block">{isUr ? 'حالت' : 'Status'}</span>
              <span className="font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                {receiptData.status || receiptData.booking?.status}
              </span>
            </div>
            <div>
              <span className="text-neutral-500 block">{isUr ? 'ادائیگی' : 'Payment'}</span>
              <span className="font-semibold text-[#14231F] dark:text-white">
                {receiptData.paid ?? receiptData.booking?.paid
                  ? isUr
                    ? 'ادا شدہ'
                    : 'Paid via Wallet'
                  : isUr
                    ? 'غیر ادا شدہ'
                    : 'Unpaid'}
              </span>
            </div>
          </div>
          {(receiptData.provider?.name || receiptData.area) && (
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 dark:text-neutral-400">
              <span>
                {isUr ? 'علاقہ:' : 'Area:'} <strong className="text-[#14231F] dark:text-white">{receiptData.area}</strong>
              </span>
              {receiptData.provider?.name && (
                <span className="inline-flex items-center gap-1.5">
                  <span>{isUr ? 'انجینئر:' : 'Provider:'} <strong className="text-[#14231F] dark:text-white">{receiptData.provider.name}</strong></span>
                  {receiptData.providerVerified && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {isUr ? 'تصدیق شدہ' : 'Verified'}
                    </span>
                  )}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* 1. CUSTOMER PORTAL */}
      {activeTab === 'customer' && (
        <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 space-y-6">
          {!token || user?.role !== 'customer' ? (
            <RoleAuthCard role="customer" lang={lang} />
          ) : (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-neutral-100 dark:border-neutral-800">
                <div>
                  <span className="font-mono text-xs text-[#0E6B53] dark:text-[#5FD1B0]">
                    {isUr ? 'مصدقہ کسٹمر سیشن' : 'Authenticated Customer'} · {user.area || 'Lahore'}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#14231F] dark:text-[#EDF3F0] mt-1">
                    {user.name} — {isUr ? 'بکنگز اور والٹ' : 'Bookings & Sahulat Wallet'}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onBookInspection()}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#0E6B53] text-white hover:bg-[#0A4D3C] transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
                >
                  {isUr ? 'نیا معائنہ بک کریں' : 'New Service Booking'}
                </button>
              </div>

              {/* Wallet & KPI Strip */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 p-5 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                      <Wallet className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                      {isUr ? 'سہولت والٹ بیلنس' : 'Sahulat Wallet Balance'}
                    </span>
                    <span className="font-mono text-lg font-extrabold text-[#0E6B53] dark:text-[#5FD1B0] tabular-nums">
                      {formatPkr(walletBalance)}
                    </span>
                  </div>

                  <form onSubmit={handleWalletTopUp} className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={topupAmount}
                      onChange={(e) => setTopupAmount(e.target.value)}
                      aria-label="Top-up amount in PKR"
                      className="flex-1 font-mono text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] px-3 py-2 text-[#14231F] dark:text-white focus:outline-none focus:border-[#0E6B53]"
                    />
                    <button
                      type="submit"
                      disabled={busyId === 'topup'}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isUr ? 'ٹاپ اپ' : 'Top Up'}</span>
                    </button>
                  </form>

                  {transactions.length > 0 && (
                    <div className="pt-2 border-t border-neutral-200/70 dark:border-neutral-800 space-y-1 max-h-24 overflow-y-auto text-[11px]">
                      {transactions.slice(0, 4).map((tx, idx) => (
                        <div key={tx._id || tx.id || idx} className="flex justify-between text-neutral-600 dark:text-neutral-400">
                          <span className="uppercase font-mono">{tx.type}</span>
                          <span className="font-mono font-semibold text-[#14231F] dark:text-white">
                            {tx.type === 'topup' ? '+' : '-'} {formatPkr(tx.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between">
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      {isUr ? 'کل بکنگز' : 'Total Bookings'}
                    </span>
                    <p className="font-display text-3xl font-bold text-[#14231F] dark:text-white tabular-nums mt-2">
                      {bookings.length}
                    </p>
                  </div>
                  <div className="p-5 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 flex flex-col justify-between">
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                      {isUr ? 'واجب الادا بکنگز' : 'Awaiting Wallet Payment'}
                    </span>
                    <p className="font-display text-3xl font-bold text-[#B67213] dark:text-[#F4A93C] tabular-nums mt-2">
                      {bookings.filter((b) => !b.paid && b.status !== 'Cancelled').length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bookings List */}
              {bookings.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 text-center text-sm text-neutral-600 dark:text-neutral-400">
                  {isUr
                    ? 'ابھی کوئی بکنگ موجود نہیں۔ اوپر "نیا معائنہ بک کریں" پر کلک کر کے پہلی بکنگ بنائیں۔'
                    : 'No bookings recorded yet. Click "New Service Booking" above to dispatch your first engineer.'}
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((b) => {
                    const bid = b._id || b.id;
                    const qrExpanded = expandedQrId === bid;
                    return (
                      <div
                        key={bid}
                        className="p-4 sm:p-5 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 space-y-3"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                              <span className="font-mono font-bold text-[#0E6B53] dark:text-[#5FD1B0]">
                                {b.trackingNumber}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{b.area}</span>
                              {b.address && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate max-w-xs">{b.address}</span>
                                </>
                              )}
                            </div>
                            <h4 className="font-display font-bold text-base text-[#14231F] dark:text-[#EDF3F0] mt-1">
                              {b.category}
                            </h4>
                            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 flex flex-wrap items-center gap-2">
                              <span>
                                {b.provider?.name
                                  ? `${isUr ? 'انجینئر:' : 'Assigned Provider:'} ${b.provider.name}`
                                  : isUr
                                    ? 'تصدیق شدہ پرووائیڈر کے انتظار میں'
                                    : 'Awaiting verified provider acceptance'}
                              </span>
                              {b.provider?.name && b.providerVerified && (
                                <span className="inline-flex items-center gap-1 font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{isUr ? 'تصدیق شدہ پرووائیڈر' : 'Verified Provider'}</span>
                                </span>
                              )}
                            </p>
                            <StatusPipeline status={b.status} lang={lang} />
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
                            <div className="text-end mr-1">
                              <div className="font-mono font-semibold text-[#14231F] dark:text-white tabular-nums">
                                {formatPkr(b.amount)}
                              </div>
                              <div className="font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                                {b.paid ? (isUr ? 'ادا شدہ' : 'Paid') : b.status}
                              </div>
                            </div>

                            {!b.paid && b.status !== 'Cancelled' && (
                              <button
                                type="button"
                                disabled={busyId === `pay-${bid}`}
                                onClick={() => void handlePayBooking(bid)}
                                className="px-3 py-1.5 rounded-lg bg-[#B67213] hover:bg-[#9A5B0C] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                              >
                                {isUr ? 'والٹ سے ادائیگی' : 'Pay via Wallet'}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => void handleViewReceipt(bid)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131F1B] text-xs font-medium text-[#14231F] dark:text-white hover:border-[#0E6B53] cursor-pointer whitespace-nowrap"
                            >
                              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{isUr ? 'رسید' : 'Receipt'}</span>
                            </button>

                            {b.status === 'Requested' && (
                              <button
                                type="button"
                                disabled={busyId === `st-${bid}`}
                                onClick={() => void handleUpdateBookingStatus(bid, 'Cancelled')}
                                className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer whitespace-nowrap"
                              >
                                {isUr ? 'منسوخ' : 'Cancel'}
                              </button>
                            )}

                            {onVerifyTrackingCode && (
                              <button
                                type="button"
                                onClick={() => onVerifyTrackingCode(b.trackingNumber)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#131F1B] text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:border-[#0E6B53] cursor-pointer whitespace-nowrap"
                              >
                                <span>{isUr ? 'ٹریک' : 'Track'}</span>
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setExpandedQrId(qrExpanded ? null : bid)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E6B53] text-white text-xs font-semibold hover:bg-[#0A4D3C] cursor-pointer whitespace-nowrap"
                            >
                              <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{isUr ? 'کیو آر' : 'QR'}</span>
                              {qrExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>

                        {qrExpanded && (
                          <div className="pt-2">
                            <QrCodeBadge trackingCode={b.trackingNumber} lang={lang} size={112} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* 2. PROVIDER / FIELD ENGINEER PORTAL */}
      {activeTab === 'provider' && (
        <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 space-y-6">
          {!token || user?.role !== 'provider' ? (
            <RoleAuthCard role="provider" lang={lang} />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-neutral-100 dark:border-neutral-800">
                <div>
                  <span className="font-mono text-xs text-[#0E6B53] dark:text-[#5FD1B0]">
                    {isUr ? 'فیلڈ انجینئر ورک اسپیس' : 'Provider Workspace'} · {user.email}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#14231F] dark:text-[#EDF3F0] mt-1">
                    {user.name}
                  </h3>
                </div>

                {providerProfile && (
                  <span
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-semibold uppercase ${
                      providerProfile.verificationStatus === 'verified'
                        ? 'bg-[#DDEFE6] dark:bg-[#0E6B53]/30 text-[#0E6B53] dark:text-[#5FD1B0]'
                        : providerProfile.verificationStatus === 'rejected'
                          ? 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300'
                          : 'bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {providerProfile.verificationStatus}
                  </span>
                )}
              </div>

              {/* Provider Onboarding / Verification Form when not verified yet */}
              {(!providerProfile || providerProfile.verificationStatus !== 'verified') && (
                <form
                  onSubmit={handleProviderApply}
                  className="p-5 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200 dark:border-neutral-800 space-y-4"
                >
                  <div>
                    <h4 className="font-display font-bold text-base text-[#14231F] dark:text-white">
                      {providerProfile?.verificationStatus === 'pending'
                        ? isUr
                          ? 'تصدیق زیرِ التواء ہے — دستاویزات اپ ڈیٹ کریں'
                          : 'Verification Pending — Update Documents'
                        : isUr
                          ? 'پرووائیڈر کی تصدیق کے لیے درخواست دیں'
                          : 'Apply for Provider Verification'}
                    </h4>
                    {providerProfile?.rejectionReason && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                        {isUr ? 'وجہ:' : 'Previous rejection note:'} {providerProfile.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={applyCategory}
                      onChange={(e) => setApplyCategory(e.target.value)}
                      placeholder="Primary Specialty Category"
                      className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] px-3 py-2 text-xs sm:text-sm text-[#14231F] dark:text-white"
                    />
                    <input
                      type="text"
                      required
                      value={applyAreas}
                      onChange={(e) => setApplyAreas(e.target.value)}
                      placeholder="Service Areas (comma separated)"
                      className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] px-3 py-2 text-xs sm:text-sm text-[#14231F] dark:text-white"
                    />
                    <select
                      value={applyDocType}
                      onChange={(e) => setApplyDocType(e.target.value)}
                      className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] px-3 py-2 text-xs sm:text-sm text-[#14231F] dark:text-white"
                    >
                      <option value="pec-license">PEC / Trade License</option>
                      <option value="cnic">CNIC / Identity</option>
                      <option value="certificate">Technical Certificate</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
                      <Upload className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                      <span>
                        {applyFiles.length > 0
                          ? `${applyFiles.length} file(s) selected`
                          : isUr
                            ? 'دستاویزات منتخب کریں (زیادہ سے زیادہ 4MB)'
                            : 'Select credential files (max 4MB each)'}
                      </span>
                      <input
                        type="file"
                        multiple
                        onChange={(e) => setApplyFiles(Array.from(e.target.files || []))}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={busyId === 'apply'}
                      className="px-4 py-2 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                    >
                      {busyId === 'apply'
                        ? isUr
                          ? 'اپ لوڈ ہو رہا ہے...'
                          : 'Submitting...'
                        : isUr
                          ? 'درخواست جمع کروائیں'
                          : 'Submit Verification Application'}
                    </button>
                  </div>
                </form>
              )}

              {/* Provider Availability Calendar & Slot Conflict Guard */}
              {providerProfile && (
                <form
                  onSubmit={handleSaveAvailability}
                  className="p-5 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200 dark:border-neutral-800 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                      <h4 className="font-display font-bold text-base text-[#14231F] dark:text-white">
                        {isUr ? 'دستیابی کیلنڈر اور اوقاتِ کار' : 'Availability Calendar & Working Hours'}
                      </h4>
                    </div>
                    <button
                      type="submit"
                      disabled={busyId === 'avail'}
                      className="px-4 py-1.5 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      {busyId === 'avail'
                        ? isUr
                          ? 'محفوظ ہو رہا ہے...'
                          : 'Saving...'
                        : isUr
                          ? 'شیڈول محفوظ کریں'
                          : 'Save Availability'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                      const active = availDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleAvailDay(day)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0E6B53] border-[#0E6B53] text-white'
                              : 'bg-white dark:bg-[#131F1B] border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block text-neutral-500 dark:text-neutral-400 mb-1">
                        {isUr ? 'آغازِ کار (گھنٹہ)' : 'Start Hour (0-23)'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={22}
                        value={availStartHour}
                        onChange={(e) => setAvailStartHour(Number(e.target.value))}
                        className="w-full font-mono rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] px-3 py-1.5 text-[#14231F] dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-500 dark:text-neutral-400 mb-1">
                        {isUr ? 'اختتامِ کار (گھنٹہ)' : 'End Hour (1-24)'}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={24}
                        value={availEndHour}
                        onChange={(e) => setAvailEndHour(Number(e.target.value))}
                        className="w-full font-mono rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] px-3 py-1.5 text-[#14231F] dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-500 dark:text-neutral-400 mb-1">
                        {isUr ? 'چھٹی / بند تاریخ شامل کریں' : 'Block Unavailable Date'}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="date"
                          value={newBlockedDate}
                          onChange={(e) => setNewBlockedDate(e.target.value)}
                          className="flex-1 font-mono rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] px-2.5 py-1.5 text-[#14231F] dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={handleAddBlockedDate}
                          className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0] cursor-pointer"
                        >
                          {isUr ? 'شامل' : 'Block'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {availBlockedDates.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-neutral-500 dark:text-neutral-400">
                        {isUr ? 'بند تاریخیں:' : 'Blocked Dates:'}
                      </span>
                      {availBlockedDates.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() =>
                            setAvailBlockedDates((prev) => prev.filter((item) => item !== d))
                          }
                          className="font-mono px-2.5 py-1 rounded-md border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 bg-white dark:bg-[#131F1B] cursor-pointer"
                          title="Click to unblock date"
                        >
                          {d} ×
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              )}

              {/* Available Dispatch Queue for Verified Providers */}
              {providerProfile?.verificationStatus === 'verified' && (
                <div className="space-y-3">
                  <h4 className="font-display font-bold text-base text-[#14231F] dark:text-white">
                    {isUr ? 'دستیاب نئی ڈسپیچ درخواستیں' : 'Available Dispatch Requests'} ({availableJobs.length})
                  </h4>
                  {availableJobs.length === 0 ? (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {isUr ? 'اس وقت کوئی نئی درخواست دستیاب نہیں۔' : 'No open requested bookings right now.'}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {availableJobs.map((job) => {
                        const jid = job._id || job.id;
                        return (
                          <div
                            key={jid}
                            className="p-4 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3"
                          >
                            <div>
                              <span className="font-mono text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                                {job.trackingNumber} · {job.area}
                              </span>
                              <p className="font-display font-bold text-sm text-[#14231F] dark:text-white">
                                {job.category}
                              </p>
                              <p className="text-xs font-mono text-neutral-600 dark:text-neutral-400">
                                {formatPkr(job.amount)}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={busyId === `st-${jid}`}
                              onClick={() => void handleUpdateBookingStatus(jid, 'Accepted')}
                              className="px-3.5 py-2 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              {isUr ? 'کام قبول کریں' : 'Accept Job'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Assigned Provider Jobs */}
              <div className="space-y-3">
                <h4 className="font-display font-bold text-base text-[#14231F] dark:text-white">
                  {isUr ? 'تفویض کردہ پروجیکٹس' : 'My Assigned Bookings'} ({bookings.length})
                </h4>
                {bookings.map((job) => {
                  const jid = job._id || job.id;
                  const nextMap = {
                    Accepted: 'On the way',
                    'On the way': 'In Progress',
                    'In Progress': 'Completed',
                  };
                  const nextStatus = nextMap[job.status];
                  return (
                    <div
                      key={jid}
                      className="p-4 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                            {job.trackingNumber} · {job.area}
                          </span>
                          <h5 className="font-display font-bold text-base text-[#14231F] dark:text-white">
                            {job.category}
                          </h5>
                        </div>
                        <span className="text-xs font-mono font-semibold text-neutral-700 dark:text-neutral-300">
                          {job.status} · {formatPkr(job.amount)}
                        </span>
                      </div>

                      <StatusPipeline status={job.status} lang={lang} />

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={noteDrafts[jid] || ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [jid]: e.target.value }))
                          }
                          placeholder={isUr ? 'فیلڈ نوٹ (اختیاری)' : 'Optional status note...'}
                          className="flex-1 min-w-[200px] rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] px-3 py-1.5 text-xs text-[#14231F] dark:text-white"
                        />
                        {nextStatus && (
                          <button
                            type="button"
                            disabled={busyId === `st-${jid}`}
                            onClick={() => void handleUpdateBookingStatus(jid, nextStatus)}
                            className="px-4 py-1.5 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            {isUr ? `مرحلہ: ${nextStatus}` : `Advance to ${nextStatus}`}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleViewReceipt(jid)}
                          className="px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] text-xs font-medium text-[#14231F] dark:text-white cursor-pointer"
                        >
                          {isUr ? 'رسید' : 'Receipt'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* 3. ADMIN PORTAL (STRICT JWT ROLE = ADMIN) */}
      {activeTab === 'admin' && (
        <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 space-y-6">
          {!token || user?.role !== 'admin' ? (
            <RoleAuthCard role="admin" lang={lang} allowAdminRegister />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-neutral-100 dark:border-neutral-800">
                <div>
                  <span className="font-mono text-xs text-[#0E6B53] dark:text-[#5FD1B0]">
                    {isUr ? 'مصدقہ ایڈمن سیشن' : 'Verified Admin Session'} · {user.email}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#14231F] dark:text-white mt-1">
                    {isUr ? 'ایڈمن آپریشنز اور پرووائیڈر تصدیق' : 'Admin Operations & Provider Governance'}
                  </h3>
                </div>
              </div>

              {/* Admin Metrics & Status / Category / Area Breakdown */}
              {adminDashboard && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {Object.entries(adminDashboard)
                      .filter(([, val]) => typeof val === 'number' || typeof val === 'string')
                      .slice(0, 4)
                      .map(([key, val]) => (
                        <div
                          key={key}
                          className="p-4 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800"
                        >
                          <span className="text-xs text-neutral-500 dark:text-neutral-400 capitalize">
                            {key.replace(/([A-Z])/g, ' $1')}
                          </span>
                          <p className="font-display text-2xl font-bold text-[#0E6B53] dark:text-[#5FD1B0] tabular-nums mt-1">
                            {String(val)}
                          </p>
                        </div>
                      ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 space-y-2">
                      <h5 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                        {isUr ? 'بکنگز بلحاظ اسٹیٹس' : 'Bookings by Status'}
                      </h5>
                      {(adminDashboard.bookingsByStatus || []).length === 0 ? (
                        <p className="text-xs text-neutral-400">{isUr ? 'کوئی ریکارڈ نہیں' : 'No data yet'}</p>
                      ) : (
                        <div className="space-y-1.5 text-xs">
                          {(adminDashboard.bookingsByStatus || []).map((row) => (
                            <div key={row.status} className="flex items-center justify-between gap-2">
                              <span className="text-[#14231F] dark:text-white truncate">{row.status}</span>
                              <span className="font-mono font-semibold text-[#0E6B53] dark:text-[#5FD1B0] tabular-nums">
                                {row.count}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 space-y-2">
                      <h5 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                        {isUr ? 'بکنگز بلحاظ شعبہ' : 'Bookings by Category'}
                      </h5>
                      {(adminDashboard.bookingsByCategory || []).length === 0 ? (
                        <p className="text-xs text-neutral-400">{isUr ? 'کوئی ریکارڈ نہیں' : 'No data yet'}</p>
                      ) : (
                        <div className="space-y-1.5 text-xs">
                          {(adminDashboard.bookingsByCategory || []).slice(0, 5).map((row) => (
                            <div key={row.category} className="flex items-center justify-between gap-2">
                              <span className="text-[#14231F] dark:text-white truncate">{row.category}</span>
                              <span className="font-mono font-semibold text-[#0E6B53] dark:text-[#5FD1B0] tabular-nums shrink-0">
                                {row.count} · {formatPkr(row.revenue)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="p-4 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 space-y-2">
                      <h5 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                        {isUr ? 'بکنگز بلحاظ علاقہ' : 'Bookings by Area'}
                      </h5>
                      {(adminDashboard.bookingsByArea || []).length === 0 ? (
                        <p className="text-xs text-neutral-400">{isUr ? 'کوئی ریکارڈ نہیں' : 'No data yet'}</p>
                      ) : (
                        <div className="space-y-1.5 text-xs">
                          {(adminDashboard.bookingsByArea || []).slice(0, 5).map((row) => (
                            <div key={row.area} className="flex items-center justify-between gap-2">
                              <span className="text-[#14231F] dark:text-white truncate">{row.area}</span>
                              <span className="font-mono font-semibold text-[#0E6B53] dark:text-[#5FD1B0] tabular-nums shrink-0">
                                {row.count} · {formatPkr(row.revenue)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Provider Verification Queue */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-display font-bold text-base text-[#14231F] dark:text-white">
                    {isUr ? 'سروس پرووائیڈرز کی تصدیق' : 'Provider Verification Queue'}
                  </h4>
                  <div className="flex items-center gap-1.5">
                    {['pending', 'verified', 'rejected', ''].map((st) => (
                      <button
                        key={st || 'all'}
                        type="button"
                        onClick={() => setAdminProviderFilter(st)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                          adminProviderFilter === st
                            ? 'bg-[#0E6B53] text-white'
                            : 'bg-neutral-100 dark:bg-[#0D1714] text-neutral-600 dark:text-neutral-300'
                        }`}
                      >
                        {st || 'all'}
                      </button>
                    ))}
                  </div>
                </div>

                {adminProviders.length === 0 ? (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {isUr ? 'اس فلٹر میں کوئی پرووائیڈر نہیں ہے۔' : 'No providers match the selected filter.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {adminProviders.map((prov) => {
                      const pid = prov._id || prov.id;
                      return (
                        <div
                          key={pid}
                          className="p-4 rounded-xl bg-[#F5F7F4] dark:bg-[#0D1714] border border-neutral-200/80 dark:border-neutral-800 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <span className="font-mono text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0] uppercase">
                                {prov.verificationStatus} · {prov.category}
                              </span>
                              <h5 className="font-display font-bold text-base text-[#14231F] dark:text-white">
                                {prov.user?.name || 'Provider Applicant'} ({prov.user?.email || 'No email'})
                              </h5>
                              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                                {isUr ? 'علاقے:' : 'Service Areas:'} {(prov.areas || []).join(', ') || 'Not listed'}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {prov.verificationStatus !== 'verified' && (
                                <button
                                  type="button"
                                  disabled={busyId === `ver-${pid}`}
                                  onClick={() => void handleAdminVerify(pid, 'verify')}
                                  className="px-3.5 py-1.5 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs font-semibold cursor-pointer"
                                >
                                  {isUr ? 'تصدیق کریں' : 'Verify'}
                                </button>
                              )}
                              {prov.verificationStatus !== 'rejected' && (
                                <button
                                  type="button"
                                  disabled={busyId === `ver-${pid}`}
                                  onClick={() => void handleAdminVerify(pid, 'reject')}
                                  className="px-3.5 py-1.5 rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold cursor-pointer"
                                >
                                  {isUr ? 'مسترد کریں' : 'Reject'}
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              {(prov.documents || []).map((doc, idx) => (
                                <a
                                  key={doc.publicId || idx}
                                  href={doc.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-700 text-[#0E6B53] dark:text-[#5FD1B0] hover:underline"
                                >
                                  <span>{doc.docType || 'Document'} #{idx + 1}</span>
                                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                                </a>
                              ))}
                            </div>

                            {prov.verificationStatus !== 'rejected' && (
                              <input
                                type="text"
                                value={rejectReasons[pid] || ''}
                                onChange={(e) =>
                                  setRejectReasons((prev) => ({ ...prev, [pid]: e.target.value }))
                                }
                                placeholder={isUr ? 'مسترد کرنے کی وجہ (اختیاری)' : 'Rejection reason (optional)'}
                                className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] px-3 py-1.5 text-xs text-[#14231F] dark:text-white"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* All Platform Bookings + Search, Multi-Filter & CSV/PDF Reports */}
              <div className="print-only-clean space-y-3 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-display font-bold text-base text-[#14231F] dark:text-white">
                    {isUr ? 'تمام بکنگز کا ریکارڈ' : 'All Platform Bookings'} ({filteredAdminBookings.length})
                  </h4>

                  <div className="no-print flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => exportBookingsToCsv(filteredAdminBookings)}
                      disabled={filteredAdminBookings.length === 0}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isUr ? 'CSV ڈاؤن لوڈ' : 'Export CSV'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      disabled={filteredAdminBookings.length === 0}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#131F1B] disabled:opacity-40 text-xs font-semibold text-[#14231F] dark:text-white hover:border-[#0E6B53] cursor-pointer whitespace-nowrap"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isUr ? 'PDF / پرنٹ' : 'Print / Save PDF'}</span>
                    </button>
                  </div>
                </div>

                <div className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder={isUr ? 'ٹریکنگ، کسٹمر یا علاقہ تلاش...' : 'Search tracking, customer, area...'}
                    className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-1.5 text-xs text-[#14231F] dark:text-white"
                  />
                  <select
                    value={adminStatusFilter}
                    onChange={(e) => setAdminStatusFilter(e.target.value)}
                    className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-1.5 text-xs text-[#14231F] dark:text-white"
                  >
                    <option value="">{isUr ? 'تمام اسٹیٹس' : 'All Statuses'}</option>
                    {['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'].map(
                      (st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      )
                    )}
                  </select>
                  <select
                    value={adminCategoryFilter}
                    onChange={(e) => setAdminCategoryFilter(e.target.value)}
                    className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-1.5 text-xs text-[#14231F] dark:text-white"
                  >
                    <option value="">{isUr ? 'تمام شعبہ جات' : 'All Categories'}</option>
                    {adminCategoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <select
                    value={adminAreaFilter}
                    onChange={(e) => setAdminAreaFilter(e.target.value)}
                    className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-[#F5F7F4] dark:bg-[#0D1714] px-3 py-1.5 text-xs text-[#14231F] dark:text-white"
                  >
                    <option value="">{isUr ? 'تمام علاقے' : 'All Areas'}</option>
                    {adminAreaOptions.map((ar) => (
                      <option key={ar} value={ar}>
                        {ar}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-start text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400">
                        <th className="py-2.5 pr-4 font-medium">{isUr ? 'ٹریکنگ' : 'Tracking'}</th>
                        <th className="py-2.5 pr-4 font-medium">{isUr ? 'کسٹمر و علاقہ' : 'Customer & Area'}</th>
                        <th className="py-2.5 pr-4 font-medium">{isUr ? 'شعبہ' : 'Category'}</th>
                        <th className="py-2.5 pr-4 font-medium">{isUr ? 'رقم' : 'Amount'}</th>
                        <th className="py-2.5 font-medium">{isUr ? 'حالت' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {filteredAdminBookings.map((b) => (
                        <tr key={b._id || b.id}>
                          <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                            {b.trackingNumber}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-[#14231F] dark:text-white">
                              {b.customer?.name || 'Customer'}
                            </div>
                            <div className="text-xs text-neutral-500 dark:text-neutral-400">{b.area}</div>
                          </td>
                          <td className="py-3 pr-4 text-xs">{b.category}</td>
                          <td className="py-3 pr-4 font-mono text-xs">{formatPkr(b.amount)}</td>
                          <td className="py-3 text-xs font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
                            {b.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
