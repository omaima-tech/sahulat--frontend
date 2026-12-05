import { useCallback, useEffect, useState } from "react";
import { AdminWorkspace } from "./components/AdminWorkspace";
import { AiPersonalAssistant } from "./components/AiPersonalAssistant";
import { AuthModal } from "./components/AuthModal";
import { BookingModal } from "./components/BookingModal";
import { BookingReceiptModal } from "./components/BookingReceiptModal";
import { CustomerWorkspace } from "./components/CustomerWorkspace";
import { DashboardAccessGate } from "./components/DashboardAccessGate";
import { EncryptedChatDrawer } from "./components/EncryptedChatDrawer";
import { Footer } from "./components/Footer";
import { MarketplaceLanding } from "./components/MarketplaceLanding";
import { ProviderWorkspace } from "./components/ProviderWorkspace";
import { PublicTrackingPage } from "./components/PublicTrackingPage";
import { TopBar } from "./components/TopBar";
import { UserProfileSettingsModal } from "./components/UserProfileSettingsModal";
import { api, setAuthToken } from "./lib/api";
import { ensureDeviceKeyPair } from "./lib/crypto";
import { useRealtime } from "./lib/useRealtime";
function parseRoute(pathname) {
  if (pathname === "/dashboard/customer") return "/dashboard/customer";
  if (pathname === "/dashboard/provider") return "/dashboard/provider";
  if (pathname === "/dashboard/admin") return "/dashboard/admin";
  if (pathname === "/track") return "/track";
  if (pathname.startsWith("/track/")) {
    const rawCode = pathname.slice("/track/".length).split("/")[0];
    if (rawCode) {
      try {
        return `/track/${decodeURIComponent(rawCode)}`;
      } catch {
        return `/track/${rawCode}`;
      }
    }
    return "/track";
  }
  return "/";
}
const ROUTE_ROLE_MAP = {
  "/dashboard/customer": "customer",
  "/dashboard/provider": "provider",
  "/dashboard/admin": "admin"
};
function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [currentRoute, setCurrentRoute] = useState(
    () => parseRoute(window.location.pathname)
  );
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [reviewReport, setReviewReport] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState("login");
  const [authInitialRole, setAuthInitialRole] = useState("customer");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [queuedAssistantPrompt, setQueuedAssistantPrompt] = useState(null);
  const [bookingService, setBookingService] = useState(null);
  const [bookingProviderId, setBookingProviderId] = useState(void 0);
  const [pendingServiceAfterAuth, setPendingServiceAfterAuth] = useState(null);
  const [chatBooking, setChatBooking] = useState(null);
  const [receiptBooking, setReceiptBooking] = useState(null);
  const [incomingMessages, setIncomingMessages] = useState([]);
  const [adminRealtimeTick, setAdminRealtimeTick] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [language, setLanguage] = useState(() => {
    try {
      const saved = window.localStorage.getItem("sahulat_lang");
      return saved === "ur" ? "ur" : "en";
    } catch {
      return "en";
    }
  });
  const handleChangeLanguage = useCallback(
    (nextLang) => {
      setLanguage(nextLang);
      try {
        window.localStorage.setItem("sahulat_lang", nextLang);
      } catch {
      }
      if (token && user) {
        api.updateMyProfile({ preferredLanguage: nextLang }).then((res) => setUser(res.user)).catch(() => {
        });
      }
    },
    [token, user]
  );
  const navigateRoute = useCallback(
    (route, sectionId, categoryFilter) => {
      if (categoryFilter) {
        setSelectedCategory(categoryFilter);
      }
      if (window.location.pathname !== route) {
        window.history.pushState({}, "", route);
      }
      setCurrentRoute(route);
      if (sectionId) {
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    []
  );
  useEffect(() => {
    const onPopState = () => {
      setCurrentRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  const loadCatalog = useCallback(async () => {
    try {
      const [svcRes, prvRes, revRes] = await Promise.all([
        api.listServices(),
        api.listProviders(),
        api.getReviewReport()
      ]);
      setServices(svcRes.services);
      setProviders(prvRes.providers);
      setReviewReport(revRes.report);
    } catch {
    }
  }, []);
  const loadUserBookings = useCallback(async () => {
    if (!token || !user || user.role === "admin") return;
    setBookingsLoading(true);
    try {
      const res = await api.listBookings();
      setBookings(res.bookings);
    } catch {
    } finally {
      setBookingsLoading(false);
    }
  }, [token, user]);
  const loadNotifications = useCallback(async () => {
    if (!token || !user) return;
    try {
      const res = await api.listNotifications();
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {
    }
  }, [token, user]);
  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);
  useEffect(() => {
    if (token && user) {
      loadNotifications();
      if (user.role !== "admin") {
        loadUserBookings();
      }
    }
  }, [token, user, loadUserBookings, loadNotifications]);
  const handleRealtimeEvent = useCallback(
    (evt) => {
      if (evt.type === "booking:created" || evt.type === "booking:updated") {
        setBookings((prev) => {
          const exists = prev.some((b) => b._id === evt.booking._id);
          if (exists) {
            return prev.map((b) => b._id === evt.booking._id ? evt.booking : b);
          }
          return [evt.booking, ...prev];
        });
        setChatBooking((prev) => prev && prev._id === evt.booking._id ? evt.booking : prev);
        setReceiptBooking((prev) => prev && prev._id === evt.booking._id ? evt.booking : prev);
        setAdminRealtimeTick((t) => t + 1);
        if (evt.booking.review) {
          loadCatalog();
        }
      } else if (evt.type === "message:created") {
        setIncomingMessages((prev) => {
          if (prev.some((m) => m._id === evt.message._id)) return prev;
          return [...prev.slice(-80), evt.message];
        });
      } else if (evt.type === "provider:updated") {
        loadCatalog();
        setUser((prev) => prev && prev.id === evt.provider.id ? evt.provider : prev);
        setAdminRealtimeTick((t) => t + 1);
      } else if (evt.type === "service:updated") {
        loadCatalog();
        setAdminRealtimeTick((t) => t + 1);
      } else if (evt.type === "notification:created") {
        setNotifications((prev) => {
          if (prev.some((n) => n._id === evt.notification._id)) return prev;
          if (!evt.notification.read) {
            setUnreadCount((c) => c + 1);
          }
          return [evt.notification, ...prev].slice(0, 60);
        });
      } else if (evt.type === "notifications:read") {
        setUnreadCount(evt.unreadCount);
        setNotifications(
          (prev) => prev.map(
            (n) => evt.readId === "all" || n._id === evt.readId ? { ...n, read: true } : n
          )
        );
      }
    },
    [loadCatalog]
  );
  const handleFallbackPoll = useCallback(() => {
    loadCatalog();
    loadUserBookings();
    loadNotifications();
    if (user?.role === "admin") {
      setAdminRealtimeTick((t) => t + 1);
    }
  }, [loadCatalog, loadUserBookings, loadNotifications, user]);
  const { onlineUserIds } = useRealtime(token, handleRealtimeEvent, handleFallbackPoll);
  const handleMarkNotificationRead = useCallback(async (id) => {
    try {
      const res = await api.markNotificationRead(id);
      setNotifications(
        (prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n)
      );
      setUnreadCount(res.unreadCount);
    } catch {
    }
  }, []);
  const handleMarkAllNotificationsRead = useCallback(async () => {
    try {
      const res = await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(res.unreadCount);
    } catch {
    }
  }, []);
  const handleAuthenticated = async (newToken, authedUser) => {
    setAuthToken(newToken);
    setToken(newToken);
    setUser(authedUser);
    if (authedUser.preferredLanguage === "ur" || authedUser.preferredLanguage === "en") {
      setLanguage(authedUser.preferredLanguage);
      try {
        window.localStorage.setItem("sahulat_lang", authedUser.preferredLanguage);
      } catch {
      }
    }
    navigateRoute(`/dashboard/${authedUser.role}`);
    try {
      const keyPair = await ensureDeviceKeyPair(authedUser.email);
      if (authedUser.keyFingerprint !== keyPair.fingerprint) {
        const synced = await api.publishPublicKey(keyPair.publicKeyJwk);
        setUser(synced.user);
      }
    } catch {
    }
    if (pendingServiceAfterAuth && authedUser.role === "customer") {
      setBookingService(pendingServiceAfterAuth.service);
      setBookingProviderId(pendingServiceAfterAuth.providerId);
      setPendingServiceAfterAuth(null);
    } else {
      setPendingServiceAfterAuth(null);
    }
  };
  const handleLogout = () => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setBookings([]);
    setNotifications([]);
    setUnreadCount(0);
    setChatBooking(null);
    setReceiptBooking(null);
    setIncomingMessages([]);
  };
  const handleBookService = (service, providerId) => {
    if (!user) {
      setPendingServiceAfterAuth({ service, providerId });
      setAuthInitialTab("register");
      setAuthModalOpen(true);
      return;
    }
    if (user.role !== "customer") {
      navigateRoute(`/dashboard/${user.role}`);
      return;
    }
    setBookingService(service);
    setBookingProviderId(providerId);
  };
  const handleBookingUpdated = (booking) => {
    setBookings((prev) => {
      const exists = prev.some((b) => b._id === booking._id);
      if (exists) {
        return prev.map((b) => b._id === booking._id ? booking : b);
      }
      return [booking, ...prev];
    });
    setReceiptBooking((prev) => prev && prev._id === booking._id ? booking : prev);
  };
  const handleBookingBooked = (booking) => {
    handleBookingUpdated(booking);
    navigateRoute("/dashboard/customer");
  };
  const handleAssistantAction = useCallback(
    (action) => {
      if (action.type === "open_login") {
        setAuthInitialTab("login");
        setAuthModalOpen(true);
      } else if (action.type === "open_register_customer") {
        setAuthInitialRole("customer");
        setAuthInitialTab("register");
        setAuthModalOpen(true);
      } else if (action.type === "open_register_provider") {
        setAuthInitialRole("provider");
        setAuthInitialTab("register");
        setAuthModalOpen(true);
      } else if (action.type === "open_admin_setup") {
        setAuthInitialTab("admin");
        setAuthModalOpen(true);
      } else if (action.type === "open_booking") {
        const svc = services.find((s) => s._id === action.serviceId) ?? services[0];
        if (svc) {
          handleBookService(svc);
        } else {
          navigateRoute("/", "services");
        }
      } else if (action.type === "navigate_track") {
        if (action.bookingCode) {
          navigateRoute(`/track/${encodeURIComponent(action.bookingCode)}`);
        } else {
          navigateRoute("/track");
        }
      } else if (action.type === "navigate_dashboard") {
        if (user) {
          navigateRoute(`/dashboard/${user.role}`);
        } else {
          setAuthInitialTab("login");
          setAuthModalOpen(true);
        }
      } else if (action.type === "scroll_section") {
        navigateRoute("/", action.sectionId || "services");
      }
    },
    [services, user, navigateRoute]
  );
  const requiredRoleForRoute = ROUTE_ROLE_MAP[currentRoute];
  const isTrackRoute = currentRoute === "/track" || currentRoute.startsWith("/track/");
  const trackCode = currentRoute.startsWith("/track/") ? currentRoute.slice("/track/".length) : "";
  const receiptProviderVerified = Boolean(
    receiptBooking?.providerId && (providers.some((p) => p.id === receiptBooking.providerId && p.verified) || user?.role === "provider" && user.id === receiptBooking.providerId && user.verified)
  );
  const renderPage = () => {
    if (isTrackRoute) {
      return <PublicTrackingPage
        initialCode={trackCode}
        onNavigateHome={() => navigateRoute("/")}
        onNavigateCode={(code) => navigateRoute(`/track/${encodeURIComponent(code)}`)}
      />;
    }
    if (currentRoute === "/") {
      return <MarketplaceLanding
        services={services}
        providers={providers}
        reviewReport={reviewReport}
        user={user}
        language={language}
        bookings={bookings}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onBookService={handleBookService}
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenAuth={(tab = "login") => {
          setAuthInitialTab(tab);
          setAuthModalOpen(true);
        }}
        onNavigateRoute={navigateRoute}
      />;
    }
    if (requiredRoleForRoute && (!user || user.role !== requiredRoleForRoute)) {
      return <DashboardAccessGate
        targetRole={requiredRoleForRoute}
        currentUser={user}
        onAuthenticated={handleAuthenticated}
        onNavigateRoute={navigateRoute}
        onLogout={handleLogout}
      />;
    }
    if (currentRoute === "/dashboard/customer" && user) {
      return <CustomerWorkspace
        user={user}
        language={language}
        bookings={bookings}
        services={services}
        providers={providers}
        notifications={notifications}
        loading={bookingsLoading}
        onOpenBookingModal={(svc) => handleBookService(svc)}
        onOpenChat={setChatBooking}
        onOpenReceipt={setReceiptBooking}
        onOpenProfile={() => setProfileModalOpen(true)}
        onMarkNotificationRead={handleMarkNotificationRead}
        onBookingUpdated={handleBookingUpdated}
        onBrowseMarketplace={() => navigateRoute("/")}
      />;
    }
    if (currentRoute === "/dashboard/provider" && user) {
      return <ProviderWorkspace
        user={user}
        language={language}
        bookings={bookings}
        notifications={notifications}
        loading={bookingsLoading}
        onOpenChat={setChatBooking}
        onOpenReceipt={setReceiptBooking}
        onOpenProfile={() => setProfileModalOpen(true)}
        onMarkNotificationRead={handleMarkNotificationRead}
        onBookingUpdated={handleBookingUpdated}
        onUserUpdated={setUser}
      />;
    }
    if (currentRoute === "/dashboard/admin" && user) {
      return <AdminWorkspace
        currentUser={user}
        realtimeTick={adminRealtimeTick}
        onServicesChanged={loadCatalog}
        onProvidersChanged={loadCatalog}
        onOpenReceipt={setReceiptBooking}
      />;
    }
    return null;
  };
  return <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <TopBar
    user={user}
    language={language}
    currentRoute={currentRoute}
    notifications={notifications}
    unreadCount={unreadCount}
    onChangeLanguage={handleChangeLanguage}
    onOpenProfile={() => setProfileModalOpen(true)}
    onMarkNotificationRead={handleMarkNotificationRead}
    onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
    onNavigateRoute={navigateRoute}
    onOpenAuth={(tab = "login") => {
      setAuthInitialTab(tab);
      setAuthModalOpen(true);
    }}
    onLogout={handleLogout}
  />

      <div className="flex-1">{renderPage()}</div>

      <Footer
    user={user}
    language={language}
    onNavigateRoute={navigateRoute}
    onOpenAuth={(tab = "login") => {
      setAuthInitialTab(tab);
      setAuthModalOpen(true);
    }}
  />

      <AuthModal
    open={authModalOpen}
    language={language}
    initialTab={authInitialTab}
    initialRegisterRole={authInitialRole}
    onClose={() => setAuthModalOpen(false)}
    onAuthenticated={handleAuthenticated}
    onRequestAiHelp={(prompt) => {
      setAssistantOpen(true);
      setQueuedAssistantPrompt({ id: Date.now(), text: prompt });
    }}
  />

      <BookingModal
    open={Boolean(bookingService)}
    language={language}
    service={bookingService}
    providers={providers}
    initialProviderId={bookingProviderId}
    onClose={() => {
      setBookingService(null);
      setBookingProviderId(void 0);
    }}
    onBooked={handleBookingBooked}
  />

      <BookingReceiptModal
    booking={receiptBooking}
    providerVerified={receiptProviderVerified}
    onClose={() => setReceiptBooking(null)}
    onOpenPublicTrack={(code) => navigateRoute(`/track/${encodeURIComponent(code)}`)}
  />

      {user && <UserProfileSettingsModal
    open={profileModalOpen}
    user={user}
    language={language}
    onChangeLanguage={handleChangeLanguage}
    onUserUpdated={setUser}
    onClose={() => setProfileModalOpen(false)}
  />}

      {user && <EncryptedChatDrawer
    booking={chatBooking}
    currentUser={user}
    onlineUserIds={onlineUserIds}
    incomingMessages={incomingMessages}
    onClose={() => setChatBooking(null)}
  />}

      <AiPersonalAssistant
    open={assistantOpen}
    onOpenChange={setAssistantOpen}
    user={user}
    language={language}
    currentRoute={currentRoute}
    queuedPrompt={queuedAssistantPrompt}
    onExecuteAction={handleAssistantAction}
  />
    </div>;
}
export {
  App as default
};
