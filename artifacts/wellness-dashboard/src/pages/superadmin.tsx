import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useUser } from "@/lib/auth";
import { format, parseISO } from "date-fns";
import {
  useGetAdminStats,
  useListAdminUsers,
  useListAdminSubscriptions,
  useListAdminTenants,
  useGetAdminEngagement,
  useListAdminNotifications,
  useGetMe,
} from "@workspace/api-client-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users, CreditCard, Building2, Activity, Bell, BarChart3,
  Shield, ShieldCheck, ShieldOff, Search, Send, ChevronLeft, ChevronRight,
  TrendingUp, DollarSign, AlertTriangle, CheckCircle2, XCircle,
  Eye, Clock, Globe, Flame, Crown, UserCog, Megaphone,
} from "lucide-react";
import { customFetch } from "@workspace/api-client-react";

// ── Constants ─────────────────────────────────────────────────────────────────

const TABS = ["Overview", "Users", "Subscriptions", "Tenants", "Engagement", "Notifications"] as const;
type Tab = (typeof TABS)[number];

const TAB_ICONS = {
  Overview:      BarChart3,
  Users:         Users,
  Subscriptions: CreditCard,
  Tenants:       Building2,
  Engagement:    Activity,
  Notifications: Bell,
} satisfies Record<Tab, React.ElementType>;

const chartTooltipStyle = {
  backgroundColor: "hsl(215 28% 11%)",
  borderColor: "rgba(255,255,255,0.08)",
  borderRadius: "10px",
  color: "hsl(var(--foreground))",
  fontSize: "12px",
  boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
};

const axisStyle = { stroke: "hsl(215 20% 40%)", fontSize: 11, tickLine: false, axisLine: false };

// ── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(s: string) {
  try { return format(parseISO(s), "MMM d, yyyy"); } catch { return s; }
}

function fmtShortDate(s: string) {
  try { return format(parseISO(s), "MMM d"); } catch { return s; }
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active:    "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    trialing:  "bg-blue-500/15 text-blue-400 border-blue-500/20",
    past_due:  "bg-orange-500/15 text-orange-400 border-orange-500/20",
    canceled:  "bg-red-500/15 text-red-400 border-red-500/20",
    incomplete:"bg-slate-500/15 text-slate-400 border-slate-500/20",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${map[status] ?? "bg-slate-500/15 text-slate-400 border-slate-500/20"}`}>
      {status}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const map: Record<string, string> = {
    critical: "bg-red-500/15 text-red-400 border-red-500/20",
    warning:  "bg-orange-500/15 text-orange-400 border-orange-500/20",
    info:     "bg-blue-500/15 text-blue-400 border-blue-500/20",
    success:  "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${map[severity] ?? "bg-slate-500/15 text-slate-400 border-slate-500/20"}`}>
      {severity}
    </span>
  );
}

function StatCard({
  label, value, sub, icon: Icon, color, loading,
}: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string; loading?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/3 p-5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-0.5" style={{ backgroundColor: color }} />
      <div className="flex items-start justify-between mb-4">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
          <Icon className="w-4.5 h-4.5" style={{ color }} />
        </div>
      </div>
      {loading ? (
        <Skeleton className="h-8 w-24 bg-white/10 rounded-lg" />
      ) : (
        <p className="text-3xl font-bold tracking-tight">{value}</p>
      )}
      <p className="text-xs text-slate-500 mt-1">{label}</p>
      {sub && <p className="text-xs text-slate-600 mt-0.5">{sub}</p>}
    </div>
  );
}

