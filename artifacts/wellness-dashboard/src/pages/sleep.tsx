import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO, subDays } from "date-fns";
import {
  useGetSleepAnalytics,
  useListSleepLogs,
  useCreateSleepLog,
  useDeleteSleepLog,
  SleepLog,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, ComposedChart, Line,
} from "recharts";
import {
  BedDouble, Moon, Sun, Plus, Trash2, X, Clock, Star,
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle2,
  Activity, ChevronDown, ChevronUp, Sparkles, Minus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0,  transition: { duration: 0.35, ease: "easeOut" as const } },
};

const SLEEP_COLOR = "#818cf8";
const QUALITY_COLOR = "#34d399";
const SCORE_COLOR  = "#f59e0b";

const tooltipStyle = {
  backgroundColor: "hsl(222 47% 12%)",
  border: "1px solid hsl(217.2 32.6% 20%)",
  borderRadius: "10px",
  color: "hsl(210 40% 98%)",
  fontSize: "12px",
};

function fmtDuration(mins: number | null | undefined): string {
  if (mins == null) return "—";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function fmtTime(t: string | null | undefined): string {
  if (!t) return "—";
  const [h, m] = t.split(":").map(Number);
  const period = (h ?? 0) >= 12 ? "PM" : "AM";
  const hour = (h ?? 0) % 12 || 12;
  return `${hour}:${String(m ?? 0).padStart(2, "0")} ${period}`;
}

function scoreColor(score: number | null | undefined): string {
  if (score == null) return "#94a3b8";
  if (score >= 80) return "#34d399";
  if (score >= 60) return "#f59e0b";
  return "#f43f5e";
}

function scoreLabel(score: number | null | undefined): string {
  if (score == null) return "No data";
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 55) return "Fair";
  return "Poor";
}

function calcBedtimeWake(bedtime: string, wakeTime: string): number {
  const [bh, bm] = bedtime.split(":").map(Number);
  const [wh, wm] = wakeTime.split(":").map(Number);
  const bedMins  = (bh ?? 0) * 60 + (bm ?? 0);
  const wakeMins = (wh ?? 0) * 60 + (wm ?? 0);
  let dur = wakeMins - bedMins;
  if (dur < 0) dur += 24 * 60;
  return dur;
}

interface LogFormState {
  date: string;
  bedtime: string;
  wakeTime: string;
  quality: number;
  deepSleepMinutes: string;
  remSleepMinutes: string;
  awakenings: string;
  notes: string;
}

const DEFAULT_FORM: LogFormState = {
  date: new Date().toISOString().slice(0, 10),
  bedtime: "23:00",
  wakeTime: "07:00",
  quality: 7,
  deepSleepMinutes: "",
  remSleepMinutes: "",
  awakenings: "",
  notes: "",
};

function computeDuration(bedtime: string, wakeTime: string): number {
  return calcBedtimeWake(bedtime, wakeTime);
}

