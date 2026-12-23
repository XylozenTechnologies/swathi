import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useUser, useClerk } from "@/lib/auth";
import {
  LayoutDashboard, ClipboardCheck, TrendingUp,
  Sparkles, Settings, LogOut, Sun, Moon, Plus, Utensils, Activity, FlaskConical, Calendar, FileText, BedDouble, Flame,
  MoreHorizontal, X, ChevronRight, Brain, Star, Building2, Briefcase, Bell, Crown,
} from "lucide-react";
import { useListNotifications } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/context/theme";
import { useTenant } from "@/context/tenant";

const navItems = [
  { name: "Dashboard",       href: "/dashboard",       icon: LayoutDashboard },
  { name: "Check-in",        href: "/checkin",         icon: ClipboardCheck  },
  { name: "AI Coach",        href: "/coach",           icon: Sparkles        },
  { name: "Predictions",     href: "/predictions",     icon: Brain           },
  { name: "Timeline",        href: "/timeline",        icon: Calendar        },
  { name: "Sleep",           href: "/sleep",           icon: BedDouble       },
  { name: "Habits",          href: "/habits",          icon: Flame           },
  { name: "Food Log",        href: "/food",            icon: Utensils        },
  { name: "Symptoms",        href: "/symptoms",        icon: Activity        },
  { name: "Correlations",    href: "/correlations",    icon: FlaskConical    },
  { name: "Reports",         href: "/reports",         icon: FileText        },
  { name: "Analytics",       href: "/analytics",       icon: TrendingUp      },
  { name: "Recommendations", href: "/recommendations", icon: Sparkles        },
  { name: "Pricing",         href: "/pricing",         icon: Star            },
  { name: "Notifications",   href: "/notifications",   icon: Bell            },
  { name: "Business",        href: "/business",        icon: Briefcase       },
  { name: "Admin Panel",     href: "/admin",           icon: Building2       },
  { name: "Super Admin",     href: "/superadmin",      icon: Crown           },
  { name: "Settings",        href: "/settings",        icon: Settings        },
];

const mobileNavItems = [
  { name: "Home",     href: "/dashboard", icon: LayoutDashboard },
  { name: "Check-in", href: "/checkin",   icon: ClipboardCheck  },
  { name: "Food",     href: "/food",      icon: Utensils        },
  { name: "Symptoms", href: "/symptoms",  icon: Activity        },
];

const mobileMoreItems = navItems.filter(
  (n) => !mobileNavItems.some((m) => m.href === n.href)
);

