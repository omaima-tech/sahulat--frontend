import { useState } from "react";
import { Bell, Check, Menu, User, X } from "lucide-react";
import { UI_COPY } from "../lib/i18n";
function TopBar({
  user,
  language,
  currentRoute,
  notifications,
  unreadCount,
  onChangeLanguage,
  onOpenProfile,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onNavigateRoute,
  onOpenAuth,
  onLogout
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const copy = UI_COPY[language];
  const isUr = language === "ur";
  const navItems = [
    { label: isUr ? "\u0645\u0627\u0631\u06A9\u06CC\u0679 \u067E\u0644\u06CC\u0633" : "Marketplace", route: "/" },
    { label: copy.navCatalog, route: "/", sectionId: "services" },
    { label: copy.navQrTracker, route: "/track" },
    { label: isUr ? "\u06A9\u0633\u0679\u0645\u0631" : "Customer", route: "/dashboard/customer" },
    { label: isUr ? "\u067E\u0631\u0648\u0648\u0627\u0626\u06CC\u0688\u0631" : "Provider", route: "/dashboard/provider" },
    { label: isUr ? "\u0627\u06CC\u0688\u0645\u0646" : "Admin", route: "/dashboard/admin" }
  ];
  const handleNavClick = (route, sectionId) => {
    setMobileMenuOpen(false);
    setNotifOpen(false);
    onNavigateRoute(route, sectionId);
  };
  return <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-6 py-3.5">
        {
    /* Zone 1: Single-line brand wordmark */
  }
        <button
    type="button"
    onClick={() => handleNavClick("/")}
    className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
  >
          {isUr ? "\u0633\u06C1\u0648\u0644\u062A \xB7 Sahulat" : "Sahulat"}
        </button>

        {
    /* Zone 2: Clean single-line navigation links */
  }
        <nav
    aria-label="Primary navigation"
    className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
  >
          {navItems.map((item) => {
    const isActive = !item.sectionId && (item.route === "/track" ? currentRoute === "/track" || currentRoute.startsWith("/track/") : currentRoute === item.route);
    return <button
      key={item.label}
      type="button"
      onClick={() => handleNavClick(item.route, item.sectionId)}
      className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${isActive ? "font-semibold text-teal-800" : ""}`}
    >
                <span>{item.label}</span>
                {isActive && <span
      aria-hidden="true"
      className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-teal-800"
    />}
              </button>;
  })}
        </nav>

        {
    /* Zone 3: Language Toggle + Profile + Notifications + Auth */
  }
        <div className="relative flex items-center gap-2.5 shrink-0">
          {
    /* Bilingual EN | اردو Toggle */
  }
          <div
    role="group"
    aria-label="Language switcher"
    className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs"
  >
            <button
    type="button"
    onClick={() => onChangeLanguage("en")}
    className={`rounded-md px-2 py-1 font-medium transition-colors whitespace-nowrap ${language === "en" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
  >
              EN
            </button>
            <button
    type="button"
    onClick={() => onChangeLanguage("ur")}
    className={`rounded-md px-2 py-1 font-medium transition-colors whitespace-nowrap ${language === "ur" ? "bg-white text-teal-900 shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
  >
              اردو
            </button>
          </div>

          {user && <>
              <button
    type="button"
    onClick={onOpenProfile}
    aria-label="Open profile and cloud documents"
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
  >
                <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-teal-50 text-teal-800">
                  {user.avatarUrl ? <img
    src={user.avatarUrl}
    alt={user.name}
    className="h-full w-full object-cover"
  /> : <User className="h-3.5 w-3.5" />}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">{copy.navProfile}</span>
              </button>

              <div className="relative">
                <button
    type="button"
    onClick={() => setNotifOpen((prev) => !prev)}
    aria-label={`Notifications (${unreadCount} unread)`}
    className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
  >
                  <Bell className="h-4 w-4 text-slate-700" />
                  {unreadCount > 0 && <span className="rounded bg-teal-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white tabular-nums leading-none">
                      {unreadCount}
                    </span>}
                </button>

                {notifOpen && <div
    role="region"
    aria-label="Notifications inbox"
    className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96"
  >
                    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                      <div>
                        <p className="font-display text-sm font-semibold text-slate-900">
                          {isUr ? "\u0627\u0637\u0644\u0627\u0639\u0627\u062A" : "Notifications"}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {unreadCount} {isUr ? "\u0646\u0626\u06CC" : "unread"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {unreadCount > 0 && <button
    type="button"
    onClick={onMarkAllNotificationsRead}
    className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800 hover:underline"
  >
                            <Check className="h-3 w-3" />
                            <span>{isUr ? "\u0633\u0628 \u067E\u0691\u06BE\u06CC \u06AF\u0626\u06CC\u06BA" : "Mark all read"}</span>
                          </button>}
                        <button
    type="button"
    onClick={() => setNotifOpen(false)}
    aria-label="Close notifications"
    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
  >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                      {notifications.length === 0 ? <div className="p-6 text-center text-xs text-slate-500">
                          {isUr ? "\u0627\u0628\u06BE\u06CC \u06A9\u0648\u0626\u06CC \u0627\u0637\u0644\u0627\u0639 \u0646\u06C1\u06CC\u06BA\u06D4 \u0644\u0627\u0626\u06CC\u0648 \u0627\u067E \u0688\u06CC\u0679\u0633 \u06CC\u06C1\u0627\u06BA \u0646\u0638\u0631 \u0622\u0626\u06CC\u06BA \u06AF\u06CC\u06D4" : "No notifications yet. Live status updates and job alerts appear here."}
                        </div> : notifications.map((n) => <div
    key={n._id}
    className={`px-4 py-3 text-xs ${n.read ? "bg-white" : "bg-teal-50/45"}`}
  >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-slate-900">{n.title}</p>
                              {!n.read && <button
    type="button"
    onClick={() => onMarkNotificationRead(n._id)}
    className="shrink-0 text-[11px] font-semibold text-teal-800 hover:underline"
  >
                                  {isUr ? "\u067E\u0691\u06BE\u0627 \u06AF\u06CC\u0627" : "Mark read"}
                                </button>}
                            </div>
                            <p className="mt-1 leading-relaxed text-slate-600">{n.message}</p>
                            <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                              <span className="font-mono tabular-nums">
                                {new Date(n.createdAt).toLocaleString()}
                              </span>
                              {n.bookingCode && <button
    type="button"
    onClick={() => {
      if (!n.read) onMarkNotificationRead(n._id);
      setNotifOpen(false);
      onNavigateRoute(`/dashboard/${user.role}`);
    }}
    className="font-semibold text-teal-800 hover:underline"
  >
                                  {copy.navDashboard} →
                                </button>}
                            </div>
                          </div>)}
                    </div>
                  </div>}
              </div>
            </>}

          {user ? <button
    type="button"
    onClick={() => {
      setNotifOpen(false);
      onLogout();
    }}
    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
  >
              {copy.navSignOut}
            </button> : <button
    type="button"
    onClick={() => onOpenAuth("login")}
    className="rounded-lg bg-teal-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
  >
              {copy.navSignIn}
            </button>}

          <button
    type="button"
    onClick={() => setMobileMenuOpen((v) => !v)}
    aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
    className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 md:hidden"
  >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {
    /* Mobile collapsible navigation drawer */
  }
      {mobileMenuOpen && <nav
    aria-label="Mobile navigation"
    className="border-t border-slate-200 bg-white px-6 py-3 md:hidden"
  >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
    const isActive = !item.sectionId && currentRoute === item.route;
    return <button
      key={item.label}
      type="button"
      onClick={() => handleNavClick(item.route, item.sectionId)}
      className={`rounded-lg px-3 py-2 text-left text-sm font-medium ${isActive ? "bg-teal-50 text-teal-900" : "text-slate-700 hover:bg-slate-50"}`}
    >
                  {item.label}
                </button>;
  })}
            {user && <button
    type="button"
    onClick={() => {
      setMobileMenuOpen(false);
      onOpenProfile();
    }}
    className="rounded-lg px-3 py-2 text-left text-sm font-medium text-teal-800 hover:bg-teal-50"
  >
                {copy.navProfile}
              </button>}
          </div>
        </nav>}
    </header>;
}
export {
  TopBar
};
