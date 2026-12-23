import { useGetScoreHistory, useGetAdvancedAnalytics } from "@workspace/api-client-react";
import type {
  AdvancedAnalyticsResponse,
  ImprovementMetric,
  BenchmarkMetric,
} from "@workspace/api-client-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, ComposedChart,
} from "recharts";
import { format, parseISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp, TrendingDown, Minus, Activity, Droplets, Zap, Dumbbell,
  Moon, Heart, Brain, AlertTriangle, CheckCircle2, Target, BarChart3,
  Calendar, Flame, Trophy, ArrowUpRight, ArrowDownRight, Gauge,
} from "lucide-react";

// ── Constants ────────────────────────────────────────────────────────────────

const SCORE_CONFIG = [
  { key: "gutScore",     label: "Gut Health",    color: "#10b981", gradientId: "colorGut",     icon: Droplets, description: "Digestion & microbiome" },
  { key: "skinScore",    label: "Skin Vitality",  color: "#0ea5e9", gradientId: "colorSkin",    icon: Activity, description: "Condition & clarity" },
  { key: "habitScore",   label: "Habit Score",    color: "#a855f7", gradientId: "colorHabit",   icon: Zap,      description: "Protocol adherence" },
  { key: "fitnessScore", label: "Fitness",        color: "#f59e0b", gradientId: "colorFitness", icon: Dumbbell, description: "Activity & energy" },
] as const;

type ScoreKey = (typeof SCORE_CONFIG)[number]["key"];

const TABS = ["Trends", "Improvements", "Habits", "Benchmarks", "Consistency"] as const;
type Tab = (typeof TABS)[number];

const TIMEFRAMES = [
  { label: "30 Days", value: 30 },
  { label: "90 Days", value: 90 },
  { label: "180 Days", value: 180 },
] as const;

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

function getQuality(score: number | null | undefined) {
  if (score == null) return "—";
  if (score >= 81) return "Excellent";
  if (score >= 61) return "Good";
  if (score >= 41) return "Fair";
  if (score >= 21) return "Poor";
  return "Critical";
}

function getQualityColor(score: number | null | undefined) {
  if (score == null) return "text-slate-500";
  if (score >= 81) return "text-emerald-400";
  if (score >= 61) return "text-green-400";
  if (score >= 41) return "text-yellow-400";
  if (score >= 21) return "text-orange-400";
  return "text-red-400";
}

function fmtDate(d: string) {
  try { return format(parseISO(d), "MMM d"); } catch { return d; }
}

function fmtPct(n: number) {
  return `${n >= 0 ? "+" : ""}${Math.round(n)}%`;
}

// ── Sub-components ───────────────────────────────────────────────────────────

function ChartSkeleton({ height = 280 }: { height?: number }) {
  return <Skeleton className="w-full rounded-xl bg-white/5" style={{ height }} />;
}

function EmptyChart({ height = 260 }: { height?: number }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 text-slate-500" style={{ height }}>
      <Activity className="w-8 h-8 opacity-30" />
      <p className="text-sm">No data for this period yet</p>
      <p className="text-xs opacity-60">Complete a daily check-in to start tracking</p>
    </div>
  );
}