export default function Sleep() {
  const queryClient = useQueryClient();
  const [days, setDays] = useState(30);
  const [showLogModal, setShowLogModal] = useState(false);
  const [form, setForm] = useState<LogFormState>(DEFAULT_FORM);
  const [expandedLog, setExpandedLog] = useState<number | null>(null);

  const { data: analytics, isLoading: loadingAnalytics } = useGetSleepAnalytics(
    { days },
    { query: { queryKey: ["getSleepAnalytics", days] } }
  );
  const { data: logs = [], isLoading: loadingLogs } = useListSleepLogs(
    { limit: 60, from: subDays(new Date(), days).toISOString().slice(0, 10) },
    { query: { queryKey: ["listSleepLogs", days] } }
  );

  const { mutateAsync: createLog, isPending: creating } = useCreateSleepLog();
  const { mutateAsync: deleteLog } = useDeleteSleepLog();

  const durationMinutes = useMemo(
    () => computeDuration(form.bedtime, form.wakeTime),
    [form.bedtime, form.wakeTime]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createLog({
        data: {
          date: form.date,
          bedtime: form.bedtime,
          wakeTime: form.wakeTime,
          durationMinutes,
          quality: form.quality,
          deepSleepMinutes: form.deepSleepMinutes ? parseInt(form.deepSleepMinutes) : undefined,
          remSleepMinutes:  form.remSleepMinutes  ? parseInt(form.remSleepMinutes)  : undefined,
          awakenings:       form.awakenings       ? parseInt(form.awakenings)       : undefined,
          notes: form.notes || undefined,
        },
      });
      toast.success("Sleep log saved");
      setShowLogModal(false);
      setForm(DEFAULT_FORM);
      await queryClient.invalidateQueries({ queryKey: ["getSleepAnalytics"] });
      await queryClient.invalidateQueries({ queryKey: ["listSleepLogs"] });
    } catch {
      toast.error("Failed to save sleep log");
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteLog({ id });
      toast.success("Sleep log deleted");
      await queryClient.invalidateQueries({ queryKey: ["getSleepAnalytics"] });
      await queryClient.invalidateQueries({ queryKey: ["listSleepLogs"] });
    } catch {
      toast.error("Failed to delete log");
    }
  }

  const trendData = useMemo(() => {
    if (!analytics?.trend?.length) return [];
    return [...analytics.trend]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((p) => ({
        ...p,
        label: format(parseISO(p.date), "MMM d"),
        hours: Math.round((p.durationMinutes / 60) * 10) / 10,
      }));
  }, [analytics?.trend]);

  const debtHours = analytics?.sleepDebtMinutes != null
    ? Math.round(analytics.sleepDebtMinutes / 60 * 10) / 10
    : null;

  const corrValue  = analytics?.wellnessCorrelation;
  const corrSign   = corrValue != null ? (corrValue > 0 ? "positive" : "negative") : null;
  const corrStrength = corrValue != null ? Math.abs(corrValue) : null;

  return (
    <>
      {/* Log Sleep Modal */}
      <AnimatePresence>
        {showLogModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowLogModal(false)}
            />
            <motion.div
              className="relative bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", bounce: 0.25, duration: 0.4 }}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                    <BedDouble className="h-4 w-4 text-indigo-400" />
                  </div>
                  <h2 className="text-base font-bold text-foreground">Log Sleep</h2>
                </div>
                <button
                  onClick={() => setShowLogModal(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                {/* Date */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                    className="w-full bg-input/50 border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    required
                  />
                </div>

                {/* Bedtime / Wake Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">
                      <Moon className="inline h-3 w-3 mr-1" />Bedtime
                    </label>
                    <input
                      type="time"
                      value={form.bedtime}
                      onChange={(e) => setForm((f) => ({ ...f, bedtime: e.target.value }))}
                      className="w-full bg-input/50 border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">
                      <Sun className="inline h-3 w-3 mr-1" />Wake Up
                    </label>
                    <input
                      type="time"
                      value={form.wakeTime}
                      onChange={(e) => setForm((f) => ({ ...f, wakeTime: e.target.value }))}
                      className="w-full bg-input/50 border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      required
                    />
                  </div>
                </div>

                {/* Duration preview */}
                <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-xl px-4 py-2.5 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Duration</span>
                  <span className="text-sm font-bold text-indigo-400">{fmtDuration(durationMinutes)}</span>
                </div>

                {/* Quality */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                    Sleep Quality — <span className="text-foreground">{form.quality}/10</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={form.quality}
                    onChange={(e) => setForm((f) => ({ ...f, quality: parseInt(e.target.value) }))}
                    className="w-full accent-indigo-500"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                    <span>Poor</span><span>Fair</span><span>Good</span><span>Excellent</span>
                  </div>
                </div>

                {/* Optional fields */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Deep Sleep (min)", key: "deepSleepMinutes" },
                    { label: "REM Sleep (min)",  key: "remSleepMinutes"  },
                    { label: "Awakenings",        key: "awakenings"       },
                  ].map(({ label, key }) => (
                    <div key={key}>
                      <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{label}</label>
                      <input
                        type="number"
                        min="0"
                        value={form[key as keyof LogFormState] as string}
                        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                        placeholder="—"
                        className="w-full bg-input/50 border border-border rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      />
                    </div>
                  ))}
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">Notes</label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="Anything affecting your sleep tonight?"
                    className="w-full bg-input/50 border border-border rounded-xl px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={creating}
                  className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-semibold rounded-xl shadow-md shadow-indigo-500/20 transition-all"
                >
                  {creating ? "Saving…" : "Save Sleep Log"}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="max-w-6xl mx-auto space-y-8"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* Header */}
        <motion.header variants={itemVariants} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                <BedDouble className="h-4 w-4 text-indigo-400" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Sleep Analytics</h1>
            </div>
            <p className="text-muted-foreground text-sm">Track and optimize your recovery and rest patterns</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Days toggle */}
            <div className="flex items-center bg-card border border-border rounded-xl p-1 text-xs font-semibold">
              {[7, 14, 30].map((d) => (
                <button
                  key={d}
                  onClick={() => setDays(d)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${days === d ? "bg-indigo-500/20 text-indigo-400" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {d}d
                </button>
              ))}
            </div>
            <Button
              onClick={() => setShowLogModal(true)}
              className="bg-indigo-500 hover:bg-indigo-400 text-white font-semibold rounded-xl px-4 shadow-md shadow-indigo-500/20 transition-all group"
            >
              <Plus className="mr-1.5 h-4 w-4 group-hover:rotate-90 transition-transform duration-300" />
              Log Sleep
            </Button>
          </div>
        </motion.header>

        {/* Key Metrics Row */}
        <motion.div variants={itemVariants}>
          {loadingAnalytics ? (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Sleep Score */}
              <div className="col-span-2 lg:col-span-1 bg-card border border-border rounded-2xl p-4 flex flex-col items-center justify-center gap-1 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent" />
                <div className="relative">
                  <svg width="80" height="80" viewBox="0 0 80 80" className="-rotate-90">
                    <circle cx="40" cy="40" r="32" fill="none" stroke="hsl(217.2 32.6% 17.5%)" strokeWidth="7" />
                    <circle
                      cx="40" cy="40" r="32" fill="none"
                      stroke={scoreColor(analytics?.avgSleepScore)}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 32}`}
                      strokeDashoffset={`${2 * Math.PI * 32 * (1 - (analytics?.avgSleepScore ?? 0) / 100)}`}
                      style={{ transition: "stroke-dashoffset 0.8s ease" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black text-foreground">{analytics?.avgSleepScore != null ? Math.round(analytics.avgSleepScore) : "—"}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-foreground">Sleep Score</span>
                <span className="text-[10px] font-semibold" style={{ color: scoreColor(analytics?.avgSleepScore) }}>
                  {scoreLabel(analytics?.avgSleepScore)}
                </span>
              </div>

              {/* Duration */}
              <div className="bg-card border border-border rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-indigo-400" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Duration</span>
                </div>
                <div>
                  <p className="text-2xl font-black text-foreground">{fmtDuration(analytics?.avgDurationMinutes)}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">avg / night</p>
                </div>
                <div className="text-[10px] font-semibold mt-1">
                  {analytics?.avgDurationMinutes != null ? (
                    analytics.avgDurationMinutes >= 420 && analytics.avgDurationMinutes <= 540
                      ? <span className="text-emerald-400 flex items-center gap-0.5"><CheckCircle2 className="h-3 w-3" />In optimal range</span>
                      : analytics.avgDurationMinutes < 420
                        ? <span className="text-rose-400 flex items-center gap-0.5"><AlertTriangle className="h-3 w-3" />Below target</span>
                        : <span className="text-amber-400 flex items-center gap-0.5"><TrendingUp className="h-3 w-3" />Above target</span>
                  ) : <span className="text-muted-foreground">No data</span>}
                </div>
              </div>

              {/* Quality */}
              <div className="bg-card border border-border rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="h-4 w-4 text-amber-400" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Quality</span>
                </div>
                <div>
                  <p className="text-2xl font-black text-foreground">
                    {analytics?.avgQuality != null ? analytics.avgQuality.toFixed(1) : "—"}
                    <span className="text-sm font-normal text-muted-foreground">/10</span>
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">avg quality rating</p>
                </div>
                <div className="h-1.5 bg-border rounded-full mt-2">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-700"
                    style={{ width: `${((analytics?.avgQuality ?? 0) / 10) * 100}%` }}
                  />
                </div>
              </div>

              {/* Sleep Debt */}
              <div className="bg-card border border-border rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sleep Debt</span>
                </div>
                <div>
                  <p className="text-2xl font-black text-foreground">
                    {debtHours != null ? `${debtHours}h` : "—"}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">accumulated deficit</p>
                </div>
                <span className={`text-[10px] font-semibold mt-1 ${debtHours == null ? "text-muted-foreground" : debtHours === 0 ? "text-emerald-400" : debtHours < 5 ? "text-amber-400" : "text-rose-400"}`}>
                  {debtHours == null ? "No data" : debtHours === 0 ? "No debt — great!" : debtHours < 5 ? "Manageable" : "High — prioritize sleep"}
                </span>
              </div>

              {/* Consistency */}
              <div className="bg-card border border-border rounded-2xl p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Consistency</span>
                </div>
                <div>
                  <p className="text-2xl font-black text-foreground">
                    {analytics?.consistencyScore != null ? `${analytics.consistencyScore}` : "—"}
                    {analytics?.consistencyScore != null && <span className="text-sm font-normal text-muted-foreground">/100</span>}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">schedule regularity</p>
                </div>
                <div className="h-1.5 bg-border rounded-full mt-2">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-700"
                    style={{ width: `${analytics?.consistencyScore ?? 0}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Charts Row */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Sleep Duration + Quality Trend */}
          <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-5">
            <h2 className="text-sm font-bold text-foreground mb-1">Sleep Duration & Quality</h2>
            <p className="text-xs text-muted-foreground mb-4">Hours slept and quality rating over time</p>
            {loadingAnalytics ? (
              <Skeleton className="h-52 w-full rounded-xl" />
            ) : trendData.length === 0 ? (
              <div className="h-52 flex flex-col items-center justify-center text-muted-foreground gap-2">
                <BedDouble className="h-8 w-8 opacity-30" />
                <p className="text-sm">No sleep data yet — log your first night!</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={trendData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217.2 32.6% 17.5%)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="dur" domain={[0, 12]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} unit="h" />
                  <YAxis yAxisId="qual" orientation="right" domain={[0, 10]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [n === "hours" ? `${v}h` : v, n === "hours" ? "Duration" : "Quality"]} />
                  <ReferenceLine yAxisId="dur" y={7} stroke="#34d399" strokeDasharray="4 4" strokeOpacity={0.5} label={{ value: "7h target", position: "right", fontSize: 9, fill: "#34d399" }} />
                  <Area yAxisId="dur" type="monotone" dataKey="hours" fill={`${SLEEP_COLOR}20`} stroke={SLEEP_COLOR} strokeWidth={2} dot={false} name="hours" isAnimationActive={false} />
                  <Line yAxisId="qual" type="monotone" dataKey="quality" stroke={QUALITY_COLOR} strokeWidth={2} dot={{ fill: QUALITY_COLOR, r: 3 }} name="quality" isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Sleep Score Trend */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h2 className="text-sm font-bold text-foreground mb-1">Sleep Score Trend</h2>
            <p className="text-xs text-muted-foreground mb-4">Computed from duration, quality & awakenings</p>
            {loadingAnalytics ? (
              <Skeleton className="h-52 w-full rounded-xl" />
            ) : trendData.length === 0 ? (
              <div className="h-52 flex items-center justify-center text-muted-foreground">
                <p className="text-sm text-center">Log sleep to see your score trend</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={trendData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={SCORE_COLOR} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={SCORE_COLOR} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217.2 32.6% 17.5%)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}`, "Sleep Score"]} />
                  <Area type="monotone" dataKey="sleepScore" stroke={SCORE_COLOR} strokeWidth={2} fill="url(#scoreGrad)" dot={false} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Patterns + Correlation Row */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Bedtime Pattern */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h2 className="text-sm font-bold text-foreground mb-4">Sleep Pattern</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                    <Moon className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Avg Bedtime</p>
                    <p className="text-lg font-black text-foreground">{fmtTime(analytics?.bedtimePattern)}</p>
                  </div>
                </div>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <Sun className="h-4 w-4 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Avg Wake Time</p>
                    <p className="text-lg font-black text-foreground">{fmtTime(analytics?.wakePattern)}</p>
                  </div>
                </div>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <Clock className="h-4 w-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Logs</p>
                  <p className="text-lg font-black text-foreground">{analytics?.totalLogs ?? 0} <span className="text-sm font-normal text-muted-foreground">nights</span></p>
                </div>
              </div>
            </div>
          </div>

          {/* Quality Distribution Bar Chart */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h2 className="text-sm font-bold text-foreground mb-1">Quality Distribution</h2>
            <p className="text-xs text-muted-foreground mb-4">How often you rate each quality level</p>
            {loadingLogs ? (
              <Skeleton className="h-40 w-full rounded-xl" />
            ) : logs.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">No data</div>
            ) : (
              <ResponsiveContainer width="100%" height={170}>
                <BarChart
                  data={Array.from({ length: 10 }, (_, i) => ({
                    q: i + 1,
                    count: logs.filter((l) => l.quality === i + 1).length,
                  }))}
                  margin={{ top: 0, right: 0, bottom: 0, left: -30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217.2 32.6% 17.5%)" vertical={false} />
                  <XAxis dataKey="q" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} nights`, "Frequency"]} labelFormatter={(l) => `Quality ${l}/10`} />
                  <Bar dataKey="count" fill={SLEEP_COLOR} radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Wellness Correlation */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <h2 className="text-sm font-bold text-foreground">Wellness Correlation</h2>
            </div>
            {corrValue == null ? (
              <div className="flex flex-col items-center justify-center h-32 text-center gap-2">
                <Activity className="h-8 w-8 text-muted-foreground opacity-30" />
                <p className="text-xs text-muted-foreground">Log at least 5 nights with wellness check-ins to see correlation</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center">
                  <div className="relative w-28 h-28">
                    <svg viewBox="0 0 100 100" width="112" height="112" className="-rotate-90">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(217.2 32.6% 17.5%)" strokeWidth="10" />
                      <circle
                        cx="50" cy="50" r="40" fill="none"
                        stroke={corrSign === "positive" ? "#34d399" : "#f43f5e"}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 40}`}
                        strokeDashoffset={`${2 * Math.PI * 40 * (1 - (corrStrength ?? 0))}`}
                        style={{ transition: "stroke-dashoffset 0.8s ease" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-black text-foreground">{corrValue >= 0 ? "+" : ""}{(corrValue * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${corrSign === "positive" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                    {corrSign === "positive" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {corrSign === "positive" ? "Positive" : "Negative"} correlation
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    {corrStrength != null && corrStrength >= 0.5
                      ? `Strong ${corrSign} link between your sleep quality and wellness scores.`
                      : corrStrength != null && corrStrength >= 0.25
                        ? `Moderate ${corrSign} relationship with wellness scores.`
                        : `Weak correlation with wellness scores so far.`}
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Sleep Log History */}
        <motion.div variants={itemVariants}>
          <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">Recent Sleep Logs</h2>
          {loadingLogs ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
            </div>
          ) : logs.length === 0 ? (
            <div className="bg-card border border-border rounded-2xl p-10 text-center">
              <BedDouble className="h-10 w-10 text-muted-foreground opacity-30 mx-auto mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">No sleep logs yet</p>
              <p className="text-xs text-muted-foreground mb-4">Start logging your sleep to see trends and analytics</p>
              <Button
                onClick={() => setShowLogModal(true)}
                className="bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl"
              >
                <Plus className="mr-1.5 h-4 w-4" />Log Tonight's Sleep
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map((log: SleepLog) => {
                const isExpanded = expandedLog === log.id;
                const sc = log.sleepScore;
                return (
                  <div key={log.id} className="bg-card border border-border rounded-xl overflow-hidden transition-all">
                    <div
                      className="flex items-center gap-4 px-4 py-3 cursor-pointer hover:bg-white/[0.02]"
                      onClick={() => setExpandedLog(isExpanded ? null : log.id)}
                    >
                      {/* Score ring */}
                      <div className="relative w-10 h-10 shrink-0">
                        <svg width="40" height="40" viewBox="0 0 40 40" className="-rotate-90">
                          <circle cx="20" cy="20" r="16" fill="none" stroke="hsl(217.2 32.6% 17.5%)" strokeWidth="4" />
                          <circle
                            cx="20" cy="20" r="16" fill="none"
                            stroke={scoreColor(sc)}
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 16}`}
                            strokeDashoffset={`${2 * Math.PI * 16 * (1 - (sc ?? 0) / 100)}`}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-[10px] font-black" style={{ color: scoreColor(sc) }}>{sc != null ? Math.round(sc) : "—"}</span>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-foreground">
                            {format(parseISO(log.date), "EEE, MMM d")}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ backgroundColor: `${scoreColor(sc)}15`, color: scoreColor(sc) }}>
                            {scoreLabel(sc)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Moon className="h-3 w-3" />{fmtTime(log.bedtime)}
                          </span>
                          <Minus className="h-2.5 w-2.5 text-muted-foreground/50" />
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Sun className="h-3 w-3" />{fmtTime(log.wakeTime)}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />{fmtDuration(log.durationMinutes)}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Star className="h-3 w-3 text-amber-400" />{log.quality}/10
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(log.id); }}
                          className="text-muted-foreground hover:text-rose-400 transition-colors p-1 rounded-lg hover:bg-rose-500/10"
                          title="Delete log"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </div>
                    </div>

                    {/* Expanded detail */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-3 pt-1 border-t border-border/50 grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                              { label: "Deep Sleep", value: log.deepSleepMinutes != null ? `${log.deepSleepMinutes}m` : "—", color: "#818cf8" },
                              { label: "REM Sleep",  value: log.remSleepMinutes  != null ? `${log.remSleepMinutes}m`  : "—", color: "#34d399" },
                              { label: "Awakenings", value: log.awakenings != null ? `${log.awakenings}×` : "—", color: "#f59e0b" },
                              { label: "Notes",      value: log.notes || "—", color: "#94a3b8" },
                            ].map(({ label, value, color }) => (
                              <div key={label}>
                                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-0.5">{label}</p>
                                <p className="text-sm font-semibold" style={{ color }}>{value}</p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </motion.div>
    </>
  );
}
