import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Box,
  Languages,
  Moon,
  Sun,
  Play,
  Menu,
  X,
  Palette,
  QrCode,
  Clock,
  ShieldCheck,
  MapPin,
  ExternalLink,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { CASE_METRICS, ENGINEERING_SERVICES } from './data/services';
import { TRANSLATIONS } from './i18n/translations';
import {
  KineticHeadline,
  KineticServiceCard,
  RevealOnScroll,
  ScrollProgressBar,
} from './components/MotionPrimitives';
import { BrandSignature } from './components/BrandSignature';
import { SignInDashboard } from './components/SignInDashboard';
import { HeroInteractiveBackground } from './components/HeroInteractiveBackground';
import { HeroSlideDeck } from './components/HeroSlideDeck';
import { ThreeStudio } from './components/ThreeStudio';
import { InteractiveVideoStudio } from './components/InteractiveVideoStudio';
import { ProjectLifecycleTimeline } from './components/ProjectLifecycleTimeline';
import { CustomerReviews } from './components/CustomerReviews';
import { FaqAccordion } from './components/FaqAccordion';
import { RecommendationsEngine } from './components/RecommendationsEngine';
import { QrTrackingSection } from './components/QrTrackingSection';
import { RolePortals } from './components/RolePortals';
import { OfficeMapSection, SAHULAT_OFFICES } from './components/OfficeMapSection';
import {
  AiConciergeSection,
  FloatingAiDrawer,
  useSahulatAiChat,
} from './components/AiConcierge';
import { BookingModal } from './components/BookingModal';

