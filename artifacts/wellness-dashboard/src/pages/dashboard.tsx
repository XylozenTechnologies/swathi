import { useMemo, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useUser } from "@/lib/auth";
import {
  useGetDashboardSummary,
  useGetLatestScores,
  useGetScoreHistory,
  useListRecommendations,
  useListCheckins,
  useGetTodaySymptomLog,
  useListFoodLogs,
  useGetLatestReport,
  useListInsights,
  useGenerateInsights,
  AiInsight,
  SymptomLog,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format, parseISO, formatDistanceToNow } from "date-fns";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
} from "recharts";
import {
  ArrowUpRight, ArrowDownRight, Plus, Flame,
  CheckCircle2, CalendarCheck, TrendingUp, Sparkles,
  Activity, Droplets, Zap, Dumbbell, ClipboardCheck,
  Utensils, ThermometerSun, FileText, ChevronRight,
  Brain, BedDouble, RefreshCw, Target, Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Onboarding, { useOnboarding } from "@/components/onboarding";

function useGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function scoreLabel(val: number): { text: string; color: string } {
  if (val >= 85) return { text: "Excellent", color: "#16a34a" };
  if (val >= 70) return { text: "Good",      color: "#65a30d" };
  if (val >= 55) return { text: "Fair",      color: "#ca8a04" };
  if (val >= 40) return { text: "Poor",      color: "#ea580c" };
  return               { text: "Critical",   color: "#dc2626" };
}

function ProgressRing({
  value, color, size = 54, strokeWidth = 4,
}: { value: number; color: string; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - ((value || 0) / 100) * circumference;
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle strokeWidth={strokeWidth} stroke="currentColor" fill="transparent"
          r={radius} cx={size / 2} cy={size / 2} className="text-border" />
        <circle
          className="transition-all duration-1000 ease-in-out"
          strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" stroke={color} fill="transparent" r={radius} cx={size / 2} cy={size / 2}
        />
      </svg>
    </div>
  );
}

const SCORE_CONFIG = [
  { key: "gutScore",     title: "Gut",     color: "#10b981", icon: Droplets },
  { key: "skinScore",    title: "Skin",    color: "#0ea5e9", icon: Activity },
  { key: "habitScore",   title: "Habits",  color: "#a855f7", icon: Zap      },
  { key: "fitnessScore", title: "Fitness", color: "#f59e0b", icon: Dumbbell },
] as const;

const SCORE_FACTORS: Record<string, string[]> = {
  gut:     ["Digestion 35%", "Sleep quality 20%", "Stress 20%", "Hydration 15%", "Energy 10%"],
  skin:    ["Skin condition 30%", "Hydration 20%", "Sleep 20%", "Stress 15%", "Gut score 15%"],
  habit:   ["Habit adherence 60%", "Energy 20%", "Sleep 20%"],
  fitness: ["Exercise activity 50%", "Energy 25%", "Sleep 15%", "Stress 10%"],
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

const tooltipStyle = {
  backgroundColor: "hsl(222 47% 12%)",
  border: "1px solid hsl(217.2 32.6% 20%)",
  borderRadius: "10px",
  color: "hsl(210 40% 98%)",
  fontSize: "12px",
};

// ── Insight type config ───────────────────────────────────────────────────────
const INSIGHT_CONFIG: Record<string, {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  badgeBg: string;
  badgeText: string;
}> = {
  correlation: {
    icon: Sparkles,
    label: "Correlation",
    gradientFrom: "#7c3aed",
    gradientTo: "#db2777",
    borderColor: "#7c3aed60",
    badgeBg: "#7c3aed18",
    badgeText: "#a78bfa",
  },
  habit: {
    icon: Flame,
    label: "Habit",
    gradientFrom: "#ea580c",
    gradientTo: "#d97706",
    borderColor: "#ea580c60",
    badgeBg: "#ea580c18",
    badgeText: "#fb923c",
  },
  sleep: {
    icon: BedDouble,
    label: "Sleep",
    gradientFrom: "#4f46e5",
    gradientTo: "#0ea5e9",
    borderColor: "#4f46e560",
    badgeBg: "#4f46e518",
    badgeText: "#818cf8",
  },
  nutrition: {
    icon: Utensils,
    label: "Nutrition",
    gradientFrom: "#059669",
    gradientTo: "#0d9488",
    borderColor: "#05966960",
    badgeBg: "#05966918",
    badgeText: "#34d399",
  },
};

function ConfidenceArc({ score }: { score: number }) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 80 ? "#34d399" : score >= 60 ? "#fbbf24" : "#f87171";
  return (
    <div className="relative flex items-center justify-center" style={{ width: 44, height: 44 }}>
      <svg width={44} height={44} viewBox="0 0 44 44">
        <circle cx={22} cy={22} r={r} fill="none" stroke="hsl(217.2 32.6% 17.5%)" strokeWidth={4} />
        <circle
          cx={22} cy={22} r={r}
          fill="none" stroke={color} strokeWidth={4}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 22 22)"
        />
      </svg>
      <span className="absolute text-[10px] font-bold" style={{ color }}>{score}</span>
    </div>
  );
}