function DeltaCard({
  label, metric, higherIsBetter = true, icon: Icon, color,
}: {
  label: string;
  metric: ImprovementMetric;
  higherIsBetter?: boolean;
  icon?: React.ElementType;
  color?: string;
}) {
  const positive = higherIsBetter ? metric.delta >= 0 : metric.delta <= 0;
  const neutral = Math.abs(metric.delta) < 0.5;
  const pct = metric.percentChange;

  return (
    <div className="rounded-2xl border border-white/8 bg-white/3 p-4 space-y-3">
      <div className="flex items-center gap-2">
        {Icon && (
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color ?? "#10b981"}20` }}>
            <Icon className="w-3.5 h-3.5" style={{ color: color ?? "#10b981" }} />
          </div>
        )}
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <div className="ml-auto">
          {neutral ? (
            <span className="flex items-center gap-0.5 text-slate-500 text-xs"><Minus className="w-3 h-3" /> Stable</span>
          ) : positive ? (
            <span className="flex items-center gap-0.5 text-emerald-400 text-xs font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5" />{fmtPct(Math.abs(pct))}
            </span>
          ) : (
            <span className="flex items-center gap-0.5 text-red-400 text-xs font-semibold">
              <ArrowDownRight className="w-3.5 h-3.5" />{fmtPct(Math.abs(pct))}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-end gap-3">
        <div>
          <p className="text-2xl font-bold">{Math.round(metric.current)}</p>
          <p className="text-xs text-slate-600 mt-0.5">Current avg</p>
        </div>
        <div className="text-right ml-auto">
          <p className="text-base font-medium text-slate-500">{Math.round(metric.previous)}</p>
          <p className="text-xs text-slate-600 mt-0.5">Prior period</p>
        </div>
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color ?? "#10b981" }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, metric.current)}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function BenchmarkCard({ label, metric, color }: { label: string; metric: BenchmarkMetric; color: string }) {
  const pct = (metric.score / Math.max(metric.target, 1)) * 100;
  const capped = Math.min(100, pct);

  return (
    <div className="rounded-2xl border border-white/8 bg-white/3 p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-xs text-slate-500 mt-0.5">{metric.label}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold" style={{ color }}>{metric.score}</p>
          <p className="text-xs text-slate-500">/ {metric.target} target</p>
        </div>
      </div>
      <div className="h-2 w-full rounded-full bg-white/8 overflow-hidden mb-3">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${capped}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Gauge className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-xs text-slate-400">Percentile</span>
        </div>
        <div className={`text-sm font-bold ${
          metric.percentile >= 70 ? "text-emerald-400" :
          metric.percentile >= 40 ? "text-yellow-400" : "text-red-400"
        }`}>
          {metric.percentile}th
        </div>
      </div>
    </div>
  );
}

// ── Tabs ─────────────────────────────────────────────────────────────────────

function TrendsTab({ data, days }: { data: AdvancedAnalyticsResponse; days: number }) {
  const [activeScores, setActiveScores] = useState<Set<ScoreKey>>(
    new Set(["gutScore", "skinScore", "habitScore", "fitnessScore"])
  );

  const { data: history, isLoading } = useGetScoreHistory({ days });

  const chartData = useMemo(() => {
    if (!history) return [];
    return history.map((h) => ({ ...h, formattedDate: fmtDate(h.date) }));
  }, [history]);

  const wellness = data.trends.wellness.map(d => ({ ...d, formattedDate: fmtDate(d.date) }));
  const vitals   = data.trends.vitals.map(d => ({ ...d, formattedDate: fmtDate(d.date) }));
  const symptoms = data.trends.symptoms.map(d => ({ ...d, formattedDate: fmtDate(d.date) }));
  const sleep    = data.trends.sleep.map(d => ({ ...d, formattedDate: fmtDate(d.date) }));

  const toggleScore = (key: ScoreKey) => {
    setActiveScores((prev) => {
      const next = new Set(prev);
      if (next.has(key) && next.size > 1) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const latestPoint = chartData[chartData.length - 1];

  return (
    <div className="space-y-6">
      {/* Score summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {SCORE_CONFIG.map((cfg) => {
          const Icon = cfg.icon;
          const score = latestPoint?.[cfg.key];
          return (
            <motion.div
              key={cfg.key}
              onClick={() => toggleScore(cfg.key)}
              className={`relative overflow-hidden rounded-2xl border p-4 cursor-pointer transition-all ${
                activeScores.has(cfg.key) ? "border-white/10 bg-white/5" : "border-white/5 bg-white/2 opacity-50"
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-0.5" style={{ backgroundColor: cfg.color }} />
              <div className="flex items-start justify-between mb-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${cfg.color}20` }}>
                  <Icon className="w-4 h-4" style={{ color: cfg.color }} />
                </div>
              </div>
              <p className="text-xs text-slate-500 mb-0.5">{cfg.label}</p>
              {isLoading ? (
                <Skeleton className="h-7 w-16 bg-white/10 rounded-lg" />
              ) : (
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold">{score != null ? Math.round(score) : "—"}</span>
                  <span className={`text-xs mb-1 font-medium ${getQualityColor(score)}`}>{getQuality(score)}</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
      <p className="text-xs text-slate-600 -mt-3">Tap a card to toggle score on the chart</p>

      {/* Main multi-score area chart */}
      <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="p-5 pb-2">
          <h3 className="font-semibold text-sm">Wellness Score Trends</h3>
          <p className="text-xs text-slate-500 mt-0.5">All four wellness scores over the period</p>
        </div>
        <div className="p-4 pt-1">
          {isLoading ? <ChartSkeleton height={300} /> : chartData.length === 0 ? <EmptyChart height={300} /> : (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData} margin={{ top: 10, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  {SCORE_CONFIG.map((cfg) => (
                    <linearGradient key={cfg.gradientId} id={cfg.gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={cfg.color} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={cfg.color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="formattedDate" {...axisStyle} />
                <YAxis {...axisStyle} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} />
                <Tooltip contentStyle={chartTooltipStyle} cursor={{ stroke: "rgba(255,255,255,0.1)", strokeWidth: 1 }} />
                <Legend formatter={(v) => <span style={{ color: "#94a3b8", fontSize: 11 }}>{v}</span>} wrapperStyle={{ paddingTop: 12 }} />
                {SCORE_CONFIG.filter((c) => activeScores.has(c.key)).map((cfg) => (
                  <Area key={cfg.key} type="monotone" dataKey={cfg.key} name={cfg.label}
                    stroke={cfg.color} strokeWidth={2} dot={false} activeDot={{ r: 5, strokeWidth: 0 }}
                    fillOpacity={1} fill={`url(#${cfg.gradientId})`} connectNulls isAnimationActive={false} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Vitals trends */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
          <div className="p-4 pb-2">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-400" /> Vitals Trends
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Stress, energy & hydration levels</p>
          </div>
          <div className="p-3 pt-0">
            {vitals.length === 0 ? <EmptyChart height={200} /> : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={vitals} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="formattedDate" {...axisStyle} />
                  <YAxis {...axisStyle} domain={[0, 10]} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Legend formatter={(v) => <span style={{ color: "#94a3b8", fontSize: 10 }}>{v}</span>} />
                  <Line type="monotone" dataKey="stress" name="Stress" stroke="#ef4444" strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
                  <Line type="monotone" dataKey="energy" name="Energy" stroke="#f59e0b" strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
                  <Line type="monotone" dataKey="gutHealth" name="Gut" stroke="#10b981" strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
          <div className="p-4 pb-2">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Moon className="w-4 h-4 text-indigo-400" /> Sleep Quality
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Sleep score & duration over time</p>
          </div>
          <div className="p-3 pt-0">
            {sleep.length === 0 ? <EmptyChart height={200} /> : (
              <ResponsiveContainer width="100%" height={200}>
                <ComposedChart data={sleep} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="formattedDate" {...axisStyle} />
                  <YAxis yAxisId="score" {...axisStyle} domain={[0, 100]} />
                  <YAxis yAxisId="hours" orientation="right" {...axisStyle} domain={[0, 12]} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Legend formatter={(v) => <span style={{ color: "#94a3b8", fontSize: 10 }}>{v}</span>} />
                  <Bar yAxisId="hours" dataKey="duration" name="Hours" fill="#6366f1" fillOpacity={0.35} radius={[2, 2, 0, 0]} isAnimationActive={false} />
                  <Line yAxisId="score" type="monotone" dataKey="score" name="Sleep Score" stroke="#a78bfa" strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Symptom trends */}
      <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="p-4 pb-2">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Brain className="w-4 h-4 text-purple-400" /> Symptom Tracking
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Acne, fatigue, mood, bloating & brain fog (lower is better)</p>
        </div>
        <div className="p-3 pt-0">
          {symptoms.length === 0 ? <EmptyChart height={220} /> : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={symptoms} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="formattedDate" {...axisStyle} />
                <YAxis {...axisStyle} domain={[0, 10]} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend formatter={(v) => <span style={{ color: "#94a3b8", fontSize: 10 }}>{v}</span>} />
                <Line type="monotone" dataKey="acne"     name="Acne"      stroke="#f97316" strokeWidth={1.5} dot={false} connectNulls isAnimationActive={false} />
                <Line type="monotone" dataKey="fatigue"  name="Fatigue"   stroke="#94a3b8" strokeWidth={1.5} dot={false} connectNulls isAnimationActive={false} />
                <Line type="monotone" dataKey="mood"     name="Mood"      stroke="#22d3ee" strokeWidth={1.5} dot={false} connectNulls isAnimationActive={false} />
                <Line type="monotone" dataKey="bloating" name="Bloating"  stroke="#fb7185" strokeWidth={1.5} dot={false} connectNulls isAnimationActive={false} />
                <Line type="monotone" dataKey="brainFog" name="Brain Fog" stroke="#c084fc" strokeWidth={1.5} dot={false} connectNulls isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Radar snapshot */}
      {wellness.length > 0 && (
        <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
          <div className="p-4 pb-2">
            <h3 className="font-semibold text-sm">Current Period Profile</h3>
            <p className="text-xs text-slate-500 mt-0.5">Most recent wellness snapshot</p>
          </div>
          <div className="p-3 pt-0">
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={[
                { subject: "Gut",     value: Math.round(wellness[wellness.length - 1]?.gut ?? 0),     fullMark: 100 },
                { subject: "Skin",    value: Math.round(wellness[wellness.length - 1]?.skin ?? 0),    fullMark: 100 },
                { subject: "Habit",   value: Math.round(wellness[wellness.length - 1]?.habit ?? 0),   fullMark: 100 },
                { subject: "Fitness", value: Math.round(wellness[wellness.length - 1]?.fitness ?? 0), fullMark: 100 },
                { subject: "Overall", value: Math.round(wellness[wellness.length - 1]?.overall ?? 0), fullMark: 100 },
              ]} margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 9 }} tickCount={3} stroke="transparent" />
                <Radar name="Wellness" dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.2} dot={{ r: 3, fill: "#10b981", strokeWidth: 0 }} isAnimationActive={false} />
                <Tooltip contentStyle={chartTooltipStyle} formatter={(v: number) => [`${v}`, "Score"]} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

function ImprovementsTab({ data }: { data: AdvancedAnalyticsResponse }) {
  const imp = data.improvements;
  const metrics: Array<{
    key: keyof typeof imp;
    label: string;
    icon: React.ElementType;
    color: string;
    higherIsBetter?: boolean;
  }> = [
    { key: "overall",   label: "Overall Wellness",   icon: Activity,       color: "#10b981" },
    { key: "gut",       label: "Gut Health",         icon: Droplets,       color: "#10b981" },
    { key: "skin",      label: "Skin Vitality",      icon: Activity,       color: "#0ea5e9" },
    { key: "habit",     label: "Habit Adherence",    icon: CheckCircle2,   color: "#a855f7" },
    { key: "fitness",   label: "Fitness Score",      icon: Dumbbell,       color: "#f59e0b" },
    { key: "energy",    label: "Energy Levels",      icon: Zap,            color: "#fbbf24" },
    { key: "sleep",     label: "Sleep Quality",      icon: Moon,           color: "#6366f1" },
    { key: "hydration", label: "Hydration",          icon: Droplets,       color: "#22d3ee" },
    { key: "stress",    label: "Stress (lower = better)", icon: Brain,     color: "#ef4444", higherIsBetter: false },
  ];

  const positiveCount = metrics.filter((m) => {
    const metric = imp[m.key];
    const isGood = m.higherIsBetter === false ? metric.delta <= 0 : metric.delta >= 0;
    return isGood && Math.abs(metric.delta) >= 0.5;
  }).length;

  return (
    <div className="space-y-6">
      {/* Summary banner */}
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
          <TrendingUp className="w-6 h-6 text-emerald-400" />
        </div>
        <div>
          <p className="font-semibold text-emerald-300">
            {positiveCount} of {metrics.length} metrics improved
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Comparing current {data.period.days}-day period vs. prior {data.period.days}-day period
          </p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-2xl font-bold text-emerald-400">{Math.round((positiveCount / metrics.length) * 100)}%</p>
          <p className="text-xs text-slate-500">improvement rate</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {metrics.map((m) => (
          <DeltaCard
            key={m.key}
            label={m.label}
            metric={imp[m.key]}
            higherIsBetter={m.higherIsBetter}
            icon={m.icon}
            color={m.color}
          />
        ))}
      </div>

      {/* Waterfall bar chart */}
      <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="p-4 pb-2">
          <h3 className="font-semibold text-sm">Period-over-Period Change</h3>
          <p className="text-xs text-slate-500 mt-0.5">Delta in each metric vs. prior period</p>
        </div>
        <div className="p-3 pt-0">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={metrics.map((m) => ({
                name: m.label.split(" ")[0],
                delta: Math.round(imp[m.key].delta * (m.higherIsBetter === false ? -1 : 1) * 10) / 10,
                color: imp[m.key].delta >= 0 ? "#10b981" : "#ef4444",
              }))}
              margin={{ top: 6, right: 4, left: -24, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" {...axisStyle} />
              <YAxis {...axisStyle} />
              <Tooltip
                contentStyle={chartTooltipStyle}
                formatter={(v: number) => [`${v >= 0 ? "+" : ""}${v}`, "Change"]}
              />
              <Bar dataKey="delta" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                {metrics.map((m, i) => (
                  <rect key={i} fill={imp[m.key].delta >= 0 ? "#10b981" : "#ef4444"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function HabitsTab({ data }: { data: AdvancedAnalyticsResponse }) {
  const { habits } = data;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Overall Rate",   value: `${habits.overallRate}%`,  icon: Target,    color: "#10b981" },
          { label: "Total Logs",     value: habits.totalLogs,          icon: BarChart3, color: "#0ea5e9" },
          { label: "Completed",      value: habits.completedLogs,      icon: CheckCircle2, color: "#a855f7" },
          { label: "Habit Types",    value: habits.byType.length,      icon: Zap,       color: "#f59e0b" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-white/8 bg-white/3 p-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: `${color}20` }}>
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Habit type breakdown */}
      {habits.byType.length > 0 && (
        <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
          <div className="p-4 pb-2">
            <h3 className="font-semibold text-sm">Adherence by Habit Type</h3>
            <p className="text-xs text-slate-500 mt-0.5">Completion rate and current streak per habit</p>
          </div>
          <div className="p-4 pt-2 space-y-4">
            {habits.byType.map((h) => {
              const color = h.rate >= 80 ? "#10b981" : h.rate >= 60 ? "#f59e0b" : "#ef4444";
              return (
                <div key={h.habitType}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-sm font-medium capitalize">{h.habitType}</span>
                      {h.streak > 2 && (
                        <span className="flex items-center gap-0.5 text-xs text-orange-400">
                          <Flame className="w-3 h-3" />{h.streak}d
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500">{h.completed}/{h.total}</span>
                      <span className="text-sm font-bold" style={{ color }}>{h.rate}%</span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/8 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${h.rate}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Habit type bar chart */}
      {habits.byType.length > 0 && (
        <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
          <div className="p-4 pb-2">
            <h3 className="font-semibold text-sm">Completion Rate by Type</h3>
          </div>
          <div className="p-3 pt-0">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={habits.byType.map(h => ({
                  name: h.habitType.length > 10 ? h.habitType.slice(0, 9) + "…" : h.habitType,
                  rate: h.rate,
                }))}
                margin={{ top: 6, right: 4, left: -24, bottom: 0 }}
                layout="vertical"
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" {...axisStyle} domain={[0, 100]} />
                <YAxis type="category" dataKey="name" {...axisStyle} width={80} />
                <Tooltip contentStyle={chartTooltipStyle} formatter={(v: number) => [`${v}%`, "Rate"]} />
                <Bar dataKey="rate" fill="#a855f7" fillOpacity={0.8} radius={[0, 4, 4, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Weekly habit trend */}
      {habits.weeklyTrend.length > 0 && (
        <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
          <div className="p-4 pb-2">
            <h3 className="font-semibold text-sm">Weekly Habit Completion Trend</h3>
            <p className="text-xs text-slate-500 mt-0.5">Average completion rate per week</p>
          </div>
          <div className="p-3 pt-0">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={habits.weeklyTrend.map(w => ({ ...w, formattedWeek: fmtDate(w.week) }))} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHabitTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="formattedWeek" {...axisStyle} />
                <YAxis {...axisStyle} domain={[0, 100]} />
                <Tooltip contentStyle={chartTooltipStyle} formatter={(v: number) => [`${Math.round(v)}%`, "Completion"]} />
                <Area type="monotone" dataKey="value" stroke="#a855f7" strokeWidth={2} fill="url(#colorHabitTrend)" connectNulls isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

function BenchmarksTab({ data }: { data: AdvancedAnalyticsResponse }) {
  const { benchmarks } = data;

  const entries: Array<{ key: keyof typeof benchmarks; label: string; color: string }> = [
    { key: "overall",   label: "Overall Wellness", color: "#10b981" },
    { key: "gut",       label: "Gut Health",       color: "#34d399" },
    { key: "skin",      label: "Skin Vitality",    color: "#0ea5e9" },
    { key: "habit",     label: "Habit Adherence",  color: "#a855f7" },
    { key: "fitness",   label: "Fitness",          color: "#f59e0b" },
    { key: "hydration", label: "Hydration",        color: "#22d3ee" },
    { key: "sleep",     label: "Sleep Quality",    color: "#6366f1" },
    { key: "stress",    label: "Stress Resilience",color: "#ef4444" },
  ];

  const avgPercentile = Math.round(
    entries.reduce((s, e) => s + benchmarks[e.key].percentile, 0) / entries.length
  );

  return (
    <div className="space-y-6">
      {/* Percentile banner */}
      <div className="rounded-2xl border border-white/8 bg-white/3 p-5 flex items-center gap-5">
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
            <circle cx="40" cy="40" r="33" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle
              cx="40" cy="40" r="33"
              fill="none"
              stroke={avgPercentile >= 70 ? "#10b981" : avgPercentile >= 40 ? "#f59e0b" : "#ef4444"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${(avgPercentile / 100) * 207} 207`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold">{avgPercentile}</span>
          </div>
        </div>
        <div>
          <p className="text-sm text-slate-400">Average Percentile</p>
          <p className="text-2xl font-bold mt-0.5">
            {avgPercentile >= 70 ? "Top Performer" : avgPercentile >= 50 ? "Above Average" : avgPercentile >= 30 ? "On Track" : "Building Up"}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            You rank in the {avgPercentile}th percentile across all wellness metrics
          </p>
        </div>
        <div className="ml-auto hidden sm:flex flex-col items-center">
          <Trophy className={`w-8 h-8 ${avgPercentile >= 70 ? "text-yellow-400" : "text-slate-600"}`} />
        </div>
      </div>

      {/* Benchmark cards */}
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        {entries.map(({ key, label, color }) => (
          <BenchmarkCard key={key} label={label} metric={benchmarks[key]} color={color} />
        ))}
      </div>

      {/* Percentile radar */}
      <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
        <div className="p-4 pb-2">
          <h3 className="font-semibold text-sm">Benchmark Radar</h3>
          <p className="text-xs text-slate-500 mt-0.5">Your score vs. target across all dimensions</p>
        </div>
        <div className="p-3 pt-0">
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={entries.map(e => ({
              subject: e.label.split(" ")[0],
              score: benchmarks[e.key].score,
              target: benchmarks[e.key].target,
              fullMark: 100,
            }))}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 9 }} tickCount={3} stroke="transparent" />
              <Radar name="Your Score" dataKey="score" stroke="#10b981" fill="#10b981" fillOpacity={0.15} dot={{ r: 3, fill: "#10b981", strokeWidth: 0 }} isAnimationActive={false} />
              <Radar name="Target" dataKey="target" stroke="#6366f1" fill="#6366f1" fillOpacity={0.08} strokeDasharray="4 2" dot={false} isAnimationActive={false} />
              <Tooltip contentStyle={chartTooltipStyle} formatter={(v: number) => [`${v}`, "Score"]} />
              <Legend formatter={(v) => <span style={{ color: "#94a3b8", fontSize: 11 }}>{v}</span>} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function ConsistencyTab({ data }: { data: AdvancedAnalyticsResponse }) {
  const { consistency } = data;

  const maxCols = 10;
  const weeks: Array<typeof consistency.calendarData> = [];
  for (let i = 0; i < consistency.calendarData.length; i += maxCols) {
    weeks.push(consistency.calendarData.slice(i, i + maxCols));
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Current Streak",    value: `${consistency.checkInStreak}d`, icon: Flame,        color: "#f59e0b" },
          { label: "Longest Streak",    value: `${consistency.longestStreak}d`, icon: Trophy,       color: "#10b981" },
          { label: "Total Check-ins",   value: consistency.totalCheckIns,       icon: CheckCircle2, color: "#0ea5e9" },
          { label: "Consistency Score", value: `${consistency.consistencyScore}`, icon: Target,     color: "#a855f7" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-white/8 bg-white/3 p-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: `${color}20` }}>
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Check-in rate bar */}
      <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-sm">Check-in Rate</h3>
            <p className="text-xs text-slate-500 mt-0.5">Days with a check-in vs. total period days</p>
          </div>
          <span className="text-2xl font-bold text-emerald-400">{consistency.checkInRate}%</span>
        </div>
        <div className="h-3 w-full rounded-full bg-white/8 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-emerald-500"
            initial={{ width: 0 }}
            animate={{ width: `${consistency.checkInRate}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-600">
          <span>0%</span><span>50%</span><span>100%</span>
        </div>
      </div>

      {/* Calendar heatmap */}
      <div className="rounded-2xl border border-white/8 bg-white/3 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-slate-400" />
          <h3 className="font-semibold text-sm">Activity Heatmap</h3>
          <span className="text-xs text-slate-500 ml-1">Last 70 days</span>
        </div>
        <div className="space-y-1.5 overflow-x-auto">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex gap-1.5">
              {week.map((day) => {
                const score = day.score;
                const bg = !day.hasCheckin
                  ? "bg-white/5"
                  : score == null ? "bg-emerald-700/40"
                  : score >= 80 ? "bg-emerald-400"
                  : score >= 60 ? "bg-emerald-500/70"
                  : score >= 40 ? "bg-yellow-500/60"
                  : "bg-red-500/50";
                return (
                  <div
                    key={day.date}
                    title={`${day.date}${day.score != null ? ` · Score: ${day.score}` : !day.hasCheckin ? " · No check-in" : " · Checked in"}`}
                    className={`w-7 h-7 rounded-md flex-shrink-0 ${bg} border border-white/5 transition-opacity hover:opacity-80 cursor-default`}
                  />
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 mt-4">
          <span className="text-xs text-slate-500">Less</span>
          {["bg-white/5", "bg-yellow-500/60", "bg-emerald-500/70", "bg-emerald-400"].map((c, i) => (
            <div key={i} className={`w-4 h-4 rounded-sm ${c} border border-white/5`} />
          ))}
          <span className="text-xs text-slate-500">More</span>
        </div>
      </div>

      {/* Risk / alert summary */}
      {data.risks.byCategory.length > 0 && (
        <div className="rounded-2xl border border-white/8 bg-white/3 overflow-hidden">
          <div className="p-4 pb-2">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-400" /> AI Alert Summary
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {data.risks.totalAlerts} alerts generated · {data.risks.criticalAlerts} critical · {data.risks.readRate}% read
            </p>
          </div>
          <div className="p-4 pt-2 space-y-3">
            {data.risks.byCategory.map((cat) => (
              <div key={cat.category} className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-300 w-24 capitalize flex-shrink-0">{cat.category}</span>
                <div className="flex-1 h-2 rounded-full bg-white/8 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-orange-500/70"
                    style={{ width: `${Math.min(100, (cat.count / Math.max(data.risks.totalAlerts, 1)) * 100)}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400 w-8 text-right">{cat.count}</span>
                {cat.critical > 0 && (
                  <span className="text-xs text-red-400 flex-shrink-0">{cat.critical} crit</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function Analytics() {
  const [activeTab, setActiveTab] = useState<Tab>("Trends");
  const [days, setDays] = useState(90);

  const { data, isLoading, isError } = useGetAdvancedAnalytics({ days });

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-slate-400 mt-1 text-sm">Deep health trends, benchmarks & progress insights</p>
        </div>
        <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/8">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.value}
              onClick={() => setDays(tf.value)}
              className={`relative px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                days === tf.value ? "text-white" : "text-slate-400 hover:text-slate-300"
              }`}
            >
              {days === tf.value && (
                <motion.div
                  layoutId="tfActive"
                  className="absolute inset-0 bg-emerald-500/20 border border-emerald-500/30 rounded-lg"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                />
              )}
              <span className="relative z-10">{tf.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/8 overflow-x-auto pb-px">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`relative px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab ? "text-white" : "text-slate-400 hover:text-slate-300"
            }`}
          >
            {activeTab === tab && (
              <motion.div
                layoutId="tabActive"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400 rounded-t"
                transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
              />
            )}
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-2xl bg-white/5" />)}
          </div>
          <Skeleton className="h-72 rounded-2xl bg-white/5" />
          <div className="grid md:grid-cols-2 gap-4">
            <Skeleton className="h-52 rounded-2xl bg-white/5" />
            <Skeleton className="h-52 rounded-2xl bg-white/5" />
          </div>
        </div>
      ) : isError || !data ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-500">
          <AlertTriangle className="w-10 h-10 opacity-40" />
          <p className="text-sm">Could not load analytics data</p>
          <p className="text-xs opacity-60">Complete a few daily check-ins to unlock insights</p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${days}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {activeTab === "Trends"       && <TrendsTab data={data} days={days} />}
            {activeTab === "Improvements" && <ImprovementsTab data={data} />}
            {activeTab === "Habits"       && <HabitsTab data={data} />}
            {activeTab === "Benchmarks"   && <BenchmarksTab data={data} />}
            {activeTab === "Consistency"  && <ConsistencyTab data={data} />}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