const COLOR_THEME_SWATCHES = [
  { id: 'emerald', hex: '#0E6B53' },
  { id: 'cobalt', hex: '#1D4ED8' },
  { id: 'terracotta', hex: '#B45309' },
  { id: 'graphite', hex: '#334155' },
];

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [colorTheme, setColorTheme] = useState(() => {
    if (typeof window === 'undefined') return 'emerald';
    try {
      const saved = localStorage.getItem('sahulat-color-theme');
      if (saved === 'cobalt' || saved === 'terracotta' || saved === 'graphite' || saved === 'emerald') {
        return saved;
      }
      return 'emerald';
    } catch {
      return 'emerald';
    }
  });

  const [lang, setLang] = useState(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      const saved = localStorage.getItem('sahulat-lang');
      return saved === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  const [serviceFilter, setServiceFilter] = useState('all');
  const [activeModel, setActiveModel] = useState('solar-grid');
  const [selectedOfficeId, setSelectedOfficeId] = useState('lahore');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const { user, authLoading, logout } = useAuth();
  const [showSignInGate, setShowSignInGate] = useState(true);
  const [dashboardsMenuOpen, setDashboardsMenuOpen] = useState(false);
  const [requestedPortalTab, setRequestedPortalTab] = useState(null);
  const [requestedPortalSignal, setRequestedPortalSignal] = useState(0);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingService, setBookingService] = useState('Whole-Residence Engineering Audit');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [portalRefreshSignal, setPortalRefreshSignal] = useState(0);

  const [trackedCode, setTrackedCode] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const q = new URLSearchParams(window.location.search).get('track');
      return q ? q.trim().toUpperCase() : null;
    } catch {
      return null;
    }
  });

  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [queuedAiPrompt, setQueuedAiPrompt] = useState(null);
  const chatState = useSahulatAiChat();

  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ur';
  const showingSignInFirst = !user && !authLoading && showSignInGate && !trackedCode;

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('sahulat-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    document.documentElement.setAttribute('data-color-theme', colorTheme);
    try {
      localStorage.setItem('sahulat-color-theme', colorTheme);
    } catch {
      // Ignore storage errors
    }
  }, [colorTheme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('sahulat-lang', lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    if (trackedCode) {
      const timer = window.setTimeout(() => {
        const el = document.getElementById('qr-tracking');
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 250);
      return () => window.clearTimeout(timer);
    }
  }, [trackedCode]);

  const scrollToSection = (id) => {
    setMobileNavOpen(false);
    setDashboardsMenuOpen(false);
    setShowSignInGate(false);
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const openDashboard = (roleId) => {
    setMobileNavOpen(false);
    setDashboardsMenuOpen(false);
    setShowSignInGate(false);
    if (roleId) {
      setRequestedPortalTab(roleId);
      setRequestedPortalSignal((s) => s + 1);
    }
    window.setTimeout(() => {
      const el = document.getElementById('portals');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleOpenSignIn = () => {
    setMobileNavOpen(false);
    setDashboardsMenuOpen(false);
    setShowSignInGate(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = () => {
    logout();
    setMobileNavOpen(false);
    setDashboardsMenuOpen(false);
    setShowSignInGate(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspect3D = (modelId) => {
    setActiveModel(modelId);
    scrollToSection('studio-3d');
  };

  const handleAskAi = (topic) => {
    setQueuedAiPrompt(topic);
    scrollToSection('ai-advisor');
  };

  const handleOpenBooking = (serviceName) => {
    setBookingService(serviceName || 'Whole-Residence Engineering Audit');
    setBookingOpen(true);
  };

  const handleTrackInPortal = (code) => {
    setTrackedCode(code);
    scrollToSection('qr-tracking');
  };

  const jumpToOfficeOnMap = (officeId) => {
    setSelectedOfficeId(officeId);
    scrollToSection('office-map');
  };

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'ur' : 'en'));
  };

  const jumpToDiscipline = (cat) => {
    setServiceFilter(cat);
    scrollToSection('services');
  };

  const filteredServices =
    serviceFilter === 'all'
      ? ENGINEERING_SERVICES
      : ENGINEERING_SERVICES.filter((s) => s.categoryKey === serviceFilter);

  const getBentoSpan = (idx, total) => {
    if (total === 2) return 'lg:col-span-6';
    const row = Math.floor(idx / 2);
    const isFirstInPair = idx % 2 === 0;
    if (row % 2 === 0) {
      return isFirstInPair ? 'lg:col-span-7' : 'lg:col-span-5';
    }
    return isFirstInPair ? 'lg:col-span-5' : 'lg:col-span-7';
  };

  const activeOfficeObj =
    SAHULAT_OFFICES.find((o) => o.id === selectedOfficeId) || SAHULAT_OFFICES[0];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#F5F7F4] text-[#1E312B] dark:bg-[#0B1210] dark:text-[#E8EFEA] transition-colors duration-200"
    >
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <ScrollProgressBar />

      {/* Clean Borderless 3-Zone Top Navigation Bar with Handwritten Brand Signature, Dashboards & Sign In */}
      <header className="sticky top-0 z-30 bg-[#F5F7F4]/92 dark:bg-[#0B1210]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Signature wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setShowSignInGate(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Sahulat Home"
            className="whitespace-nowrap shrink-0 py-1"
          >
            <BrandSignature size="sm" />
          </a>

          {/* Zone 2: Single-line navigation including Dashboards dropdown, QR Track & Maps */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-slate-600 dark:text-neutral-300"
          >
            <a
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('services');
              }}
              className="hover:text-[#0E6B53] dark:hover:text-[#5FD1B0] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.services}
            </a>
            <a
              href="#studio-3d"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('studio-3d');
              }}
              className="hover:text-[#0E6B53] dark:hover:text-[#5FD1B0] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.models3d}
            </a>
            <a
              href="#qr-tracking"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('qr-tracking');
              }}
              className="inline-flex items-center gap-1.5 hover:text-[#0E6B53] dark:hover:text-[#5FD1B0] transition-colors whitespace-nowrap shrink-0"
            >
              <QrCode className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
              <span>{t.nav.qrTrack}</span>
            </a>

            {/* Dashboards Dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setDashboardsMenuOpen((v) => !v)}
                aria-expanded={dashboardsMenuOpen}
                className="inline-flex items-center gap-1 hover:text-[#0E6B53] dark:hover:text-[#5FD1B0] transition-colors whitespace-nowrap cursor-pointer"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                <span>{t.nav.dashboards}</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              {dashboardsMenuOpen && (
                <div className="absolute top-full start-0 mt-2 w-52 rounded-xl bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 shadow-xl py-1.5 z-40">
                  {[
                    { id: 'customer', label: t.nav.customerDashboard },
                    { id: 'provider', label: t.nav.providerDashboard },
                    { id: 'admin', label: t.nav.adminDashboard },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openDashboard(item.id)}
                      className="w-full text-start px-3.5 py-2 text-xs font-medium text-[#1E312B] dark:text-[#EDF3F0] hover:bg-[#DDEFE6]/60 dark:hover:bg-[#0E6B53]/25 hover:text-[#0E6B53] dark:hover:text-[#5FD1B0] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a
              href="#reviews"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('reviews');
              }}
              className="hover:text-[#0E6B53] dark:hover:text-[#5FD1B0] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.reviews}
            </a>
            <a
              href="#office-map"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('office-map');
              }}
              className="inline-flex items-center gap-1.5 hover:text-[#0E6B53] dark:hover:text-[#5FD1B0] transition-colors whitespace-nowrap shrink-0"
            >
              <MapPin className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
              <span>{t.nav.officeMap}</span>
            </a>
          </nav>

          {/* Zone 3: Sign In / Active Dashboard + Primary CTA + Mobile drawer trigger */}
          <div className="flex items-center gap-2 shrink-0">
            {!user ? (
              <button
                type="button"
                onClick={handleOpenSignIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[#0E6B53]/40 dark:border-[#5FD1B0]/40 text-[#0E6B53] dark:text-[#5FD1B0] hover:bg-[#DDEFE6]/60 dark:hover:bg-[#0E6B53]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.nav.signIn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openDashboard(user.role)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-[#0E6B53]/40 dark:border-[#5FD1B0]/40 text-[#0E6B53] dark:text-[#5FD1B0] hover:bg-[#DDEFE6]/60 dark:hover:bg-[#0E6B53]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {user.role === 'admin'
                    ? t.nav.adminDashboard
                    : user.role === 'provider'
                      ? t.nav.providerDashboard
                      : t.nav.customerDashboard}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleOpenBooking()}
              className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#0E6B53] text-white hover:bg-[#0A4D3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.bookInspection}
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="md:hidden p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-[#1E312B] dark:text-[#EDF3F0] cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation sheet */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131F1B] px-4 py-4 space-y-2">
            {[
              { id: 'services', label: t.nav.services },
              { id: 'studio-3d', label: t.nav.models3d },
              { id: 'video-reel', label: t.nav.showcase },
              { id: 'reviews', label: t.nav.reviews },
              { id: 'faq', label: t.nav.faq },
              { id: 'qr-tracking', label: t.nav.qrTrack },
              { id: 'office-map', label: t.nav.officeMap },
              { id: 'ai-advisor', label: t.nav.aiAdvisor },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="block w-full text-start py-2 px-3 rounded-lg text-sm font-medium text-[#1E312B] dark:text-[#EDF3F0] hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                {item.label}
              </button>
            ))}

            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-1">
              <p className="px-3 text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                {t.nav.dashboards}
              </p>
              {[
                { id: 'customer', label: t.nav.customerDashboard },
                { id: 'provider', label: t.nav.providerDashboard },
                { id: 'admin', label: t.nav.adminDashboard },
              ].map((dash) => (
                <button
                  key={dash.id}
                  type="button"
                  onClick={() => openDashboard(dash.id)}
                  className="block w-full text-start py-2 px-3 rounded-lg text-sm font-medium text-[#0E6B53] dark:text-[#5FD1B0] hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  {dash.label}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
              {user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-2 w-full text-start py-2 px-3 rounded-lg text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>{t.nav.signOut}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenSignIn}
                  className="flex items-center gap-2 w-full text-start py-2 px-3 rounded-lg text-sm font-semibold text-[#0E6B53] dark:text-[#5FD1B0] hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{t.nav.signIn}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Sub-header Utility Strip right below navbar (holds Palette, Language, Dark/Light & side Sign Out) */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-neutral-300">
          <span className="font-mono font-semibold text-[#0E6B53] dark:text-[#5FD1B0]">
            Lahore · Islamabad · Karachi
          </span>
          <span aria-hidden="true">/</span>
          <span>{t.utility.regionLine}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
                {/* Color Theme Palette Selector */}
                <div
                  role="group"
                  aria-label={t.utility.themeLabel}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white/90 dark:bg-[#131F1B]/90"
                >
                  <Palette className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                  <span className="text-[11px] font-medium text-slate-600 dark:text-neutral-300 hidden sm:inline pr-1">
                    {t.utility.themeLabel}
                  </span>
                  {COLOR_THEME_SWATCHES.map((swatch) => {
                    const active = colorTheme === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setColorTheme(swatch.id)}
                        title={t.utility.themes[swatch.id]}
                        aria-label={`${t.utility.themeLabel}: ${t.utility.themes[swatch.id]}`}
                        aria-pressed={active}
                        className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                          active
                            ? 'ring-2 ring-offset-2 ring-[#1E312B] dark:ring-white dark:ring-offset-[#131F1B] scale-110'
                            : 'opacity-80 hover:opacity-100 hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={toggleLang}
                  aria-label={isRtl ? 'Switch language to English' : 'Switch language to Urdu'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white/90 dark:bg-[#131F1B]/90 text-xs font-semibold text-[#1E312B] dark:text-[#EDF3F0] hover:border-[#0E6B53] dark:hover:border-[#5FD1B0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Languages className="w-3.5 h-3.5 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                  <span>{t.utility.langSwitch}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDark((d) => !d)}
                  aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white/90 dark:bg-[#131F1B]/90 text-xs font-medium text-[#1E312B] dark:text-[#EDF3F0] hover:border-[#0E6B53] dark:hover:border-[#5FD1B0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#F4A93C]" aria-hidden="true" />
                <span>{t.utility.lightMode}</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#0E6B53]" aria-hidden="true" />
                <span>{t.utility.darkMode}</span>
              </>
            )}
          </button>

          {/* Side Sign Out control positioned cleanly below the navbar */}
          {user && (
            <div className="inline-flex items-center gap-2 pl-2 border-s border-neutral-300 dark:border-neutral-700">
              <span className="hidden sm:inline text-xs text-slate-600 dark:text-neutral-300">
                <strong className="text-[#1E312B] dark:text-white">{user.name}</strong> ·{' '}
                <span className="capitalize">{user.role}</span>
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-white/95 dark:bg-[#131F1B]/95 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.nav.signOut}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {showingSignInFirst ? (
        <main id="top">
          <SignInDashboard
            lang={lang}
            onSuccess={(signedRole) => openDashboard(signedRole)}
            onContinueAsGuest={() => setShowSignInGate(false)}
          />
        </main>
      ) : (
        <main id="top">
          {/* HERO SECTION WITH INTERACTIVE AMBIENT VIDEO CANVAS BACKDROP */}
          <section className="relative overflow-hidden pb-16">
            <HeroInteractiveBackground isDark={isDark} colorTheme={colorTheme} />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              {/* 2-Column Hero Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pt-4">
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div>
                  <KineticHeadline
                    key={`hero-hl-${lang}`}
                    as="h1"
                    isRtl={isRtl}
                    text={t.hero.headline}
                    className="font-display text-4xl sm:text-5xl lg:text-[3.3rem] font-bold tracking-tight leading-[1.13] text-[#1E312B] dark:text-[#F2F7F4]"
                  />

                  <motion.p
                    key={`hero-sub-${lang}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    className="text-base sm:text-lg text-slate-600 dark:text-neutral-300 mt-5 leading-relaxed max-w-xl"
                  >
                    {t.hero.subcopy}
                  </motion.p>

                  <div className="flex flex-wrap items-center gap-3 mt-8">
                    <button
                      type="button"
                      onClick={() => handleOpenBooking()}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#0E6B53] text-white hover:bg-[#0A4D3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>{t.hero.primaryCta}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('studio-3d')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-neutral-300 dark:border-neutral-700 bg-white/95 dark:bg-[#131F1B]/95 text-[#1E312B] dark:text-[#EDF3F0] hover:border-[#0E6B53] dark:hover:border-[#5FD1B0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Box className="w-4 h-4 text-[#0E6B53] dark:text-[#5FD1B0]" aria-hidden="true" />
                      <span>{t.hero.secondaryCta}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('video-reel')}
                      className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-medium text-slate-700 dark:text-neutral-200 hover:text-[#0E6B53] dark:hover:text-[#5FD1B0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.hero.reelCta}</span>
                    </button>
                  </div>
                </div>

                <div className="mt-10 pt-6 border-t border-neutral-200/80 dark:border-neutral-800/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600 dark:text-neutral-300">
                  <span>{t.hero.trust1}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.hero.trust2}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.hero.trust3}</span>
                </div>
              </div>

              {/* Interactive Multi-Slide Hero Gallery */}
              <div className="lg:col-span-6">
                <HeroSlideDeck lang={lang} galleryLabel={t.hero.slideCounter} />
              </div>
            </div>

            {/* Full-width 4-Column Quantitative Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
              {t.hero.kpis.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl p-5 bg-white/95 dark:bg-[#131F1B]/95 border border-neutral-200 dark:border-neutral-800"
                >
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#0E6B53] dark:text-[#5FD1B0] tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-600 dark:text-neutral-400 mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 01: CORE SERVICES BENTO GRID */}
        <section
          id="services"
          className="bg-white dark:bg-[#0B1210] border-y border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-[#DDEFE6] dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0]">
                  {t.servicesSection.kicker}
                </span>
                <KineticHeadline
                  key={`srv-hl-${lang}`}
                  as="h2"
                  isRtl={isRtl}
                  text={t.servicesSection.heading}
                  className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
                />
              </div>

              {/* Interactive Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter engineering services"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800 self-start"
              >
                {[
                  { id: 'all', label: t.servicesSection.filters.all },
                  { id: 'energy', label: t.servicesSection.filters.energy },
                  { id: 'climate', label: t.servicesSection.filters.climate },
                  { id: 'interiors', label: t.servicesSection.filters.interiors },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={serviceFilter === tab.id}
                    type="button"
                    onClick={() => setServiceFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      serviceFilter === tab.id
                        ? 'bg-white dark:bg-[#1E312B] text-[#1E312B] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-neutral-400 hover:text-[#1E312B] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </RevealOnScroll>

            {/* Asymmetric Bento Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {filteredServices.map((srv, idx) => (
                <KineticServiceCard
                  key={srv.id}
                  service={srv}
                  lang={lang}
                  labels={{
                    btn3d: t.servicesSection.btn3d,
                    btnAi: t.servicesSection.btnAi,
                    btnSchedule: t.servicesSection.btnSchedule,
                  }}
                  spanClass={getBentoSpan(idx, filteredServices.length)}
                  onInspect3D={handleInspect3D}
                  onAskAi={(title) =>
                    handleAskAi(`Tell me about ${title}: inspection process, timelines, and pricing.`)
                  }
                  onBookService={(title) => handleOpenBooking(title)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 02: INTERACTIVE 3D ENGINEERING LAB */}
        <section
          id="studio-3d"
          style={{ backgroundColor: isDark ? '#0F1B17' : 'var(--theme-band-tint)' }}
          className="border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-2xl mb-8">
              <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-white/90 dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0] border border-neutral-200/80 dark:border-neutral-700/60">
                {t.studioSection.kicker}
              </span>
              <KineticHeadline
                key={`3d-hl-${lang}`}
                as="h2"
                isRtl={isRtl}
                text={t.studioSection.heading}
                className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
              />
              <p className="text-sm sm:text-base text-slate-600 dark:text-neutral-300 mt-3 leading-relaxed">
                {t.studioSection.subcopy}
              </p>
            </RevealOnScroll>

            {/* Keep WebGL OrbitControls viewport LTR for consistent pointer math */}
            <div dir="ltr">
              <ThreeStudio
                activeModel={activeModel}
                onSelectModel={setActiveModel}
                isDark={isDark}
                onAskAiAboutModel={(id) =>
                  handleAskAi(
                    `Explain the architecture, maintenance intervals, and installation specs for the ${id} system.`
                  )
                }
              />
            </div>
          </div>
        </section>

        {/* SECTION 03: INTERACTIVE FIELD SHOWCASE + LIFECYCLE */}
        <section
          id="video-reel"
          style={{ backgroundColor: isDark ? '#0B1210' : 'var(--theme-band-warm)' }}
          className="border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-2xl mb-8">
              <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-[#DDEFE6] dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0]">
                {t.showcaseSection.kicker}
              </span>
              <KineticHeadline
                key={`vid-hl-${lang}`}
                as="h2"
                isRtl={isRtl}
                text={t.showcaseSection.heading}
                className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
              />
              <p className="text-sm sm:text-base text-slate-600 dark:text-neutral-300 mt-3 leading-relaxed">
                {t.showcaseSection.subcopy}
              </p>
            </RevealOnScroll>

            <InteractiveVideoStudio lang={lang} onInspect3D={handleInspect3D} />

            {/* Animated Engineering Project Lifecycle Timeline */}
            <ProjectLifecycleTimeline
              lang={lang}
              kicker={t.showcaseSection.lifecycleKicker}
              heading={t.showcaseSection.lifecycleHeading}
              subcopy={t.showcaseSection.lifecycleSubcopy}
              onInspect3D={handleInspect3D}
            />

            {/* Adjacent Proof Metrics Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              {CASE_METRICS.map((cm) => (
                <div
                  key={cm.id}
                  className="rounded-2xl p-6 bg-white dark:bg-[#131F1B] border border-neutral-200 dark:border-neutral-800"
                >
                  <div className="font-display text-3xl font-bold text-[#0E6B53] dark:text-[#5FD1B0] tabular-nums">
                    {cm.metric}
                  </div>
                  <p className="text-sm font-semibold text-[#1E312B] dark:text-[#EDF3F0] mt-2">
                    {isRtl ? cm.claimUr : cm.claim}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-neutral-400 mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                    <span>{cm.project}</span>
                    <span aria-hidden="true">·</span>
                    <span>{cm.location}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 04: VERIFIED CUSTOMER REVIEWS */}
        <section
          id="reviews"
          className="bg-white dark:bg-[#0E1815] border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-2xl mb-8">
              <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-[#DDEFE6] dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0]">
                {t.reviewsSection.kicker}
              </span>
              <KineticHeadline
                key={`rev-hl-${lang}`}
                as="h2"
                isRtl={isRtl}
                text={t.reviewsSection.heading}
                className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
              />
              <p className="text-sm sm:text-base text-slate-600 dark:text-neutral-300 mt-3 leading-relaxed">
                {t.reviewsSection.subcopy}
              </p>
            </RevealOnScroll>

            <CustomerReviews
              lang={lang}
              labels={{
                avgLabel: t.reviewsSection.avgLabel,
                verifiedLabel: t.reviewsSection.verifiedLabel,
                writeBtn: t.reviewsSection.writeBtn,
                closeWriteBtn: t.reviewsSection.closeWriteBtn,
                submitBtn: t.reviewsSection.submitBtn,
              }}
            />
          </div>
        </section>

        {/* SECTION 05: ENGINEERING FAQ ACCORDION (BELOW REVIEWS) */}
        <section
          id="faq"
          style={{ backgroundColor: isDark ? '#0F1B17' : 'var(--theme-band-tint)' }}
          className="border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-2xl mb-8">
              <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-white/95 dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0] border border-neutral-200/80 dark:border-neutral-700/60">
                {t.faqSection.kicker}
              </span>
              <KineticHeadline
                key={`faq-hl-${lang}`}
                as="h2"
                isRtl={isRtl}
                text={t.faqSection.heading}
                className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
              />
              <p className="text-sm sm:text-base text-slate-600 dark:text-neutral-300 mt-3 leading-relaxed">
                {t.faqSection.subcopy}
              </p>
            </RevealOnScroll>

            <FaqAccordion
              lang={lang}
              onAskAi={(q) => handleAskAi(q)}
              onBookInspection={() => handleOpenBooking()}
            />
          </div>
        </section>

        {/* SECTION 06: PERSONALIZED AI RECOMMENDATIONS */}
        <section
          id="recommendations"
          style={{ backgroundColor: isDark ? '#0B1210' : 'var(--theme-band-warm)' }}
          className="border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-2xl mb-8">
              <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-[#FDF0D9] dark:bg-[#B67213]/20 text-[#9A5B0C] dark:text-[#F4A93C]">
                {t.recommendationsSection.kicker}
              </span>
              <KineticHeadline
                key={`rec-hl-${lang}`}
                as="h2"
                isRtl={isRtl}
                text={t.recommendationsSection.heading}
                className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
              />
              <p className="text-sm sm:text-base text-slate-600 dark:text-neutral-300 mt-3 leading-relaxed">
                {t.recommendationsSection.subcopy}
              </p>
            </RevealOnScroll>

            <RecommendationsEngine
              onInspect3D={handleInspect3D}
              onDiscussInAi={handleAskAi}
              onBookPackage={(title) => handleOpenBooking(title)}
            />
          </div>
        </section>

        {/* SECTION 07: DEDICATED QR TRACKING & VERIFICATION */}
        <section
          id="qr-tracking"
          style={{ backgroundColor: isDark ? '#0C1A15' : 'var(--theme-band-accent)' }}
          className="border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-2xl mb-8">
              <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-white/95 dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0] border border-neutral-200/80 dark:border-neutral-700/60">
                {t.qrSection.kicker}
              </span>
              <KineticHeadline
                key={`qr-hl-${lang}`}
                as="h2"
                isRtl={isRtl}
                text={t.qrSection.heading}
                className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
              />
              <p className="text-sm sm:text-base text-slate-600 dark:text-neutral-300 mt-3 leading-relaxed">
                {t.qrSection.subcopy}
              </p>
            </RevealOnScroll>

            <QrTrackingSection
              lang={lang}
              labels={{
                placeholder: t.qrSection.placeholder,
                btn: t.qrSection.btn,
                samplesLabel: t.qrSection.samplesLabel,
              }}
              initialTrackCode={trackedCode}
              refreshSignal={portalRefreshSignal}
              onOpenPortals={() => scrollToSection('portals')}
            />
          </div>
        </section>

        {/* SECTION 08: CLEAN SEPARATED ROLE PORTALS */}
        <section
          id="portals"
          className="bg-white dark:bg-[#0B1210] border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-2xl mb-8">
              <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-[#DDEFE6] dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0]">
                {t.portalsSection.kicker}
              </span>
              <KineticHeadline
                key={`prt-hl-${lang}`}
                as="h2"
                isRtl={isRtl}
                text={t.portalsSection.heading}
                className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
              />
              <p className="text-sm sm:text-base text-slate-600 dark:text-neutral-300 mt-3 leading-relaxed">
                {t.portalsSection.subcopy}
              </p>
            </RevealOnScroll>

            <RolePortals
              lang={lang}
              tabsLabels={t.portalsSection.tabs}
              onBookInspection={handleOpenBooking}
              onVerifyTrackingCode={handleTrackInPortal}
              refreshSignal={portalRefreshSignal}
              requestedTab={requestedPortalTab}
              requestedTabSignal={requestedPortalSignal}
            />
          </div>
        </section>

        {/* SECTION 09: GOOGLE MAPS REGIONAL OFFICE LOCATOR */}
        <section
          id="office-map"
          style={{ backgroundColor: isDark ? '#0F1A17' : 'var(--theme-band-tint)' }}
          className="border-b border-neutral-200/80 dark:border-neutral-800/80 transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-2xl mb-8">
              <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-white/95 dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0] border border-neutral-200/80 dark:border-neutral-700/60">
                {t.officeMap.kicker}
              </span>
              <KineticHeadline
                key={`map-hl-${lang}`}
                as="h2"
                isRtl={isRtl}
                text={t.officeMap.heading}
                className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
              />
              <p className="text-sm sm:text-base text-slate-600 dark:text-neutral-300 mt-3 leading-relaxed">
                {t.officeMap.subcopy}
              </p>
            </RevealOnScroll>

            <OfficeMapSection
              lang={lang}
              selectedOfficeId={selectedOfficeId}
              onSelectOffice={setSelectedOfficeId}
              onBookOfficeVisit={(topic) => handleOpenBooking(topic)}
              labels={t.officeMap}
            />
          </div>
        </section>

        {/* SECTION 10: SAHULAT AI TECHNICAL ADVISOR ("HOW CAN I HELP YOU?") */}
        <section
          id="ai-advisor"
          className="bg-white dark:bg-[#0B1210] transition-colors duration-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <RevealOnScroll className="max-w-2xl mb-8">
              <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-[#DDEFE6] dark:bg-[#0E6B53]/25 text-[#0E6B53] dark:text-[#5FD1B0]">
                {t.advisorSection.kicker}
              </span>
              <KineticHeadline
                key={`ai-hl-${lang}`}
                as="h2"
                isRtl={isRtl}
                text={t.advisorSection.heading}
                className="font-display text-3xl sm:text-4xl font-bold text-[#1E312B] dark:text-[#EDF3F0] mt-3"
              />
            </RevealOnScroll>

            <AiConciergeSection
              externalPrompt={queuedAiPrompt}
              onConsumeExternalPrompt={() => setQueuedAiPrompt(null)}
              onBookInspection={(topic) => handleOpenBooking(topic)}
              chatState={chatState}
            />
          </div>
        </section>
      </main>
      )}

      {/* CONTRASTING MULTI-COLUMN FOOTER WITH OFFICE & MAP LINKS */}
      <footer className="bg-[#182923] dark:bg-[#070D0B] text-neutral-200 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-9">
          {/* Col 1: Brand Signature & Overview */}
          <div className="lg:col-span-3 space-y-4">
            <a href="#top" aria-label="Back to top" className="inline-block">
              <BrandSignature size="lg" inverted subtitle={t.footer.tagline} />
            </a>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              {t.footer.description}
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-neutral-300">
              <ShieldCheck className="w-4 h-4 text-[#5FD1B0] shrink-0" aria-hidden="true" />
              <span>{t.footer.warrantyNote}</span>
            </div>
          </div>

          {/* Col 2: Platform Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              {t.footer.colPlatform}
            </h3>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li>
                <a href="#services" className="hover:text-[#5FD1B0] transition-colors">
                  {t.nav.services}
                </a>
              </li>
              <li>
                <a href="#studio-3d" className="hover:text-[#5FD1B0] transition-colors">
                  {t.nav.models3d}
                </a>
              </li>
              <li>
                <a href="#video-reel" className="hover:text-[#5FD1B0] transition-colors">
                  {t.nav.showcase}
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-[#5FD1B0] transition-colors">
                  {t.nav.reviews}
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#5FD1B0] transition-colors">
                  {t.nav.faq}
                </a>
              </li>
              <li>
                <a href="#qr-tracking" className="hover:text-[#5FD1B0] transition-colors">
                  {t.nav.qrTrack}
                </a>
              </li>
              <li>
                <a href="#portals" className="hover:text-[#5FD1B0] transition-colors">
                  {t.nav.portals}
                </a>
              </li>
              <li>
                <a href="#ai-advisor" className="hover:text-[#5FD1B0] transition-colors">
                  {t.nav.aiAdvisor}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Offices & Direct Google Maps Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              {t.footer.colOffices}
            </h3>
            <ul className="space-y-2.5 text-xs text-neutral-300">
              {SAHULAT_OFFICES.map((office) => (
                <li key={office.id}>
                  <button
                    type="button"
                    onClick={() => jumpToOfficeOnMap(office.id)}
                    className="group flex items-start gap-2 text-start hover:text-[#5FD1B0] transition-colors cursor-pointer"
                  >
                    <MapPin
                      className="w-3.5 h-3.5 text-[#5FD1B0] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block font-semibold text-white group-hover:text-[#5FD1B0]">
                        {isRtl ? office.nameUr : office.name}
                      </span>
                      <span className="block text-[11px] text-neutral-400">
                        {isRtl ? office.addressUr : office.address}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
              <li className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href="#office-map"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5FD1B0] hover:underline"
                >
                  <span>{t.footer.officeMapLink}</span>
                </a>
                <span aria-hidden="true" className="text-neutral-600">
                  ·
                </span>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${activeOfficeObj.position.lat},${activeOfficeObj.position.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#F4A93C] hover:underline"
                >
                  <span>{t.officeMap.directionsBtn}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Disciplines & Dispatch CTA */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              {t.footer.colDisciplines}
            </h3>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li>
                <button
                  type="button"
                  onClick={() => jumpToDiscipline('energy')}
                  className="hover:text-[#5FD1B0] cursor-pointer text-start"
                >
                  {t.servicesSection.filters.energy}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToDiscipline('climate')}
                  className="hover:text-[#5FD1B0] cursor-pointer text-start"
                >
                  {t.servicesSection.filters.climate}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToDiscipline('interiors')}
                  className="hover:text-[#5FD1B0] cursor-pointer text-start"
                >
                  {t.servicesSection.filters.interiors}
                </button>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => handleOpenBooking()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E6B53] hover:bg-[#0A4D3C] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>{t.nav.bookInspection}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </li>
            </ul>
          </div>

          {/* Col 5: Operations, Color Themes & Preferences */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              {t.footer.colOperations}
            </h3>
            <div className="flex items-start gap-2 text-xs text-neutral-300">
              <Clock className="w-4 h-4 text-[#5FD1B0] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t.footer.dispatchHours}</span>
            </div>

            {/* Color Palette Selector inside Footer */}
            <div className="pt-1 space-y-2">
              <span className="block text-[11px] font-medium text-neutral-400">
                {t.utility.themeLabel}: {t.utility.themes[colorTheme]}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {COLOR_THEME_SWATCHES.map((swatch) => {
                  const active = colorTheme === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setColorTheme(swatch.id)}
                      aria-label={`${t.utility.themeLabel}: ${t.utility.themes[swatch.id]}`}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#5FD1B0] bg-white/10 text-white'
                          : 'border-white/15 text-neutral-300 hover:border-white/40'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span>{t.utility.themes[swatch.id]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1.5 font-semibold text-[#5FD1B0] hover:underline cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.utility.langSwitch}</span>
              </button>
              <span aria-hidden="true" className="text-neutral-600">
                |
              </span>
              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                className="inline-flex items-center gap-1.5 font-medium text-white hover:text-[#5FD1B0] cursor-pointer"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{isDark ? t.footer.lightTheme : t.footer.darkTheme}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-400">
            <span>{t.footer.copyright}</span>
            <span className="font-mono">Lahore · Islamabad · Karachi · Rawalpindi</span>
          </div>
        </div>
      </footer>

      {/* Floating AI Quick-Launch Drawer */}
      <FloatingAiDrawer
        chatState={chatState}
        open={aiDrawerOpen}
        onToggle={setAiDrawerOpen}
      />

      {/* Inspection Booking Modal */}
      <BookingModal
        open={bookingOpen}
        initialService={bookingService}
        lang={lang}
        onBookingCreated={() => setPortalRefreshSignal((s) => s + 1)}
        onTrackInPortal={handleTrackInPortal}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}
