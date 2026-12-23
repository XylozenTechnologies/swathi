import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  useListPredictions,
  useComputePredictions,
  WellnessPrediction,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { format, parseISO, isAfter } from "date-fns";
import {
  Sparkles, RefreshCw, AlertTriangle, ShieldCheck, Zap, Brain,
  BedDouble, Flame, TrendingDown, TrendingUp, Minus, ChevronDown,
  ChevronUp, Activity, Droplets, Clock, Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// ── Config ────────────────────────────────────────────────────────────────────

const PREDICTION_CONFIG: Record<string, {
  label: string;
  icon: React.ElementType;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  bg: string;
  description: string;
}> = {
  acne_flare:    { label: "Acne Flare",       icon: Activity,     color: "#f59e0b", gradientFrom: "#f59e0b33", gradientTo: "#f59e0b00", bg: "bg-amber-500/10",   description: "Skin inflammation risk" },
  gut_imbalance: { label: "Gut Imbalance",    icon: Zap,          color: "#10b981", gradientFrom: "#10b98133", gradientTo: "#10b98100", bg: "bg-emerald-500/10", description: "Microbiome disruption risk" },
  sleep_decline: { label: "Sleep Decline",    icon: BedDouble,    color: "#6366f1", gradientFrom: "#6366f133", gradientTo: "#6366f100", bg: "bg-indigo-500/10",  description: "Recovery deficit risk" },
  fatigue:       { label: "Fatigue Crash",    icon: TrendingDown, color: "#ef4444", gradientFrom: "#ef444433", gradientTo: "#ef444400", bg: "bg-red-500/10",     description: "Energy collapse risk" },
  burnout:       { label: "Burnout",          icon: Brain,        color: "#8b5cf6", gradientFrom: "#8b5cf633", gradientTo: "#8b5cf600", bg: "bg-violet-500/10",  description: "Chronic stress overload" },
  low_energy:    { label: "Low Energy Risk",  icon: Flame,        color: "#0ea5e9", gradientFrom: "#0ea5e933", gradientTo: "#0ea5e900", bg: "bg-sky-500/10",     description: "Vitality depletion risk" },
};

const RISK_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  low:      { label: "Low Risk",      color: "#10b981", bg: "bg-emerald-500/15 text-emerald-400", icon: ShieldCheck   },
  moderate: { label: "Moderate Risk", color: "#f59e0b", bg: "bg-amber-500/15 text-amber-400",   icon: Minus         },
  high:     { label: "High Risk",     color: "#ef4444", bg: "bg-red-500/15 text-red-400",       icon: AlertTriangle },
  critical: { label: "Critical",      color: "#dc2626", bg: "bg-red-600/20 text-red-300",       icon: AlertTriangle },
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.38 } },
};

function impactIcon(impact: string) {
  if (impact === "positive") return <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />;
  if (impact === "negative") return <TrendingDown className="h-3.5 w-3.5 text-red-400" />;
  return <Minus className="h-3.5 w-3.5 text-slate-400" />;
}

function impactColor(impact: string) {
  if (impact === "positive") return "text-emerald-400";
  if (impact === "negative") return "text-red-400";
  return "text-slate-400";
}

function RiskGauge({ score, color }: { score: number; color: string }) {
  const pct = Math.min(score, 100);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <div className="relative flex items-center justify-center" style={{ width: 110, height: 110 }}>
      <svg width="110" height="110" className="-rotate-90">
        <circle cx="55" cy="55" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle
          cx="55" cy="55" r={radius} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-foreground">{score}</span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-wide">risk</span>
      </div>
    </div>
  );
}

interface ForecastChartProps {
  data: WellnessPrediction["forecastData"];
  color: string;
  gradientFrom: string;
}

