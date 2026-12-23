import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  useListCorrelations,
  useComputeCorrelations,
  useListCorrelationPatterns,
  Correlation,
  CorrelationPattern,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Brain, Zap, RefreshCw, AlertTriangle, TrendingUp, TrendingDown,
  Minus, FlaskConical, Activity, Leaf, Utensils, Droplets, BarChart3,
  ChevronDown, ChevronUp, Sparkles, Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// ── Helpers ──────────────────────────────────────────────────────────────────
const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

const CATEGORY_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  gut:       { label: "Gut Health",   color: "#10b981", bg: "bg-emerald-500/10", icon: Activity   },
  skin:      { label: "Skin",         color: "#f59e0b", bg: "bg-amber-500/10",   icon: Leaf       },
  energy:    { label: "Energy",       color: "#6366f1", bg: "bg-indigo-500/10",  icon: Zap        },
  mental:    { label: "Mental",       color: "#8b5cf6", bg: "bg-violet-500/10",  icon: Brain      },
  nutrition: { label: "Nutrition",    color: "#f43f5e", bg: "bg-rose-500/10",    icon: Utensils   },
  lifestyle: { label: "Lifestyle",    color: "#0ea5e9", bg: "bg-sky-500/10",     icon: Droplets   },
};

function rToPercent(r: number): number {
  return Math.round(Math.abs(r) * 100);
}

function confidenceColor(c: string): string {
  if (c === "high")   return "text-emerald-400 bg-emerald-500/10";
  if (c === "medium") return "text-amber-400 bg-amber-500/10";
  return "text-slate-400 bg-slate-500/10";
}

function directionIcon(dir: string, r: number) {
  const pct = rToPercent(r);
  if (Math.abs(r) < 0.15) return <Minus className="h-4 w-4 text-slate-400" />;
  if (dir === "positive") return <TrendingUp className={`h-4 w-4 ${pct >= 50 ? "text-rose-400" : "text-amber-400"}`} />;
  return <TrendingDown className={`h-4 w-4 ${pct >= 50 ? "text-emerald-400" : "text-sky-400"}`} />;
}

function StrengthBar({ r }: { r: number }) {
  const pct = rToPercent(r);
  const color = pct >= 60 ? "#f43f5e" : pct >= 40 ? "#f59e0b" : "#6366f1";
  return (
    <div className="flex items-center gap-2 mt-1.5">
      <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-[10px] font-semibold text-muted-foreground w-7 text-right">{pct}%</span>
    </div>
  );
}