function PaginationBar({
  offset, limit, total, onPage,
}: { offset: number; limit: number; total: number; onPage: (n: number) => void }) {
  const page = Math.floor(offset / limit);
  const totalPages = Math.ceil(total / limit);
  return (
    <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-white/5">
      <span>Showing {offset + 1}–{Math.min(offset + limit, total)} of {total}</span>
      <div className="flex items-center gap-1">
        <button
          disabled={page === 0}
          onClick={() => onPage(page - 1)}
          className="p-1.5 rounded-lg hover:bg-white/8 disabled:opacity-30 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="px-2">{page + 1} / {totalPages}</span>
        <button
          disabled={page >= totalPages - 1}
          onClick={() => onPage(page + 1)}
          className="p-1.5 rounded-lg hover:bg-white/8 disabled:opacity-30 transition-colors"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ── Tab: Overview ─────────────────────────────────────────────────────────────

function OverviewTab() {
  const { data: stats, isLoading } = useGetAdminStats();

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats?.users.total ?? 0} sub={`+${stats?.users.newThisMonth ?? 0} this month`} icon={Users} color="#10b981" loading={isLoading} />
        <StatCard label="Active Subs" value={stats?.subscriptions.active ?? 0} sub={`$${stats?.subscriptions.mrr ?? 0} MRR`} icon={CreditCard} color="#6366f1" loading={isLoading} />
        <StatCard label="Tenants" value={stats?.tenants.total ?? 0} icon={Building2} color="#f59e0b" loading={isLoading} />
        <StatCard label="Check-ins" value={stats?.checkins.total ?? 0} sub={`${stats?.checkins.thisMonth ?? 0} this month`} icon={Activity} color="#0ea5e9" loading={isLoading} />
      </div>

      {/* MRR + plan distribution */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
          <h3 className="font-semibold text-sm mb-1 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-400" /> Monthly Recurring Revenue
          </h3>
          <p className="text-4xl font-bold text-emerald-400 mt-2">
            ${(stats?.subscriptions.mrr ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-slate-500 mt-1">from {stats?.subscriptions.active ?? 0} active subscriptions</p>
        </div>

        <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-purple-400" /> Plan Distribution
          </h3>
          {isLoading ? (
            <div className="space-y-2">{[0,1,2].map(i => <Skeleton key={i} className="h-5 bg-white/5 rounded" />)}</div>
          ) : !stats?.subscriptions.planDistribution.length ? (
            <p className="text-xs text-slate-500">No active subscriptions yet</p>
          ) : (
            <div className="space-y-3">
              {stats.subscriptions.planDistribution.map(p => {
                const total = stats.subscriptions.planDistribution.reduce((s, x) => s + x.count, 0);
                const pct = total > 0 ? Math.round((p.count / total) * 100) : 0;
                return (
                  <div key={p.plan}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">{p.plan}</span>
                      <span className="text-slate-500">{p.count} ({pct}%)</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-purple-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Platform health */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Users Active (7d)", value: `${stats?.users.activeThisWeek ?? 0}`, icon: Flame, color: "#f59e0b" },
          { label: "Total Check-ins",   value: `${(stats?.checkins.total ?? 0).toLocaleString()}`, icon: CheckCircle2, color: "#10b981" },
          { label: "Notifications",     value: `${(stats?.notifications.total ?? 0).toLocaleString()}`, icon: Bell, color: "#6366f1" },
          { label: "Conversion Rate",   value: stats && stats.users.total > 0 ? `${Math.round((stats.subscriptions.active / stats.users.total) * 100)}%` : "0%", icon: TrendingUp, color: "#0ea5e9" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-white/8 bg-white/3 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Icon className="w-4 h-4" style={{ color }} />
              <p className="text-xs text-slate-500">{label}</p>
            </div>
            {isLoading ? <Skeleton className="h-6 w-16 bg-white/10 rounded" /> : (
              <p className="text-xl font-bold">{value}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Tab: Users ────────────────────────────────────────────────────────────────

function UsersTab() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(0);
  const LIMIT = 20;
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const { data, isLoading, refetch } = useListAdminUsers({
    search: debouncedSearch || undefined,
    limit: LIMIT,
    offset: page * LIMIT,
  });

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any).__adminSearchTimer);
    (window as any).__adminSearchTimer = setTimeout(() => {
      setDebouncedSearch(v);
      setPage(0);
    }, 400);
  };

  const toggleAdmin = async (userId: number, current: boolean) => {
    setTogglingId(userId);
    try {
      await customFetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isGlobalAdmin: !current }),
      });
      toast.success(current ? "Admin access revoked" : "Admin access granted");
      refetch();
    } catch {
      toast.error("Failed to update user");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <Input
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search name or email…"
            className="pl-8 bg-white/5 border-white/10 text-sm h-9"
          />
        </div>
        <span className="text-xs text-slate-500">{data?.total ?? 0} users</span>
      </div>

      <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs text-slate-500">
                <th className="text-left p-3 pl-4 font-medium">User</th>
                <th className="text-left p-3 font-medium">Subscription</th>
                <th className="text-left p-3 font-medium">Check-ins</th>
                <th className="text-left p-3 font-medium">Joined</th>
                <th className="text-left p-3 font-medium">Role</th>
                <th className="text-right p-3 pr-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {[1,2,3,4,5,6].map(j => (
                      <td key={j} className="p-3"><Skeleton className="h-4 bg-white/5 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : !data?.items.length ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">No users found</td>
                </tr>
              ) : (
                data.items.map((user) => (
                  <tr key={user.id} className="hover:bg-white/2 transition-colors">
                    <td className="p-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0">
                          {(user.name ?? user.email).slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm leading-none">{user.name ?? "—"}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      {user.subscription ? (
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={user.subscription.status} />
                          <span className="text-xs text-slate-400">{user.subscription.plan}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600">Free</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="text-sm font-medium">{user.checkinCount}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-slate-400">{fmtShortDate(user.createdAt)}</span>
                    </td>
                    <td className="p-3">
                      {user.isGlobalAdmin ? (
                        <span className="flex items-center gap-1 text-xs text-amber-400">
                          <Crown className="w-3 h-3" /> Admin
                        </span>
                      ) : (
                        <span className="text-xs text-slate-600">User</span>
                      )}
                    </td>
                    <td className="p-3 pr-4 text-right">
                      <button
                        onClick={() => toggleAdmin(user.id, user.isGlobalAdmin)}
                        disabled={togglingId === user.id}
                        className={`p-1.5 rounded-lg transition-colors ${
                          user.isGlobalAdmin
                            ? "text-amber-400 hover:bg-amber-500/10"
                            : "text-slate-500 hover:bg-white/8"
                        }`}
                        title={user.isGlobalAdmin ? "Revoke admin" : "Grant admin"}
                      >
                        {user.isGlobalAdmin ? <ShieldOff className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {data && data.total > LIMIT && (
          <div className="p-3 px-4">
            <PaginationBar offset={page * LIMIT} limit={LIMIT} total={data.total} onPage={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}

// ── Tab: Subscriptions ────────────────────────────────────────────────────────

function SubscriptionsTab() {
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const LIMIT = 20;

  const { data, isLoading } = useListAdminSubscriptions({
    status: statusFilter || undefined,
    limit: LIMIT,
    offset: page * LIMIT,
  });

  const statuses = ["", "active", "trialing", "past_due", "canceled", "incomplete"];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1 bg-white/5 rounded-xl p-1 border border-white/8">
          {statuses.map(s => (
            <button
              key={s || "all"}
              onClick={() => { setStatusFilter(s); setPage(0); }}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                statusFilter === s ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-300"
              }`}
            >
              {s || "All"}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500">{data?.total ?? 0} subscriptions</span>
      </div>

      <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs text-slate-500">
                <th className="text-left p-3 pl-4 font-medium">User</th>
                <th className="text-left p-3 font-medium">Plan</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Interval</th>
                <th className="text-left p-3 font-medium">Renews</th>
                <th className="text-left p-3 font-medium">Started</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {[1,2,3,4,5,6].map(j => (
                      <td key={j} className="p-3"><Skeleton className="h-4 bg-white/5 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : !data?.items.length ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">No subscriptions found</td>
                </tr>
              ) : (
                data.items.map((sub) => (
                  <tr key={sub.id} className="hover:bg-white/2 transition-colors">
                    <td className="p-3 pl-4">
                      <p className="font-medium text-sm leading-none">{sub.user.name ?? "—"}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{sub.user.email}</p>
                    </td>
                    <td className="p-3">
                      <span className="text-sm font-medium text-purple-300">{sub.plan.displayName}</span>
                    </td>
                    <td className="p-3"><StatusBadge status={sub.status} /></td>
                    <td className="p-3">
                      <span className="text-xs text-slate-400 capitalize">{sub.billingInterval}</span>
                    </td>
                    <td className="p-3">
                      {sub.currentPeriodEnd ? (
                        <span className="text-xs text-slate-400">{fmtShortDate(sub.currentPeriodEnd)}</span>
                      ) : (
                        <span className="text-xs text-slate-600">—</span>
                      )}
                      {sub.cancelAtPeriodEnd && (
                        <span className="ml-1.5 text-xs text-red-400">(cancels)</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-slate-400">{fmtShortDate(sub.createdAt)}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {data && data.total > LIMIT && (
          <div className="p-3 px-4">
            <PaginationBar offset={page * LIMIT} limit={LIMIT} total={data.total} onPage={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}

// ── Tab: Tenants ──────────────────────────────────────────────────────────────

function TenantsTab() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { data: tenants, isLoading } = useListAdminTenants({
    search: debouncedSearch || undefined,
  });

  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout((window as any).__tenantSearchTimer);
    (window as any).__tenantSearchTimer = setTimeout(() => setDebouncedSearch(v), 400);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <Input
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search name or slug…"
            className="pl-8 bg-white/5 border-white/10 text-sm h-9"
          />
        </div>
        <span className="text-xs text-slate-500">{tenants?.length ?? 0} tenants</span>
      </div>

      <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs text-slate-500">
                <th className="text-left p-3 pl-4 font-medium">Tenant</th>
                <th className="text-left p-3 font-medium">Owner</th>
                <th className="text-left p-3 font-medium">Members</th>
                <th className="text-left p-3 font-medium">Domain</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {[1,2,3,4,5,6].map(j => (
                      <td key={j} className="p-3"><Skeleton className="h-4 bg-white/5 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : !tenants?.length ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">No tenants found</td>
                </tr>
              ) : (
                tenants.map((t) => (
                  <tr key={t.id} className="hover:bg-white/2 transition-colors">
                    <td className="p-3 pl-4">
                      <p className="font-semibold text-sm leading-none">{t.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono">/{t.slug}</p>
                    </td>
                    <td className="p-3">
                      <p className="text-sm">{t.owner.name ?? "—"}</p>
                      <p className="text-xs text-slate-500">{t.owner.email}</p>
                    </td>
                    <td className="p-3">
                      <span className="text-sm font-medium">{t.memberCount}</span>
                    </td>
                    <td className="p-3">
                      {t.customDomain ? (
                        <span className="flex items-center gap-1 text-xs text-emerald-400">
                          <Globe className="w-3 h-3" />{t.customDomain}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-600">—</span>
                      )}
                    </td>
                    <td className="p-3">
                      {t.isActive ? (
                        <span className="flex items-center gap-1 text-xs text-emerald-400"><CheckCircle2 className="w-3 h-3" />Active</span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-red-400"><XCircle className="w-3 h-3" />Inactive</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-slate-400">{fmtShortDate(t.createdAt)}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Tab: Engagement ───────────────────────────────────────────────────────────

function EngagementTab() {
  const [days, setDays] = useState(30);
  const { data, isLoading } = useGetAdminEngagement({ days });

  const chartData = useMemo(() => {
    if (!data) return [];
    return data.dailyActivity.map(d => ({
      ...d,
      formattedDate: fmtShortDate(d.date),
    }));
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Period toggle */}
      <div className="flex gap-1 bg-white/5 rounded-xl p-1 border border-white/8 w-fit">
        {[7, 30, 90].map(d => (
          <button
            key={d}
            onClick={() => setDays(d)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              days === d ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-300"
            }`}
          >
            {d} Days
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Check-ins",   value: data?.summary.totalCheckins ?? 0,          icon: Activity,    color: "#10b981" },
          { label: "Avg Daily Users",   value: data?.summary.avgDailyActiveUsers ?? 0,     icon: Users,       color: "#6366f1" },
          { label: "Habit Completion",  value: `${data?.summary.habitCompletionRate ?? 0}%`, icon: CheckCircle2, color: "#f59e0b" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-white/8 bg-white/3 p-4">
            <Icon className="w-4 h-4 mb-3" style={{ color }} />
            {isLoading ? <Skeleton className="h-7 w-20 bg-white/10 rounded" /> : (
              <p className="text-2xl font-bold">{value}</p>
            )}
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Daily activity chart */}
      <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="p-4 pb-2">
          <h3 className="font-semibold text-sm">Daily Check-ins & Active Users</h3>
          <p className="text-xs text-slate-500 mt-0.5">Platform engagement over the last {days} days</p>
        </div>
        <div className="p-3 pt-0">
          {isLoading ? <Skeleton className="h-56 rounded-xl bg-white/5" /> : chartData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-slate-500 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCheckins" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorDau" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="formattedDate" {...axisStyle} />
                <YAxis {...axisStyle} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Area type="monotone" dataKey="checkins" name="Check-ins" stroke="#10b981" strokeWidth={2} fill="url(#colorCheckins)" dot={false} isAnimationActive={false} />
                <Area type="monotone" dataKey="uniqueUsers" name="Active Users" stroke="#6366f1" strokeWidth={2} fill="url(#colorDau)" dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Top users */}
      {data && data.topUsers.length > 0 && (
        <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
          <div className="p-4 pb-2">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400" /> Most Active Users ({days}d)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-xs text-slate-500">
                  <th className="text-left p-3 pl-4 font-medium">User</th>
                  <th className="text-right p-3 pr-4 font-medium">Check-ins</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.topUsers.map((u, i) => (
                  <tr key={i} className="hover:bg-white/2 transition-colors">
                    <td className="p-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs text-slate-600 w-4">{i + 1}</span>
                        <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold">
                          {(u.name ?? u.email).slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{u.name ?? "—"}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 pr-4 text-right">
                      <span className="text-sm font-bold text-emerald-400">{u.checkins}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tab: Notifications ────────────────────────────────────────────────────────

function NotificationsTab() {
  const [page, setPage] = useState(0);
  const [severity, setSeverity] = useState("");
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({ title: "", body: "", severity: "info", category: "system" });
  const [sending, setSending] = useState(false);
  const LIMIT = 20;

  const { data, isLoading, refetch } = useListAdminNotifications({
    limit: LIMIT,
    offset: page * LIMIT,
    severity: severity || undefined,
  });

  const sendBroadcast = async () => {
    if (!broadcastForm.title || !broadcastForm.body) {
      toast.error("Title and message are required");
      return;
    }
    setSending(true);
    try {
      const res = await customFetch("/api/admin/notifications/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...broadcastForm, type: "broadcast" }),
      }) as { sent: number };
      toast.success(`Broadcast sent to ${res.sent} users`);
      setBroadcastOpen(false);
      setBroadcastForm({ title: "", body: "", severity: "info", category: "system" });
      refetch();
    } catch {
      toast.error("Failed to send broadcast");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1 bg-white/5 rounded-xl p-1 border border-white/8">
          {["", "critical", "warning", "info", "success"].map(s => (
            <button
              key={s || "all"}
              onClick={() => { setSeverity(s); setPage(0); }}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                severity === s ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-300"
              }`}
            >
              {s || "All"}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 flex-1">{data?.total ?? 0} notifications</span>
        <Button
          size="sm"
          onClick={() => setBroadcastOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white h-8 gap-1.5 text-xs"
        >
          <Megaphone className="w-3.5 h-3.5" /> Broadcast
        </Button>
      </div>

      {/* Broadcast panel */}
      <AnimatePresence>
        {broadcastOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <Megaphone className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm text-emerald-300">Broadcast Notification</h3>
                <button onClick={() => setBroadcastOpen(false)} className="ml-auto text-slate-500 hover:text-slate-300 text-xs">Cancel</button>
              </div>
              <Input
                placeholder="Title…"
                value={broadcastForm.title}
                onChange={e => setBroadcastForm(f => ({ ...f, title: e.target.value }))}
                className="bg-white/5 border-white/10 text-sm h-9"
              />
              <textarea
                placeholder="Message body…"
                value={broadcastForm.body}
                onChange={e => setBroadcastForm(f => ({ ...f, body: e.target.value }))}
                rows={3}
                className="w-full rounded-xl bg-white/5 border border-white/10 text-sm p-3 resize-none focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
              />
              <div className="flex items-center gap-3">
                <select
                  value={broadcastForm.severity}
                  onChange={e => setBroadcastForm(f => ({ ...f, severity: e.target.value }))}
                  className="rounded-lg bg-white/5 border border-white/10 text-xs px-2 py-1.5 text-slate-300"
                >
                  {["info", "success", "warning", "critical"].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select
                  value={broadcastForm.category}
                  onChange={e => setBroadcastForm(f => ({ ...f, category: e.target.value }))}
                  className="rounded-lg bg-white/5 border border-white/10 text-xs px-2 py-1.5 text-slate-300"
                >
                  {["system", "health", "habit", "sleep", "nutrition"].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <Button
                  size="sm"
                  onClick={sendBroadcast}
                  disabled={sending}
                  className="ml-auto bg-emerald-600 hover:bg-emerald-500 text-white h-8 gap-1.5 text-xs"
                >
                  <Send className="w-3.5 h-3.5" /> {sending ? "Sending…" : "Send to All Users"}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs text-slate-500">
                <th className="text-left p-3 pl-4 font-medium">Notification</th>
                <th className="text-left p-3 font-medium">User</th>
                <th className="text-left p-3 font-medium">Severity</th>
                <th className="text-left p-3 font-medium">Category</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Sent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {[1,2,3,4,5,6].map(j => (
                      <td key={j} className="p-3"><Skeleton className="h-4 bg-white/5 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : !data?.items.length ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">No notifications found</td>
                </tr>
              ) : (
                data.items.map((n) => (
                  <tr key={n.id} className="hover:bg-white/2 transition-colors">
                    <td className="p-3 pl-4 max-w-[260px]">
                      <p className="font-medium text-sm leading-tight truncate">{n.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{n.body}</p>
                    </td>
                    <td className="p-3">
                      <p className="text-xs">{n.user.name ?? "—"}</p>
                      <p className="text-xs text-slate-500">{n.user.email}</p>
                    </td>
                    <td className="p-3"><SeverityBadge severity={n.severity} /></td>
                    <td className="p-3">
                      <span className="text-xs text-slate-400 capitalize">{n.category}</span>
                    </td>
                    <td className="p-3">
                      {n.isRead ? (
                        <span className="flex items-center gap-1 text-xs text-slate-500"><Eye className="w-3 h-3" />Read</span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-blue-400"><Clock className="w-3 h-3" />Unread</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-slate-400">{fmtShortDate(n.createdAt)}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {data && data.total > LIMIT && (
          <div className="p-3 px-4">
            <PaginationBar offset={page * LIMIT} limit={LIMIT} total={data.total} onPage={setPage} />
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function SuperAdmin() {
  const { user: clerkUser } = useUser();
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [bootstrapping, setBootstrapping] = useState(false);

  const { data: me, isLoading: meLoading, refetch: refetchMe } = useGetMe();

  const isAdmin = me?.isGlobalAdmin === true;

  // Bootstrap: self-promote if no admins exist
  const handleBootstrap = async () => {
    setBootstrapping(true);
    try {
      const res = await customFetch("/api/admin/bootstrap", { method: "POST" }) as { ok: boolean; message: string };
      if (res.ok) {
        toast.success(res.message);
        refetchMe();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Bootstrap failed");
    } finally {
      setBootstrapping(false);
    }
  };

  if (meLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-6 h-6 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-6">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center">
          <Shield className="w-8 h-8 text-red-400" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold">Admin Access Required</h2>
          <p className="text-slate-400 text-sm mt-2 max-w-sm">
            You don't have global admin permissions. If you're the first user, you can bootstrap admin access below.
          </p>
        </div>
        <button
          onClick={handleBootstrap}
          disabled={bootstrapping}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors disabled:opacity-50"
        >
          <ShieldCheck className="w-4 h-4" />
          {bootstrapping ? "Bootstrapping…" : "Bootstrap Admin Access"}
        </button>
        <p className="text-xs text-slate-600 max-w-xs text-center">
          This only works if no global admins exist yet. Contact an existing admin otherwise.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center">
              <Crown className="w-4 h-4 text-amber-400" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Master Admin</h1>
          </div>
          <p className="text-slate-400 text-sm ml-10.5">Global platform controls · {clerkUser?.emailAddresses[0]?.emailAddress}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          Global Admin
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 border-b border-white/8 overflow-x-auto pb-px">
        {TABS.map((tab) => {
          const Icon = TAB_ICONS[tab];
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab ? "text-white" : "text-slate-400 hover:text-slate-300"
              }`}
            >
              {activeTab === tab && (
                <motion.div
                  layoutId="adminTabActive"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-400 rounded-t"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                />
              )}
              <Icon className="w-3.5 h-3.5" />
              {tab}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {activeTab === "Overview"       && <OverviewTab />}
          {activeTab === "Users"          && <UsersTab />}
          {activeTab === "Subscriptions"  && <SubscriptionsTab />}
          {activeTab === "Tenants"        && <TenantsTab />}
          {activeTab === "Engagement"     && <EngagementTab />}
          {activeTab === "Notifications"  && <NotificationsTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
