import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell, BellOff, Zap, Droplets, Sparkles, Brain, Moon, Battery,
  Check, CheckCheck, Trash2, RefreshCw, Settings2, ChevronRight,
  Activity, X, Info, AlertTriangle, AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useListNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  useDeleteNotification,
  useClearAllNotifications,
  useEvaluateNotifications,
  useGetNotificationPreferences,
  useUpdateNotificationPreferences,
  getListNotificationsQueryKey,
  getGetNotificationPreferencesQueryKey,
} from "@workspace/api-client-react";
import type { AppNotification, NotificationPreferences } from "@workspace/api-client-react";

// ── Category config ──────────────────────────────────────────────────────────

const categoryConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; label: string; color: string; bg: string }> = {
  gut:        { icon: Activity,  label: "Gut Health",    color: "text-emerald-400",  bg: "bg-emerald-500/10" },
  hydration:  { icon: Droplets,  label: "Hydration",     color: "text-blue-400",     bg: "bg-blue-500/10"    },
  acne:       { icon: Sparkles,  label: "Skin",          color: "text-pink-400",     bg: "bg-pink-500/10"    },
  stress:     { icon: Brain,     label: "Stress",        color: "text-orange-400",   bg: "bg-orange-500/10"  },
  sleep:      { icon: Moon,      label: "Sleep",         color: "text-violet-400",   bg: "bg-violet-500/10"  },
  fatigue:    { icon: Battery,   label: "Fatigue",       color: "text-yellow-400",   bg: "bg-yellow-500/10"  },
  energy:     { icon: Zap,       label: "Energy",        color: "text-cyan-400",     bg: "bg-cyan-500/10"    },
  system:     { icon: Bell,      label: "System",        color: "text-gray-400",     bg: "bg-gray-500/10"    },
};

const severityConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; label: string; color: string }> = {
  info:     { icon: Info,          label: "Info",     color: "text-blue-400"   },
  warning:  { icon: AlertTriangle, label: "Warning",  color: "text-yellow-400" },
  critical: { icon: AlertCircle,   label: "Critical", color: "text-red-400"    },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// ── Notification Card ─────────────────────────────────────────────────────────

function NotificationCard({ notif, onRead, onDelete }: {
  notif: AppNotification;
  onRead: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  const cat = categoryConfig[notif.category] ?? categoryConfig.system!;
  const sev = severityConfig[notif.severity] ?? severityConfig.info!;
  const CatIcon = cat.icon;
  const SevIcon = sev.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={`relative flex gap-3 p-4 rounded-xl border transition-all group ${
        notif.isRead
          ? "bg-card/40 border-border/40"
          : "bg-card border-border shadow-sm"
      }`}
    >
      {/* Unread indicator */}
      {!notif.isRead && (
        <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
      )}

      {/* Category icon */}
      <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${cat.bg}`}>
        <CatIcon className={`h-4 w-4 ${cat.color}`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-0.5">
          <p className={`text-sm font-semibold leading-snug ${notif.isRead ? "text-muted-foreground" : "text-foreground"}`}>
            {notif.title}
          </p>
          <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            {!notif.isRead && (
              <button
                onClick={() => onRead(notif.id)}
                className="p-1 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
                title="Mark as read"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              onClick={() => onDelete(notif.id)}
              className="p-1 rounded-md hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors"
              title="Delete"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed mb-1.5">{notif.body}</p>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border-0 ${cat.bg} ${cat.color}`}>
            {cat.label}
          </Badge>
          <span className={`flex items-center gap-0.5 text-[10px] font-medium ${sev.color}`}>
            <SevIcon className="h-2.5 w-2.5" />
            {sev.label}
          </span>
          <span className="text-[10px] text-muted-foreground ml-auto">{timeAgo(notif.createdAt)}</span>
        </div>
      </div>
    </motion.div>
  );
}

// ── Preferences Panel ─────────────────────────────────────────────────────────