function getInitials(name?: string | null) {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function Logo() {
  const { branding, dashboardName } = useTenant();
  if (branding?.logoUrl) {
    return (
      <div className="flex items-center gap-2.5">
        <img src={branding.logoUrl} alt={dashboardName} className="h-8 w-auto max-w-[120px] object-contain" />
        <span className="text-lg font-bold truncate max-w-[120px]" style={{ color: "var(--brand-primary, #6366f1)" }}>
          {dashboardName}
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md shadow-emerald-500/25 shrink-0">
        <svg width="18" height="18" viewBox="0 0 40 40" fill="none">
          <path d="M12 20C12 15.5817 15.5817 12 20 12C24.4183 12 28 15.5817 28 20" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <circle cx="20" cy="20" r="3" fill="white"/>
          <path d="M14 26C15.5 24 18 24 20 26C22 28 24.5 28 26 26" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
      </div>
      <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300 tracking-tight">
        {dashboardName}
      </span>
    </div>
  );
}

function NotificationBellSidebar() {
  const [location] = useLocation();
  const { data } = useListNotifications();
  const unread = data?.unreadCount ?? 0;
  const isActive = location === "/notifications";

  return (
    <Link href="/notifications">
      <div className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
        isActive ? "text-primary" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
      }`}>
        {isActive && (
          <motion.div
            layoutId="sidebarActive"
            className="absolute inset-0 bg-primary/10 rounded-xl"
            transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
          />
        )}
        <div className="relative">
          <Bell className="h-4 w-4 shrink-0" />
          {unread > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[14px] h-3.5 px-0.5 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </div>
        <span className="relative">Notifications</span>
        {unread > 0 && (
          <span className="ml-auto relative px-1.5 py-0.5 text-[10px] font-bold bg-red-500/15 text-red-400 rounded-full">
            {unread}
          </span>
        )}
      </div>
    </Link>
  );
}

export function Sidebar() {
  const [location] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="px-5 pt-6 pb-4">
        <Logo />
      </div>

      {/* Log Today CTA */}
      <div className="px-4 mb-4">
        <Link href="/checkin">
          <Button className="w-full h-9 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold text-sm shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all group">
            <Plus className="mr-1.5 h-4 w-4 group-hover:rotate-90 transition-transform duration-300" />
            Log Today
          </Button>
        </Link>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div className="relative">
                {isActive && (
                  <motion.div
                    layoutId="sidebarActive"
                    className="absolute inset-0 bg-primary/10 rounded-xl"
                    transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                  />
                )}
                <div className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.name}
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Notifications link */}
      <div className="px-4 pb-2">
        <NotificationBellSidebar />
      </div>

      {/* Bottom section */}
      <div className="px-4 py-4 border-t border-border/50 space-y-3">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? (
            <><Sun className="h-4 w-4" />Light mode</>
          ) : (
            <><Moon className="h-4 w-4" />Dark mode</>
          )}
        </button>

        {/* User section */}
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8 border border-primary/20 shrink-0">
            <AvatarImage src={user?.imageUrl} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {getInitials(user?.fullName || user?.firstName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col flex-1 overflow-hidden min-w-0">
            <span className="text-sm font-medium text-foreground truncate leading-tight">
              {user?.fullName || user?.firstName || "Wellness Seeker"}
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {user?.primaryEmailAddress?.emailAddress}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => signOut()}
            className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Mobile "More" Sheet ───────────────────────────────────────────────────────
function MobileMoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();
  const { theme, toggleTheme } = useTheme();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />
          {/* Sheet */}
          <motion.div
            key="sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 lg:hidden rounded-t-2xl bg-card border-t border-border overflow-hidden"
            style={{ maxHeight: "82vh" }}
          >
            {/* Handle + header */}
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-border/50">
              <div className="flex items-center gap-2.5">
                <Logo />
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Nav list */}
            <div className="overflow-y-auto pb-8" style={{ maxHeight: "calc(82vh - 130px)" }}>
              <div className="px-3 py-3 space-y-0.5">
                {mobileMoreItems.map((item) => {
                  const isActive = location === item.href;
                  return (
                    <Link key={item.name} href={item.href}>
                      <div
                        onClick={onClose}
                        className={`flex items-center justify-between px-4 py-3.5 rounded-xl transition-colors cursor-pointer ${
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-foreground hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                            style={{ backgroundColor: isActive ? "hsl(152 69% 45% / 0.15)" : "hsl(217.2 32.6% 17.5%)" }}
                          >
                            <item.icon className={`h-4 w-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                          </div>
                          <span className="text-sm font-medium">{item.name}</span>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Footer actions */}
              <div className="mx-3 mt-2 pt-3 border-t border-border/50 space-y-1">
                <button
                  onClick={() => { toggleTheme(); }}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                >
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                </button>
                <button
                  onClick={() => signOut()}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>

            {/* User row */}
            <div className="absolute bottom-0 left-0 right-0 px-5 py-3 border-t border-border/50 bg-card flex items-center gap-3">
              <Avatar className="h-8 w-8 border border-primary/20 shrink-0">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                  {getInitials(user?.fullName || user?.firstName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col flex-1 overflow-hidden min-w-0">
                <span className="text-sm font-medium text-foreground truncate leading-tight">
                  {user?.fullName || user?.firstName || "Wellness Seeker"}
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  {user?.primaryEmailAddress?.emailAddress}
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function MobileBottomNav() {
  const [location] = useLocation();
  const [showMore, setShowMore] = useState(false);

  const isMoreActive = mobileMoreItems.some(i => i.href === location);

  return (
    <>
      <MobileMoreSheet open={showMore} onClose={() => setShowMore(false)} />

      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden">
        <div className="bg-card/95 backdrop-blur-xl border-t border-border px-1 pb-[env(safe-area-inset-bottom,4px)]">
          <div className="flex items-center justify-around">
            {mobileNavItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.name} href={item.href}>
                  <div className="relative flex flex-col items-center gap-0.5 px-3 py-3 min-w-[60px]">
                    {isActive && (
                      <motion.div
                        layoutId="mobileActive"
                        className="absolute inset-0 bg-primary/10 rounded-xl"
                        transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                      />
                    )}
                    <item.icon
                      className={`relative h-[22px] w-[22px] transition-colors ${
                        isActive ? "text-primary" : "text-muted-foreground"
                      }`}
                    />
                    <span
                      className={`relative text-[10px] font-medium transition-colors ${
                        isActive ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {item.name}
                    </span>
                  </div>
                </Link>
              );
            })}

            {/* More button */}
            <button
              onClick={() => setShowMore(true)}
              className="relative flex flex-col items-center gap-0.5 px-3 py-3 min-w-[60px]"
            >
              {isMoreActive && (
                <motion.div
                  layoutId="mobileActive"
                  className="absolute inset-0 bg-primary/10 rounded-xl"
                  transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                />
              )}
              <MoreHorizontal
                className={`relative h-[22px] w-[22px] transition-colors ${
                  isMoreActive ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`relative text-[10px] font-medium transition-colors ${
                  isMoreActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                More
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export function MobileTopBar() {
  const { user } = useUser();
  const [location] = useLocation();
  const currentPage = navItems.find((n) => n.href === location);
  const { data: notifData } = useListNotifications();
  const unread = notifData?.unreadCount ?? 0;

  return (
    <div className="sticky top-0 z-40 flex items-center gap-3 bg-card/90 backdrop-blur-xl border-b border-border px-4 py-3 lg:hidden">
      <Link href="/dashboard">
        <Logo />
      </Link>
      <div className="flex-1 flex justify-center">
        {currentPage && (
          <span className="text-sm font-semibold text-foreground">{currentPage.name}</span>
        )}
      </div>
      <Link href="/notifications">
        <div className="relative flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/5 transition-colors">
          <Bell className="h-4 w-4 text-muted-foreground" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </div>
      </Link>
      <Link href="/checkin">
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold text-xs rounded-lg transition-colors">
          <Plus className="h-3.5 w-3.5" />
          Log
        </div>
      </Link>
    </div>
  );
}

export function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex grow flex-col overflow-y-auto bg-sidebar border-r border-sidebar-border">
          <Sidebar />
        </div>
      </div>

      {/* Mobile top bar */}
      <MobileTopBar />

      {/* Main content */}
      <main className="lg:pl-64 min-h-screen">
        <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-10 max-w-7xl mx-auto pb-28 lg:pb-10">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <MobileBottomNav />
    </div>
  );
}