function ForecastChart({ data, color, gradientFrom }: ForecastChartProps) {
  const today = new Date().toISOString().slice(0, 10);
  const todayIdx = data.findIndex((d) => d.date >= today);

  const chartData = data.map((d) => ({
    date: d.date,
    label: format(parseISO(d.date), "MMM d"),
    value: d.value,
    lower: d.lower,
    upper: d.upper,
    isProjected: d.isProjected,
  }));

  // Show last 7 historical + next 14 projected
  const visible = chartData.slice(Math.max(0, todayIdx - 7));

  const CustomDot = (props: { cx?: number; cy?: number; payload?: { isProjected?: boolean } }) => {
    const { cx, cy, payload } = props;
    if (!payload?.isProjected || cx === undefined || cy === undefined) return null;
    return <circle cx={cx} cy={cy} r={2} fill={color} opacity={0.5} />;
  };

  return (
    <ResponsiveContainer width="100%" height={130}>
      <AreaChart data={visible} margin={{ top: 8, right: 8, left: -28, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="label"
          tick={{ fill: "#64748b", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: "#0e1420", border: "1px solid #1e293b", borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: "#94a3b8" }}
          formatter={(val: number, name: string) => {
            const labels: Record<string, string> = { value: "Risk", lower: "Low CI", upper: "High CI" };
            return [`${val}`, labels[name] ?? name];
          }}
        />
        {todayIdx >= 0 && (
          <ReferenceLine
            x={chartData[todayIdx]?.label}
            stroke="#64748b"
            strokeDasharray="3 3"
            label={{ value: "Today", fill: "#64748b", fontSize: 10, position: "top" }}
          />
        )}
        <Area
          type="monotone"
          dataKey="upper"
          stroke="none"
          fill={color}
          fillOpacity={0.07}
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="lower"
          stroke="none"
          fill="transparent"
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#grad-${color})`}
          dot={<CustomDot />}
          isAnimationActive={false}
          strokeDasharray={undefined}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ── Prediction Card ───────────────────────────────────────────────────────────

function PredictionCard({ p }: { p: WellnessPrediction }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = PREDICTION_CONFIG[p.predictionType] ?? PREDICTION_CONFIG["fatigue"]!;
  const riskCfg = RISK_CONFIG[p.riskLevel] ?? RISK_CONFIG["low"]!;
  const RiskIcon = riskCfg.icon;
  const PredIcon = cfg.icon;

  const sortedFactors = [...p.keyFactors].sort((a, b) => b.weight - a.weight);

  return (
    <motion.div variants={itemVariants} className="relative">
      {/* Alert glow for high/critical */}
      {p.alertTriggered && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{ boxShadow: `0 0 0 1px ${cfg.color}40, 0 4px 24px ${cfg.color}18` }}
        />
      )}

      <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur overflow-hidden">
        {/* Header */}
        <div className="p-5 flex gap-4 items-start">
          {/* Gauge */}
          <div className="shrink-0">
            <RiskGauge score={p.riskScore} color={cfg.color} />
          </div>

          {/* Main info */}
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg}`} style={{ color: cfg.color }}>
                <PredIcon className="h-3.5 w-3.5" />
                {cfg.label}
              </div>
              <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${riskCfg.bg}`}>
                <RiskIcon className="h-3 w-3" />
                {riskCfg.label}
              </div>
              {p.alertTriggered && (
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-500/15 text-red-400 border border-red-500/20">
                  <AlertTriangle className="h-3 w-3" />
                  Alert
                </div>
              )}
            </div>

            <h3 className="text-sm font-semibold text-foreground leading-snug mb-2">
              {p.headline}
            </h3>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Target className="h-3 w-3" />
                {p.confidenceScore}% confidence
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {p.forecastHorizon}d horizon
              </span>
            </div>
          </div>
        </div>

        {/* Forecast chart */}
        {p.forecastData.length > 3 && (
          <div className="px-5 pb-1">
            <ForecastChart data={p.forecastData} color={cfg.color} gradientFrom={cfg.gradientFrom} />
          </div>
        )}

        {/* Expandable details */}
        <button
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-3 text-xs text-muted-foreground hover:text-foreground transition-colors border-t border-border/40 hover:bg-white/2"
        >
          <span>View analysis & recommendation</span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5 space-y-4 border-t border-border/40 pt-4">
                {/* Explanation */}
                <div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{p.explanation}</p>
                </div>

                {/* Key factors */}
                <div>
                  <h4 className="text-xs font-semibold text-foreground mb-2">Contributing Factors</h4>
                  <div className="space-y-2">
                    {sortedFactors.map((factor, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              {impactIcon(factor.impact)}
                              {factor.label}
                            </span>
                            <span className={`text-xs font-medium ${impactColor(factor.impact)}`}>
                              {factor.value}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <motion.div
                              className="h-full rounded-full"
                              style={{
                                width: `${factor.weight}%`,
                                background: factor.impact === "positive" ? "#10b981" : factor.impact === "negative" ? "#ef4444" : "#64748b",
                              }}
                              initial={{ width: 0 }}
                              animate={{ width: `${factor.weight}%` }}
                              transition={{ delay: i * 0.05, duration: 0.4 }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendation */}
                <div className="rounded-xl p-3.5" style={{ background: `${cfg.color}12`, border: `1px solid ${cfg.color}25` }}>
                  <div className="flex items-start gap-2.5">
                    <Target className="h-4 w-4 mt-0.5 shrink-0" style={{ color: cfg.color }} />
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: cfg.color }}>Recommended Action</p>
                      <p className="text-xs text-foreground/80 leading-relaxed">{p.recommendedAction}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ── Alert Banner ──────────────────────────────────────────────────────────────

function AlertBanner({ predictions }: { predictions: WellnessPrediction[] }) {
  const alerts = predictions.filter((p) => p.alertTriggered);
  if (alerts.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 flex gap-3"
    >
      <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-semibold text-red-300 mb-1">
          {alerts.length} Active Risk Alert{alerts.length > 1 ? "s" : ""}
        </p>
        <p className="text-xs text-red-300/70">
          {alerts.map((a) => PREDICTION_CONFIG[a.predictionType]?.label ?? a.predictionType).join(" · ")} — review predictions below and take recommended actions.
        </p>
      </div>
    </motion.div>
  );
}

// ── Summary Grid ──────────────────────────────────────────────────────────────

function SummaryGrid({ predictions }: { predictions: WellnessPrediction[] }) {
  const avgRisk = Math.round(predictions.reduce((s, p) => s + p.riskScore, 0) / Math.max(predictions.length, 1));
  const alertCount = predictions.filter((p) => p.alertTriggered).length;
  const highRisk = predictions.filter((p) => p.riskLevel === "high" || p.riskLevel === "critical").length;
  const avgConf = Math.round(predictions.reduce((s, p) => s + p.confidenceScore, 0) / Math.max(predictions.length, 1));

  const cards = [
    { label: "Overall Risk",    value: `${avgRisk}`,          sub: "out of 100",   color: avgRisk >= 55 ? "#ef4444" : avgRisk >= 35 ? "#f59e0b" : "#10b981", icon: Activity },
    { label: "Active Alerts",   value: `${alertCount}`,       sub: "need action",  color: alertCount > 0 ? "#ef4444" : "#10b981", icon: AlertTriangle },
    { label: "High Risk Areas", value: `${highRisk}`,         sub: "of 6 tracked", color: highRisk > 2 ? "#f59e0b" : "#10b981", icon: TrendingDown },
    { label: "AI Confidence",   value: `${avgConf}%`,         sub: "data quality", color: avgConf >= 70 ? "#10b981" : "#f59e0b", icon: Sparkles },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {cards.map((c, i) => (
        <motion.div key={c.label} variants={itemVariants} className="rounded-2xl border border-border/60 bg-card/60 p-4">
          <div className="flex items-center gap-2 mb-2">
            <c.icon className="h-4 w-4" style={{ color: c.color }} />
            <span className="text-xs text-muted-foreground">{c.label}</span>
          </div>
          <p className="text-2xl font-bold text-foreground" style={{ color: c.color }}>{c.value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{c.sub}</p>
        </motion.div>
      ))}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function PredictionsSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="rounded-2xl border border-border/40 bg-card/60 p-5">
          <div className="flex gap-4">
            <Skeleton className="h-[110px] w-[110px] rounded-full" />
            <div className="flex-1 space-y-2 pt-2">
              <Skeleton className="h-5 w-32 rounded-full" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-[130px] w-full mt-4 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function Predictions() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useListPredictions();
  const { mutateAsync: compute, isPending } = useComputePredictions();
  const [filter, setFilter] = useState<"all" | "high" | "alerts">("all");

  const predictions = data?.predictions ?? [];

  const filtered = predictions.filter((p) => {
    if (filter === "high")   return p.riskLevel === "high" || p.riskLevel === "critical";
    if (filter === "alerts") return p.alertTriggered;
    return true;
  });

  // Sort: critical → high → moderate → low
  const riskOrder: Record<string, number> = { critical: 0, high: 1, moderate: 2, low: 3 };
  const sorted = [...filtered].sort((a, b) => (riskOrder[a.riskLevel] ?? 4) - (riskOrder[b.riskLevel] ?? 4));

  async function handleCompute() {
    try {
      await compute();
      await queryClient.invalidateQueries({ queryKey: ["/api/predictions"] });
      toast.success("Predictions updated", { description: "Your risk forecasts have been recalculated." });
    } catch {
      toast.error("Failed to compute predictions");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="flex items-center justify-center h-8 w-8 rounded-xl bg-violet-500/15">
                <Brain className="h-4 w-4 text-violet-400" />
              </div>
              <h1 className="text-xl font-bold text-foreground">AI Predictions</h1>
            </div>
            <p className="text-sm text-muted-foreground">Forecasted wellness risks based on your biometric trends</p>
          </div>
          <Button
            onClick={handleCompute}
            disabled={isPending}
            size="sm"
            className="bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border border-violet-500/25 hover:border-violet-500/40 transition-all"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isPending ? "animate-spin" : ""}`} />
            {isPending ? "Computing…" : "Refresh"}
          </Button>
        </motion.div>

        {/* Loading */}
        {isLoading && <PredictionsSkeleton />}

        {/* Error */}
        {error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center">
            <AlertTriangle className="h-8 w-8 text-red-400 mx-auto mb-2" />
            <p className="text-sm text-red-300 mb-3">Failed to load predictions</p>
            <Button size="sm" variant="outline" onClick={handleCompute}>Try again</Button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && predictions.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl border border-border/60 bg-card/60 p-10 text-center"
          >
            <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-violet-500/15 mx-auto mb-4">
              <Brain className="h-7 w-7 text-violet-400" />
            </div>
            <h2 className="text-base font-semibold text-foreground mb-2">No predictions yet</h2>
            <p className="text-sm text-muted-foreground mb-5 max-w-xs mx-auto">
              Generate your first AI risk forecast from 30 days of wellness data.
            </p>
            <Button onClick={handleCompute} disabled={isPending} className="bg-violet-500 hover:bg-violet-400 text-white">
              <Sparkles className={`h-4 w-4 mr-2 ${isPending ? "animate-spin" : ""}`} />
              {isPending ? "Analysing…" : "Generate predictions"}
            </Button>
          </motion.div>
        )}

        {/* Data view */}
        {!isLoading && !error && predictions.length > 0 && (
          <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">

            {/* Alert banner */}
            <AlertBanner predictions={predictions} />

            {/* Summary grid */}
            <SummaryGrid predictions={predictions} />

            {/* Filter tabs */}
            <div className="flex items-center gap-2">
              {(["all", "high", "alerts"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    filter === f
                      ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  }`}
                >
                  {f === "all" ? `All (${predictions.length})` : f === "high" ? `High Risk (${predictions.filter(p => p.riskLevel === "high" || p.riskLevel === "critical").length})` : `Alerts (${predictions.filter(p => p.alertTriggered).length})`}
                </button>
              ))}
            </div>

            {/* Cards */}
            <div className="space-y-4">
              {sorted.map((p) => (
                <PredictionCard key={p.id} p={p} />
              ))}
              {sorted.length === 0 && (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  No predictions match this filter.
                </div>
              )}
            </div>

            {/* Last updated */}
            {predictions[0]?.computedAt && (
              <p className="text-center text-xs text-muted-foreground">
                Last computed: {format(new Date(predictions[0].computedAt), "MMM d, yyyy 'at' h:mm a")}
              </p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