function InsightCard({ insight }: { insight: AiInsight }) {
  const cfg = INSIGHT_CONFIG[insight.insightType] ?? INSIGHT_CONFIG["correlation"]!;
  const Icon = cfg.icon;
  const age = insight.generatedAt
    ? formatDistanceToNow(new Date(insight.generatedAt), { addSuffix: true })
    : null;

  return (
    <motion.div
      variants={itemVariants}
      className="relative rounded-2xl overflow-hidden group"
      style={{
        background: `linear-gradient(135deg, hsl(222 47% 10%) 0%, hsl(222 47% 12%) 100%)`,
        border: `1px solid ${cfg.borderColor}`,
        boxShadow: `0 0 24px ${cfg.gradientFrom}10`,
      }}
    >
      {/* Gradient accent bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
        style={{ background: `linear-gradient(to bottom, ${cfg.gradientFrom}, ${cfg.gradientTo})` }}
      />

      <div className="pl-5 pr-4 py-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div
              className="p-1.5 rounded-lg shrink-0"
              style={{ backgroundColor: cfg.badgeBg }}
            >
              <Icon className="h-3.5 w-3.5" style={{ color: cfg.badgeText }} />
            </div>
            <span
              className="text-[10px] font-bold uppercase tracking-widest"
              style={{ color: cfg.badgeText }}
            >
              {cfg.label}
            </span>
            {insight.correlationR != null && (
              <span className="text-[10px] text-muted-foreground font-mono">
                r={insight.correlationR.toFixed(2)}
              </span>
            )}
          </div>
          <ConfidenceArc score={insight.confidenceScore} />
        </div>

        {/* Title */}
        <h3 className="text-sm font-bold text-foreground leading-snug mb-2 pr-2">
          {insight.title}
        </h3>

        {/* Explanation */}
        <p className="text-xs text-muted-foreground leading-relaxed mb-3">
          {insight.explanation}
        </p>

        {/* Action tip */}
        <div
          className="flex items-start gap-2 rounded-lg px-3 py-2"
          style={{ backgroundColor: `${cfg.gradientFrom}12`, border: `1px solid ${cfg.gradientFrom}25` }}
        >
          <Target className="h-3.5 w-3.5 mt-0.5 shrink-0" style={{ color: cfg.badgeText }} />
          <p className="text-xs leading-relaxed" style={{ color: cfg.badgeText }}>
            {insight.actionText}
          </p>
        </div>

        {/* Footer */}
        {age && (
          <p className="text-[10px] text-muted-foreground/60 mt-2.5">
            Updated {age}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useUser();
  const greeting = useGreeting();
  const today = format(new Date(), "EEEE, MMMM do");
  const { show: showOnboarding, dismiss: dismissOnboarding } = useOnboarding();

  const { data: summary,         isLoading: isLoadingSummary  } = useGetDashboardSummary();
  const { data: latestScores,    isLoading: isLoadingScores   } = useGetLatestScores();
  const { data: history14,       isLoading: isLoadingHistory  } = useGetScoreHistory({ days: 14 });
  const { data: recommendations, isLoading: isLoadingRecs     } = useListRecommendations();
  const { data: checkins                                       } = useListCheckins({ limit: 1 });
  const { data: latestReport                                   } = useGetLatestReport({ query: { queryKey: ["getLatestReport"], retry: false } });
  const { data: todaySymptomRaw                               } = useGetTodaySymptomLog({ query: { queryKey: ["getTodaySymptomLog"], retry: false } });
  const todaySymptom = todaySymptomRaw as SymptomLog | undefined;
  const todayStr = new Date().toISOString().slice(0, 10);
  const { data: todayFoods = []                               } = useListFoodLogs({ date: todayStr });
  const { data: insightsData, isLoading: isLoadingInsights    } = useListInsights({ limit: 6 });
  const generateInsightsMut = useGenerateInsights();
  const qc = useQueryClient();

  const hasCheckins = (checkins?.length ?? 0) > 0;
  const showOnboardingModal = showOnboarding && !hasCheckins;

  const { chartData, scoreTrends, miniChartData } = useMemo(() => {
    if (!history14) return { chartData: [], scoreTrends: {}, miniChartData: [] };

    const sorted = [...history14].sort((a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const cData = sorted.map((h) => ({
      ...h,
      formattedDate: format(parseISO(h.date), "MMM d"),
    }));
    const mData = cData.slice(-7);

    const desc = [...history14].sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const last7 = desc.slice(0, 7);
    const prev7 = desc.slice(7, 14);

    const getAvg = (arr: { gutScore?: number | null; skinScore?: number | null; habitScore?: number | null; fitnessScore?: number | null }[], key: string) =>
      arr.length > 0
        ? arr.reduce((sum, item) => sum + ((item as Record<string, number>)[key] || 0), 0) / arr.length
        : 0;

    const trends = ["gutScore", "skinScore", "habitScore", "fitnessScore"].reduce(
      (acc, key) => {
        const cur  = getAvg(last7, key);
        const prev = getAvg(prev7, key);
        acc[key] = prev > 0 ? ((cur - prev) / prev) * 100 : 0;
        return acc;
      },
      {} as Record<string, number>
    );

    return { chartData: cData, scoreTrends: trends, miniChartData: mData };
  }, [history14]);

  const pendingRecs = useMemo(
    () => recommendations?.filter((r) => !r.completed).slice(0, 3) || [],
    [recommendations]
  );

  const renderTrend = (val: number) => {
    if (Math.abs(val) < 0.5) return <span className="text-muted-foreground text-xs">—</span>;
    const isPositive = val > 0;
    return (
      <span className={`flex items-center text-xs font-semibold ${isPositive ? "text-emerald-400" : "text-rose-400"}`}>
        {isPositive ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
        {Math.abs(val).toFixed(1)}%
      </span>
    );
  };

  async function handleGenerateInsights() {
    try {
      await generateInsightsMut.mutateAsync();
      await qc.invalidateQueries({ queryKey: ["listInsights"] });
      toast.success("AI insights refreshed for this week");
    } catch {
      toast.error("Failed to generate insights");
    }
  }

  const insights = insightsData?.insights ?? [];

  return (
    <>
      {showOnboardingModal && <Onboarding onComplete={dismissOnboarding} />}

      <motion.div
        className="max-w-6xl mx-auto space-y-8"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* Header */}
        <motion.header variants={itemVariants} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {greeting}, <span className="text-primary">{user?.firstName || "Wellness Seeker"}</span>.
            </h1>
            <p className="text-muted-foreground mt-1 text-sm font-medium uppercase tracking-widest">{today}</p>
          </div>
          <Link href="/checkin">
            <Button className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold rounded-xl px-5 shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all group">
              <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform duration-300" />
              Log Today
            </Button>
          </Link>
        </motion.header>

        {/* Summary Banner */}
        <motion.div variants={itemVariants}>
          {isLoadingSummary ? (
            <Skeleton className="h-24 w-full rounded-2xl" />
          ) : (
            <div className="bg-card border border-border rounded-2xl p-5 grid grid-cols-2 lg:grid-cols-4 gap-0 divide-x-0 lg:divide-x divide-border">
              {[
                { label: "Streak",       value: `${summary?.currentStreak || 0} days`,     icon: Flame,         iconClass: "text-orange-400" },
                { label: "Check-ins",    value: summary?.totalCheckins || 0,               icon: CalendarCheck, iconClass: "text-emerald-400" },
                { label: "Avg. Score",   value: summary?.averageOverallScore != null ? `${Math.round(summary.averageOverallScore)}/100` : "—", icon: TrendingUp, iconClass: "text-indigo-400" },
                { label: "Weekly Trend", value: `${(summary?.weeklyTrend ?? 0) > 0 ? "+" : ""}${summary?.weeklyTrend || 0}%`, icon: Sparkles, iconClass: "text-teal-400" },
              ].map(({ label, value, icon: Icon, iconClass }, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-2 first:pl-0 last:pr-0 lg:first:pl-4 lg:last:pr-4">
                  <Icon className={`h-5 w-5 shrink-0 ${iconClass}`} />
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-0.5">{label}</p>
                    <p className="text-xl font-semibold text-foreground leading-none">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Score Cards */}
        <motion.div variants={itemVariants}>
          <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">Biometric Scores</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {isLoadingScores ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)
            ) : (
              SCORE_CONFIG.map(({ key, title, color, icon: Icon }) => {
                const score = latestScores?.[key as keyof typeof latestScores] as number | null | undefined;
                const trend = scoreTrends[key] || 0;
                const label = scoreLabel(score || 0);
                return (
                  <div
                    key={key}
                    className="relative overflow-hidden bg-card border border-border rounded-2xl p-4 flex flex-col justify-between group hover:border-border/80 transition-colors"
                  >
                    {/* Top accent */}
                    <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ backgroundColor: color }} />

                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-1.5 mb-2">
                          <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
                            <Icon className="h-3.5 w-3.5" style={{ color }} />
                          </div>
                          <h3 className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">{title}</h3>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold text-foreground">
                            {score != null ? Math.round(score) : "—"}
                          </span>
                          <span className="text-xs text-muted-foreground">/100</span>
                        </div>
                        <span className="text-xs font-semibold mt-0.5 inline-block" style={{ color: label.color }}>
                          {score != null ? label.text : "No data"}
                        </span>
                      </div>
                      <ProgressRing value={score || 0} color={color} />
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border/50">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-0.5">7d trend</span>
                        {renderTrend(trend)}
                      </div>
                      <div className="h-8 w-20">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={miniChartData}>
                            <Line
                              type="monotone" dataKey={key} stroke={color}
                              strokeWidth={2} dot={false} isAnimationActive={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>

        {/* Recommendations */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Today's Focus</h2>
            <Link href="/recommendations">
              <span className="text-xs text-primary hover:text-primary/80 font-medium transition-colors">View all →</span>
            </Link>
          </div>
          {isLoadingRecs ? (
            <div className="grid sm:grid-cols-3 gap-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
            </div>
          ) : pendingRecs.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {pendingRecs.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-card border border-border rounded-xl p-4 flex items-start gap-3 hover:border-primary/20 hover:bg-primary/5 transition-all cursor-default"
                >
                  <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                        {rec.category}
                      </span>
                      {rec.priority === "high" && (
                        <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400">
                          Priority
                        </span>
                      )}
                    </div>
                    <h4 className="font-medium text-foreground text-sm leading-snug">{rec.title}</h4>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card border border-dashed border-border rounded-2xl p-8 text-center">
              {!hasCheckins ? (
                <>
                  <ClipboardCheck className="h-10 w-10 text-primary/40 mx-auto mb-3" />
                  <p className="text-foreground font-semibold mb-1">No data yet</p>
                  <p className="text-sm text-muted-foreground mb-4">Complete your first check-in to unlock personalized recommendations.</p>
                  <Link href="/checkin">
                    <Button className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold rounded-xl">
                      <Plus className="mr-2 h-4 w-4" /> Start check-in
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Sparkles className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-foreground font-medium">You're all caught up.</p>
                  <p className="text-sm text-muted-foreground mt-1">Check in tomorrow for new recommendations.</p>
                </>
              )}
            </div>
          )}
        </motion.div>

        {/* Quick Trackers Row */}
        <motion.div variants={itemVariants}>
          <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">Today's Trackers</h2>
          <div className="grid sm:grid-cols-2 gap-4">

            {/* Symptom Card */}
            <div className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center">
                    <ThermometerSun className="h-4 w-4 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Symptoms</h3>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">How do you feel today?</p>
                  </div>
                </div>
                <Link href="/symptoms">
                  <Button variant="ghost" size="sm" className="text-xs h-7 rounded-lg text-primary hover:bg-primary/10">
                    {todaySymptom?.id ? "Edit" : "Log now"} →
                  </Button>
                </Link>
              </div>
              {todaySymptom?.id ? (
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: "Mood",      val: todaySymptom.mood,           color: "#f59e0b" },
                    { label: "Stress",    val: todaySymptom.stress,         color: "#f43f5e" },
                    { label: "Fatigue",   val: todaySymptom.fatigue,        color: "#6366f1" },
                    { label: "Digestion", val: todaySymptom.digestionQuality, color: "#10b981" },
                  ].map(({ label, val, color }) => (
                    <div key={label} className="text-center">
                      <div className="text-lg font-bold" style={{ color }}>{val ?? "—"}</div>
                      <div className="text-[10px] text-muted-foreground">{label}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <div className="h-8 w-8 rounded-full border border-dashed border-border flex items-center justify-center shrink-0">
                    <Plus className="h-3.5 w-3.5" />
                  </div>
                  <span>Track how your body feels — energy, stress, sleep & more.</span>
                </div>
              )}
            </div>

            {/* Food Log Card */}
            <div className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <Utensils className="h-4 w-4 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Food Log</h3>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {todayFoods.length} {todayFoods.length === 1 ? "entry" : "entries"} today
                    </p>
                  </div>
                </div>
                <Link href="/food">
                  <Button variant="ghost" size="sm" className="text-xs h-7 rounded-lg text-primary hover:bg-primary/10">
                    {todayFoods.length ? "View" : "Add meal"} →
                  </Button>
                </Link>
              </div>
              {todayFoods.length > 0 ? (
                <div className="space-y-1.5">
                  {todayFoods.slice(0, 3).map((f) => (
                    <div key={f.id} className="flex items-center justify-between text-sm">
                      <span className="text-foreground font-medium truncate">{f.foodName}</span>
                      <span className="text-muted-foreground text-xs shrink-0 ml-2">{f.calories} kcal</span>
                    </div>
                  ))}
                  {todayFoods.length > 3 && (
                    <p className="text-[11px] text-muted-foreground">+{todayFoods.length - 3} more</p>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <div className="h-8 w-8 rounded-full border border-dashed border-border flex items-center justify-center shrink-0">
                    <Plus className="h-3.5 w-3.5" />
                  </div>
                  <span>Log your meals to track nutrition and gut health.</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* 14-Day Trajectory Chart */}
        <motion.div variants={itemVariants}>
          <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">14-Day Trajectory</h2>
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="h-[300px] w-full">
              {isLoadingHistory ? (
                <Skeleton className="h-full w-full rounded-xl" />
              ) : chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      {SCORE_CONFIG.map(({ key, color }) => (
                        <linearGradient key={key} id={`dash-${key}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={color} stopOpacity={0.2} />
                          <stop offset="100%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                      ))}
                    </defs>
                    <XAxis dataKey="formattedDate" stroke="hsl(215 20% 40%)" fontSize={11} tickLine={false} axisLine={false} dy={8} />
                    <YAxis stroke="hsl(215 20% 40%)" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} ticks={[0, 50, 100]} dx={-6} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ stroke: "rgba(255,255,255,0.08)" }}
                      formatter={(val: unknown) => [typeof val === "number" ? Math.round(val) : "—", undefined]}
                      itemStyle={{ color: "hsl(210 40% 98%)", fontWeight: 500 }}
                    />
                    {SCORE_CONFIG.map(({ key, color, title }) => (
                      <Area key={key} type="monotone" dataKey={key} name={title}
                        stroke={color} strokeWidth={2} fillOpacity={1}
                        fill={`url(#dash-${key})`} dot={false}
                        activeDot={{ r: 4, strokeWidth: 0 }} connectNulls
                        isAnimationActive={false}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center flex-col gap-3 text-muted-foreground">
                  <CalendarCheck className="h-10 w-10 text-muted-foreground/30" />
                  <div className="text-center">
                    <p className="font-medium text-foreground">No trend data yet</p>
                    <p className="text-sm mt-1">Check in daily to see your 14-day trajectory.</p>
                  </div>
                  <Link href="/checkin">
                    <Button variant="outline" size="sm" className="mt-1 rounded-xl">
                      <Plus className="mr-1.5 h-3.5 w-3.5" /> Log today
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Latest Weekly Report Card */}
        {latestReport && (
          <motion.div variants={itemVariants}>
            <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">Latest Report</h2>
            <Link href="/reports">
              <div className="bg-card border border-violet-500/20 hover:border-violet-500/40 rounded-2xl p-5 cursor-pointer transition-all group">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center shrink-0">
                      <FileText className="h-4 w-4 text-violet-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-bold text-foreground">
                          Week of {format(parseISO(latestReport.weekStart), "MMM d")}
                        </h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400">AI Report</span>
                      </div>
                      {latestReport.aiSummary && (
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{latestReport.aiSummary}</p>
                      )}
                      <div className="flex flex-wrap gap-2 mt-2">
                        {[
                          { label: "Gut",     val: latestReport.avgGutScore,     color: "#10b981" },
                          { label: "Skin",    val: latestReport.avgSkinScore,    color: "#f59e0b" },
                          { label: "Habits",  val: latestReport.avgHabitScore,   color: "#6366f1" },
                          { label: "Fitness", val: latestReport.avgFitnessScore, color: "#f43f5e" },
                        ].map(({ label, val, color }) => val != null ? (
                          <span key={label} className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: `${color}15`, color }}>
                            {label} {Math.round(val)}
                          </span>
                        ) : null)}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {latestReport.avgOverallScore != null && (
                      <>
                        <span className="text-2xl font-black text-violet-400">{Math.round(latestReport.avgOverallScore)}</span>
                        <span className="text-[10px] text-muted-foreground">overall</span>
                      </>
                    )}
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors mt-1" />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        )}

        {/* AI Insight Cards */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                AI Health Insights
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 font-bold">
                Weekly
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              onClick={handleGenerateInsights}
              disabled={generateInsightsMut.isPending}
            >
              <RefreshCw className={`h-3 w-3 ${generateInsightsMut.isPending ? "animate-spin" : ""}`} />
              {generateInsightsMut.isPending ? "Generating…" : "Refresh"}
            </Button>
          </div>

          {isLoadingInsights ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : insights.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {insights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/10 flex items-center justify-center">
                <Brain className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">No insights yet</p>
                <p className="text-xs text-muted-foreground max-w-xs">
                  Log your habits, symptoms and check-ins for a few days and let the AI surface personalized patterns.
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={handleGenerateInsights}
                disabled={generateInsightsMut.isPending}
                className="gap-2 mt-1"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {generateInsightsMut.isPending ? "Generating…" : "Generate Insights"}
              </Button>
            </div>
          )}
        </motion.div>

        {/* Score Factor Legend */}
        <motion.div variants={itemVariants}>
          <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">Score Formula</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(["gut", "skin", "habit", "fitness"] as const).map((key) => {
              const cfg = SCORE_CONFIG.find((c) => c.title.toLowerCase() === key || c.key.startsWith(key));
              return (
                <div key={key} className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: cfg?.color || "#94a3b8" }} />
                    <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                      {key === "habit" ? "Habits" : key.charAt(0).toUpperCase() + key.slice(1)}
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {SCORE_FACTORS[key].map((f) => {
                      const [, ...rest] = f.split(" ").reverse();
                      const pct = f.split(" ").at(-1) || "";
                      const label = rest.reverse().join(" ");
                      return (
                        <li key={f} className="flex justify-between text-[11px]">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-semibold text-foreground">{pct}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}