function CorrelationCard({ item }: { item: Correlation }) {
  const [expanded, setExpanded] = useState(false);
  const catCfg = CATEGORY_CONFIG[item.category] ?? CATEGORY_CONFIG.lifestyle;
  const Icon = catCfg.icon;

  return (
    <motion.div
      layout
      variants={itemVariants}
      className={`bg-card border rounded-2xl p-4 cursor-pointer group transition-all hover:border-border/80 ${
        item.isAlert ? "border-rose-500/30 shadow-sm shadow-rose-500/10" : "border-border"
      }`}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Alert ribbon */}
      {item.isAlert && (
        <div className="flex items-center gap-1.5 mb-3 text-rose-400">
          <AlertTriangle className="h-3.5 w-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Strong Pattern Detected</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className={`w-8 h-8 rounded-xl ${catCfg.bg} flex items-center justify-center shrink-0 mt-0.5`}>
            <Icon className="h-4 w-4" style={{ color: catCfg.color }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{item.factorLabel}</span>
              <span className="text-muted-foreground/40 text-xs">→</span>
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: catCfg.color }}>{item.outcomeLabel}</span>
            </div>
            <p className="text-sm text-foreground font-medium leading-snug">{item.insight}</p>
            <StrengthBar r={item.correlation} />
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          {directionIcon(item.direction, item.correlation)}
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${confidenceColor(item.confidence)}`}>
            {item.confidence}
          </span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
        </div>
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-border grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Correlation (r)</p>
                <p className="text-lg font-bold text-foreground">{item.correlation.toFixed(3)}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Data Points</p>
                <p className="text-lg font-bold text-foreground">{item.sampleSize}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Direction</p>
                <p className="text-lg font-bold text-foreground capitalize">{item.direction}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground bg-muted/30 rounded-xl p-3">
              <Info className="h-3 w-3 inline mr-1 mb-0.5" />
              Pearson r = {item.correlation.toFixed(3)}. A value closer to ±1 means a stronger relationship.
              Based on {item.sampleSize} days of overlapping data.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function PatternCard({ pattern }: { pattern: CorrelationPattern }) {
  const catCfg = CATEGORY_CONFIG[pattern.category] ?? CATEGORY_CONFIG.lifestyle;
  const Icon = catCfg.icon;
  const strength = Math.round(pattern.avgCorrelation * 100);

  return (
    <div className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl ${catCfg.bg} flex items-center justify-center shrink-0`}>
          <Icon className="h-5 w-5" style={{ color: catCfg.color }} />
        </div>
        <div>
          <h3 className="font-semibold text-foreground text-sm">{catCfg.label}</h3>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {pattern.insightCount} insight{pattern.insightCount !== 1 ? "s" : ""}
            {pattern.alertCount > 0 && ` · ${pattern.alertCount} alert${pattern.alertCount !== 1 ? "s" : ""}`}
          </p>
        </div>
        {pattern.alertCount > 0 && (
          <div className="ml-auto flex items-center gap-1 bg-rose-500/10 text-rose-400 rounded-full px-2 py-0.5">
            <AlertTriangle className="h-3 w-3" />
            <span className="text-[10px] font-bold">{pattern.alertCount}</span>
          </div>
        )}
      </div>

      <div>
        <p className="text-[10px] text-muted-foreground mb-1 uppercase tracking-wider">Avg strength</p>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.min(strength, 100)}%`, backgroundColor: catCfg.color }}
            />
          </div>
          <span className="text-sm font-bold text-foreground w-8 text-right">{strength}%</span>
        </div>
      </div>

      <div className="text-xs text-muted-foreground">
        Top: <span className="text-foreground font-medium">{pattern.topFactor}</span>
        <span className="mx-1 text-muted-foreground/40">→</span>
        <span className="text-foreground font-medium">{pattern.topOutcome}</span>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
type FilterType = "all" | "alerts" | string;

export default function CorrelationsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterType>("all");
  const [sortBy, setSortBy] = useState<"strength" | "category">("strength");

  const { data: correlations = [], isLoading } = useListCorrelations();
  const { data: patterns = [], isLoading: loadingPatterns } = useListCorrelationPatterns();
  const { mutate: compute, isPending: isComputing } = useComputeCorrelations();

  const handleCompute = () => {
    compute(undefined, {
      onSuccess: (result) => {
        toast.success(`Analysis complete — ${result.computed} correlations found, ${result.alerts} alerts`);
        queryClient.invalidateQueries({ queryKey: ["listCorrelations"] });
        queryClient.invalidateQueries({ queryKey: ["listCorrelationPatterns"] });
      },
      onError: () => toast.error("Failed to compute correlations. Please try again."),
    });
  };

  const alerts = useMemo(() => correlations.filter(c => c.isAlert), [correlations]);

  const filtered = useMemo(() => {
    let list = correlations;
    if (filter === "alerts") list = list.filter(c => c.isAlert);
    else if (filter !== "all") list = list.filter(c => c.category === filter);
    if (sortBy === "strength") return [...list].sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
    return [...list].sort((a, b) => a.category.localeCompare(b.category));
  }, [correlations, filter, sortBy]);

  const categories = useMemo(
    () => Array.from(new Set(correlations.map(c => c.category))),
    [correlations]
  );

  const hasData = correlations.length > 0;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-8"
      >
        <motion.header variants={itemVariants} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl bg-violet-500/10 flex items-center justify-center">
                <FlaskConical className="h-4 w-4 text-violet-400" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Correlation Engine</h1>
            </div>
            <p className="text-sm text-muted-foreground font-medium">
              AI-detected relationships between your habits and symptoms
            </p>
          </div>
          <Button
            onClick={handleCompute}
            disabled={isComputing}
            className="bg-violet-500 hover:bg-violet-400 text-white font-semibold rounded-xl px-5 shadow-md shadow-violet-500/20 hover:shadow-violet-500/30 transition-all group"
          >
            {isComputing ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                Run Analysis
              </>
            )}
          </Button>
        </motion.header>

        {/* Alert Banner */}
        {alerts.length > 0 && (
          <motion.div variants={itemVariants}>
            <div className="bg-rose-500/5 border border-rose-500/20 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                <h2 className="text-sm font-bold text-rose-400 uppercase tracking-wider">
                  {alerts.length} Strong Pattern{alerts.length !== 1 ? "s" : ""} Detected
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {alerts.slice(0, 4).map(a => (
                  <div key={a.id} className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                    <span className="text-foreground/90">{a.insight}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Pattern Cards */}
        {(loadingPatterns || patterns.length > 0) && (
          <motion.div variants={itemVariants}>
            <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">
              Health Pattern Summary
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {loadingPatterns
                ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)
                : patterns.map(p => <PatternCard key={p.category} pattern={p} />)
              }
            </div>
          </motion.div>
        )}

        {/* Correlation Cards */}
        <motion.div variants={itemVariants}>
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mr-2">
                Insights
              </h2>
              {[
                { key: "all",    label: `All (${correlations.length})` },
                { key: "alerts", label: `⚠ Alerts (${alerts.length})` },
                ...categories.map(c => ({
                  key:   c,
                  label: CATEGORY_CONFIG[c]?.label ?? c,
                })),
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`text-[11px] font-semibold px-3 py-1 rounded-full transition-all ${
                    filter === key
                      ? "bg-violet-500 text-white shadow-sm"
                      : "bg-secondary text-secondary-foreground hover:bg-muted"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-muted-foreground">Sort:</span>
              {(["strength", "category"] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setSortBy(s)}
                  className={`text-[11px] font-semibold px-3 py-1 rounded-full capitalize transition-all ${
                    sortBy === s
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s === "strength" ? <><BarChart3 className="h-3 w-3 inline mr-1" />Strength</> : <><Activity className="h-3 w-3 inline mr-1" />Category</>}
                </button>
              ))}
            </div>
          </div>

          {/* Cards grid */}
          {isLoading ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
            </div>
          ) : !hasData ? (
            <div className="bg-card border border-dashed border-border rounded-2xl p-12 text-center">
              <FlaskConical className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-foreground font-semibold text-lg mb-2">No correlations yet</h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-sm mx-auto">
                Log at least 5–7 days of check-ins, food, and symptoms, then run the analysis to discover hidden patterns in your health data.
              </p>
              <Button
                onClick={handleCompute}
                disabled={isComputing}
                className="bg-violet-500 hover:bg-violet-400 text-white font-semibold rounded-xl"
              >
                {isComputing ? (
                  <><RefreshCw className="mr-2 h-4 w-4 animate-spin" />Analyzing…</>
                ) : (
                  <><Sparkles className="mr-2 h-4 w-4" />Run First Analysis</>
                )}
              </Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-card border border-dashed border-border rounded-2xl p-8 text-center">
              <p className="text-muted-foreground">No correlations match this filter.</p>
            </div>
          ) : (
            <motion.div
              key={filter + sortBy}
              className="grid sm:grid-cols-2 gap-4"
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {filtered.map(item => (
                <CorrelationCard key={item.id} item={item} />
              ))}
            </motion.div>
          )}
        </motion.div>

        {/* Methodology note */}
        {hasData && (
          <motion.div variants={itemVariants}>
            <div className="bg-muted/30 border border-border/50 rounded-2xl p-5 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground/60" />
                <div>
                  <p className="font-medium text-foreground mb-1">How correlations are calculated</p>
                  <p>
                    VitalFlow uses the <strong className="text-foreground">Pearson correlation coefficient (r)</strong> to measure
                    linear relationships between your daily inputs (sleep, diet, stress) and health outcomes (symptoms, energy, gut health).
                    Results range from −1 (strong inverse) to +1 (strong direct). Confidence improves with more data points.
                    Correlation is not causation — use these insights as signals to investigate further.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