function PreferencesPanel({ prefs }: { prefs: NotificationPreferences }) {
  const queryClient = useQueryClient();
  const update = useUpdateNotificationPreferences();

  function toggle(key: keyof NotificationPreferences) {
    const next = { ...prefs, [key]: !prefs[key] };
    update.mutate(
      { data: { [key]: !prefs[key] } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetNotificationPreferencesQueryKey() });
        },
        onError: () => toast.error("Failed to save preferences"),
      }
    );
  }

  function setMinSeverity(val: string) {
    update.mutate(
      { data: { minSeverity: val } },
      {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetNotificationPreferencesQueryKey() }),
        onError: () => toast.error("Failed to save preferences"),
      }
    );
  }

  const alertToggles: Array<{ key: keyof NotificationPreferences; label: string; icon: React.ComponentType<{ className?: string }>; color: string }> = [
    { key: "gutAlerts",       label: "Gut Health Alerts",   icon: Activity,  color: "text-emerald-400" },
    { key: "hydrationAlerts", label: "Hydration Alerts",    icon: Droplets,  color: "text-blue-400"    },
    { key: "acneAlerts",      label: "Skin & Acne Alerts",  icon: Sparkles,  color: "text-pink-400"    },
    { key: "stressAlerts",    label: "Stress Alerts",       icon: Brain,     color: "text-orange-400"  },
    { key: "sleepAlerts",     label: "Sleep & Recovery",    icon: Moon,      color: "text-violet-400"  },
    { key: "fatigueAlerts",   label: "Fatigue Alerts",      icon: Battery,   color: "text-yellow-400"  },
    { key: "energyAlerts",    label: "Energy Alerts",       icon: Zap,       color: "text-cyan-400"    },
  ];

  return (
    <div className="space-y-6">
      {/* Global toggles */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Delivery</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label className="text-sm font-medium">In-App Notifications</Label>
              <p className="text-xs text-muted-foreground mt-0.5">Show alerts inside VitalFlow</p>
            </div>
            <Switch
              checked={prefs.enableInApp}
              onCheckedChange={() => toggle("enableInApp")}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label className="text-sm font-medium">Push Notifications</Label>
              <p className="text-xs text-muted-foreground mt-0.5">Browser push alerts (when app is closed)</p>
            </div>
            <Switch
              checked={prefs.enablePush}
              onCheckedChange={() => toggle("enablePush")}
            />
          </div>
        </div>
      </div>

      {/* Minimum severity */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-3">Minimum Severity</h3>
        <p className="text-xs text-muted-foreground mb-4">Only show alerts at or above this level</p>
        <Select value={prefs.minSeverity} onValueChange={setMinSeverity}>
          <SelectTrigger className="w-full bg-background">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="info">
              <div className="flex items-center gap-2">
                <Info className="h-3.5 w-3.5 text-blue-400" />
                <span>Info — Show all alerts</span>
              </div>
            </SelectItem>
            <SelectItem value="warning">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-yellow-400" />
                <span>Warning — Skip informational</span>
              </div>
            </SelectItem>
            <SelectItem value="critical">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5 text-red-400" />
                <span>Critical — Only urgent alerts</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Alert type toggles */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Smart Triggers</h3>
        <div className="space-y-3">
          {alertToggles.map(({ key, label, icon: Icon, color }) => (
            <div key={key} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 ${color}`} />
                <Label className="text-sm cursor-pointer">{label}</Label>
              </div>
              <Switch
                checked={Boolean(prefs[key])}
                onCheckedChange={() => toggle(key)}
                disabled={!prefs.enableInApp}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Quiet hours */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-1">Quiet Hours</h3>
        <p className="text-xs text-muted-foreground mb-4">No notifications delivered during these hours</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Start</Label>
            <input
              type="time"
              defaultValue={prefs.quietHoursStart ?? "22:00"}
              onBlur={(e) => update.mutate(
                { data: { quietHoursStart: e.target.value } },
                { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetNotificationPreferencesQueryKey() }) }
              )}
              className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">End</Label>
            <input
              type="time"
              defaultValue={prefs.quietHoursEnd ?? "07:00"}
              onBlur={(e) => update.mutate(
                { data: { quietHoursEnd: e.target.value } },
                { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetNotificationPreferencesQueryKey() }) }
              )}
              className="w-full h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("history");
  const [evaluating, setEvaluating] = useState(false);

  const { data, isLoading } = useListNotifications({});
  const { data: prefs } = useGetNotificationPreferences();

  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteNotif = useDeleteNotification();
  const clearAll = useClearAllNotifications();
  const evaluate = useEvaluateNotifications();

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
  }

  function handleRead(id: number) {
    markRead.mutate({ id }, { onSuccess: invalidate, onError: () => toast.error("Failed to mark as read") });
  }

  function handleDelete(id: number) {
    deleteNotif.mutate({ id }, { onSuccess: invalidate, onError: () => toast.error("Failed to delete") });
  }

  function handleMarkAllRead() {
    markAllRead.mutate(undefined, { onSuccess: invalidate, onError: () => toast.error("Failed to mark all as read") });
  }

  function handleClearAll() {
    clearAll.mutate(undefined, {
      onSuccess: () => { invalidate(); toast.success("Notifications cleared"); },
      onError: () => toast.error("Failed to clear"),
    });
  }

  async function handleEvaluate() {
    setEvaluating(true);
    evaluate.mutate(undefined, {
      onSuccess: (res) => {
        invalidate();
        if (res.generated === 0) {
          toast.success("All clear — no new alerts detected");
        } else {
          toast.success(`${res.generated} new notification${res.generated === 1 ? "" : "s"} generated`);
        }
        setEvaluating(false);
      },
      onError: () => {
        toast.error("Evaluation failed — try again");
        setEvaluating(false);
      },
    });
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Notifications</h1>
          <p className="text-muted-foreground text-sm mt-1">
            AI-powered wellness alerts based on your data trends
          </p>
        </div>
        <Button
          onClick={handleEvaluate}
          disabled={evaluating}
          className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 font-semibold h-9"
          variant="ghost"
        >
          {evaluating ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Zap className="h-4 w-4 mr-2" />
          )}
          {evaluating ? "Analyzing…" : "Check Now"}
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card/60 p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{notifications.length}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Total</p>
        </div>
        <div className="rounded-xl border border-border bg-card/60 p-4 text-center">
          <p className="text-2xl font-bold text-primary">{unreadCount}</p>
          <p className="text-xs text-muted-foreground mt-0.5">Unread</p>
        </div>
        <div className="rounded-xl border border-border bg-card/60 p-4 text-center">
          <p className="text-2xl font-bold text-foreground">
            {notifications.filter(n => n.severity === "critical").length}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Critical</p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-card border border-border w-full h-10">
          <TabsTrigger value="history" className="flex-1 h-8 text-xs font-medium data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Bell className="h-3.5 w-3.5 mr-1.5" />
            History
            {unreadCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0 text-[10px] bg-red-500/20 text-red-400 rounded-full font-bold">
                {unreadCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="preferences" className="flex-1 h-8 text-xs font-medium data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Settings2 className="h-3.5 w-3.5 mr-1.5" />
            Preferences
          </TabsTrigger>
        </TabsList>

        {/* History tab */}
        <TabsContent value="history" className="mt-4 space-y-4">
          {/* Toolbar */}
          {notifications.length > 0 && (
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="h-7 text-xs text-muted-foreground hover:text-foreground">
                    <CheckCheck className="h-3.5 w-3.5 mr-1.5" />
                    Mark all read
                  </Button>
                )}
              </div>
              <Button variant="ghost" size="sm" onClick={handleClearAll} className="h-7 text-xs text-muted-foreground hover:text-red-400">
                <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                Clear all
              </Button>
            </div>
          )}

          {/* List */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 rounded-xl bg-card animate-pulse border border-border/40" />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center mb-4">
                <BellOff className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="text-base font-semibold text-foreground mb-1">No notifications yet</p>
              <p className="text-sm text-muted-foreground max-w-xs mb-6">
                Tap "Check Now" to run your first AI wellness analysis — alerts appear here when trends are detected.
              </p>
              <Button onClick={handleEvaluate} disabled={evaluating} size="sm" className="bg-primary text-primary-foreground h-9">
                <Zap className="h-4 w-4 mr-2" />
                Run Analysis
              </Button>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-2">
                {notifications.map(n => (
                  <NotificationCard
                    key={n.id}
                    notif={n}
                    onRead={handleRead}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </AnimatePresence>
          )}
        </TabsContent>

        {/* Preferences tab */}
        <TabsContent value="preferences" className="mt-4">
          {prefs ? (
            <PreferencesPanel prefs={prefs} />
          ) : (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 rounded-xl bg-card animate-pulse border border-border/40" />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Trigger legend */}
      {tab === "history" && (
        <div className="rounded-xl border border-border bg-card/30 p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Smart Triggers Active</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Object.entries(categoryConfig).filter(([k]) => k !== "system").map(([key, cfg]) => {
              const Icon = cfg.icon;
              return (
                <div key={key} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg ${cfg.bg}`}>
                  <Icon className={`h-3 w-3 ${cfg.color}`} />
                  <span className="text-[11px] font-medium text-foreground/70">{cfg.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
