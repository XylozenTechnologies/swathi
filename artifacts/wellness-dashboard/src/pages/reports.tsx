import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  useListReports,
  useGenerateReport,
  useGetReport,
  WeeklyReport,
} from "@workspace/api-client-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  BarChart, Bar, Cell, Legend,
} from "recharts";
import {
  FileText, Sparkles, TrendingUp, TrendingDown, Minus,
  Utensils, Activity, Moon, Droplets, Zap, Brain,
  ChevronRight, Download, RefreshCw, AlertTriangle,
  CheckCircle2, Leaf, Dumbbell, Heart, Flame, Clock,
  ArrowLeft, BarChart2, Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";

// ── Helpers ───────────────────────────────────────────────────────────────────
function getLastMonday(): string {
  const now = new Date();
  const day = now.getUTCDay();
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setUTCDate(monday.getUTCDate() - diff);
  return monday.toISOString().slice(0, 10);
}

function scoreColor(s: number | null | undefined): string {
  if (s == null) return "#94a3b8";
  if (s >= 85) return "#10b981";
  if (s >= 70) return "#65a30d";
  if (s >= 55) return "#ca8a04";
  if (s >= 40) return "#ea580c";
  return "#dc2626";
}

function scoreLabel(s: number | null | undefined): string {
  if (s == null) return "No data";
  if (s >= 85) return "Excellent";
  if (s >= 70) return "Good";
  if (s >= 55) return "Fair";
  if (s >= 40) return "Poor";
  return "Critical";
}

function deltaDisplay(d: number | null | undefined) {
  if (d == null) return null;
  const abs = Math.abs(d);
  if (abs < 0.5) return { icon: Minus, text: "Stable", color: "#94a3b8" };
  if (d > 0)     return { icon: TrendingUp,   text: `+${abs.toFixed(1)}`, color: "#10b981" };
  return             { icon: TrendingDown, text: `-${abs.toFixed(1)}`, color: "#f43f5e" };
}

const CATEGORY_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  gut:     { label: "Gut",     color: "#10b981", icon: Leaf      },
  skin:    { label: "Skin",    color: "#f59e0b", icon: Heart     },
  habit:   { label: "Habits",  color: "#6366f1", icon: CheckCircle2 },
  fitness: { label: "Fitness", color: "#f43f5e", icon: Dumbbell  },
  sleep:   { label: "Sleep",   color: "#8b5cf6", icon: Moon      },
  general: { label: "General", color: "#94a3b8", icon: Sparkles  },
};

// ── PDF export ─────────────────────────────────────────────────────────────────
function triggerPrint() {
  window.print();
}

// ── Report Card (history list item) ───────────────────────────────────────────
function ReportCard({
  report,
  onOpen,
}: {
  report: WeeklyReport;
  onOpen: (id: number) => void;
}) {
  const overall = report.avgOverallScore;
  const color   = scoreColor(overall);
  const delta   = deltaDisplay(report.deltaOverall);
  const DeltaIcon = delta?.icon ?? Minus;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl p-5 hover:border-primary/30 cursor-pointer transition-all group"
      onClick={() => onOpen(report.id)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">
              Week of {format(parseISO(report.weekStart), "MMM d")}
              {" – "}
              {format(parseISO(report.weekEnd), "MMM d, yyyy")}
            </span>
          </div>
          {report.aiSummary && (
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-3">
              {report.aiSummary}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Gut",     val: report.avgGutScore,     color: "#10b981" },
              { label: "Skin",    val: report.avgSkinScore,    color: "#f59e0b" },
              { label: "Habits",  val: report.avgHabitScore,   color: "#6366f1" },
              { label: "Fitness", val: report.avgFitnessScore, color: "#f43f5e" },
            ].map(({ label, val, color: c }) => val != null ? (
              <span key={label} className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${c}15`, color: c }}>
                {label} {Math.round(val)}
              </span>
            ) : null)}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          {overall != null ? (
            <div className="flex flex-col items-center">
              <span className="text-2xl font-black" style={{ color }}>{Math.round(overall)}</span>
              <span className="text-[10px] font-semibold text-muted-foreground">/100</span>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">No score</span>
          )}
          {delta && (
            <div className="flex items-center gap-1">
              <DeltaIcon className="h-3 w-3" style={{ color: delta.color }} />
              <span className="text-[10px] font-bold" style={{ color: delta.color }}>{delta.text}</span>
            </div>
          )}
          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors mt-1" />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 text-[10px] text-muted-foreground border-t border-border/50 pt-3">
        <span>{report.checkinCount}/7 check-ins</span>
        <span>·</span>
        <span>{report.mealCount} meals</span>
        <span>·</span>
        <span>{report.symptomCount} symptom logs</span>
        <span className="ml-auto">
          {format(new Date(report.generatedAt), "MMM d 'at' h:mm a")}
        </span>
      </div>
    </motion.div>
  );
}

// ── Score Ring ─────────────────────────────────────────────────────────────────
function ScoreRing({ value, label, color, size = 80 }: { value: number; label: string; color: string; size?: number }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - value / 100);
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="-rotate-90" width={size} height={size}>
          <circle cx={size/2} cy={size/2} r={r} strokeWidth={6} stroke="hsl(215 20% 18%)" fill="transparent" />
          <circle cx={size/2} cy={size/2} r={r} strokeWidth={6}
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round" fill="transparent" style={{ stroke: color, transition: "stroke-dashoffset 1s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-black text-foreground">{Math.round(value)}</span>
        </div>
      </div>
      <span className="text-[10px] font-semibold text-muted-foreground">{label}</span>
    </div>
  );
}

// ── Metric Pill ────────────────────────────────────────────────────────────────
function MetricPill({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string; color: string }) {
  return (
    <div className="flex items-center gap-2 bg-muted/40 rounded-xl p-3">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}15` }}>
        <Icon className="h-3.5 w-3.5" style={{ color }} />
      </div>
      <div>
        <div className="text-[10px] text-muted-foreground">{label}</div>
        <div className="text-sm font-bold text-foreground leading-tight">{value}</div>
      </div>
    </div>
  );
}

// ── Report Detail View ─────────────────────────────────────────────────────────
function ReportDetail({ reportId, onBack }: { reportId: number; onBack: () => void }) {
  const { data: report, isLoading } = useGetReport(reportId);
  const printRef = useRef<HTMLDivElement>(null);

  if (isLoading) {
    return (
      <div className="space-y-4 mt-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
      </div>
    );
  }

  if (!report) return null;

  const overall    = report.avgOverallScore;
  const color      = scoreColor(overall);
  const scoreTimeline = (report.scoreTimeline as { date: string; overall: number; gut: number; skin: number; habit: number; fitness: number }[] | null) ?? [];
  const symptomHeatmap = (report.symptomHeatmap as { day: string; mood?: number; fatigue?: number; bloating?: number; acneSeverity?: number; digestionQuality?: number }[] | null) ?? [];
  const topFoods   = (report.topFoods as { name: string; count: number; mealType: string }[] | null) ?? [];
  const insights   = (report.insights as string[] | null) ?? [];
  const foodTriggers = (report.foodTriggers as { food: string; symptom: string; confidence: number }[] | null) ?? [];
  const symptomTriggers = (report.symptomTriggers as { trigger: string; effect: string }[] | null) ?? [];
  const aiRecs     = (report.recommendations as { title: string; description: string; category: string; priority: string }[] | null) ?? [];

  const radarData = [
    { subject: "Gut",     value: report.avgGutScore     ?? 0, full: 100 },
    { subject: "Skin",    value: report.avgSkinScore     ?? 0, full: 100 },
    { subject: "Habits",  value: report.avgHabitScore    ?? 0, full: 100 },
    { subject: "Fitness", value: report.avgFitnessScore  ?? 0, full: 100 },
    { subject: "Sleep",   value: (report.avgSleepQuality ?? 0) * 10, full: 100 },
    { subject: "Mood",    value: (report.avgMood ?? 0) * 10, full: 100 },
  ];

  const symptomData = symptomHeatmap.map(d => ({
    day: d.day ? format(parseISO(d.day), "EEE") : "",
    Mood:      d.mood      != null ? d.mood * 10 : null,
    Fatigue:   d.fatigue   != null ? (10 - d.fatigue) * 10 : null,
    Bloating:  d.bloating  != null ? (10 - d.bloating) * 10 : null,
    Digestion: d.digestionQuality != null ? d.digestionQuality * 10 : null,
  }));

  const deltaItems = [
    { label: "Overall",  val: report.deltaOverall,  color: scoreColor(overall) },
    { label: "Gut",      val: report.deltaGut,       color: "#10b981" },
    { label: "Skin",     val: report.deltaSkin,      color: "#f59e0b" },
    { label: "Habits",   val: report.deltaHabit,     color: "#6366f1" },
    { label: "Fitness",  val: report.deltaFitness,   color: "#f43f5e" },
  ];

  return (
    <div ref={printRef}>
      {/* Back + actions */}
      <div className="flex items-center justify-between mb-6 print:hidden">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 -ml-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to reports
        </Button>
        <Button variant="outline" size="sm" onClick={triggerPrint} className="gap-1.5 rounded-xl border-border">
          <Download className="h-3.5 w-3.5" /> Export PDF
        </Button>
      </div>

      {/* Print header */}
      <div className="hidden print:block mb-8">
        <h1 className="text-2xl font-black text-foreground">VitalFlow Health Report</h1>
        <p className="text-sm text-muted-foreground">Week of {format(parseISO(report.weekStart), "MMMM d")} – {format(parseISO(report.weekEnd), "MMMM d, yyyy")}</p>
      </div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-6 mb-5"
      >
        <div className="flex flex-col sm:flex-row gap-5">
          {/* Overall score */}
          <div className="flex flex-col items-center gap-1 shrink-0">
            <div className="relative w-24 h-24">
              <svg className="-rotate-90" width="96" height="96">
                <circle cx="48" cy="48" r="40" strokeWidth="7" stroke="hsl(215 20% 18%)" fill="transparent" />
                {overall != null && (
                  <circle cx="48" cy="48" r="40" strokeWidth="7"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - overall / 100)}
                    strokeLinecap="round" fill="transparent" style={{ stroke: color }}
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-foreground leading-tight">
                  {overall != null ? Math.round(overall) : "–"}
                </span>
                <span className="text-[9px] text-muted-foreground">/100</span>
              </div>
            </div>
            <span className="text-xs font-bold" style={{ color }}>{scoreLabel(overall)}</span>
          </div>

          {/* Info + summary */}
          <div className="flex-1">
            <h2 className="text-lg font-bold text-foreground mb-0.5">
              Week of {format(parseISO(report.weekStart), "MMMM d")}
              {" – "}
              {format(parseISO(report.weekEnd), "MMMM d, yyyy")}
            </h2>
            <div className="flex gap-3 text-[10px] text-muted-foreground mb-3">
              <span>{report.checkinCount}/7 check-ins</span>
              <span>·</span>
              <span>{report.mealCount} meals tracked</span>
              <span>·</span>
              <span>{report.symptomCount} symptom logs</span>
            </div>
            {report.aiSummary && (
              <p className="text-sm text-muted-foreground leading-relaxed">{report.aiSummary}</p>
            )}
          </div>

          {/* Score rings */}
          <div className="flex gap-3 flex-wrap justify-center sm:justify-end shrink-0">
            <ScoreRing value={report.avgGutScore ?? 0}     label="Gut"     color="#10b981" size={64} />
            <ScoreRing value={report.avgSkinScore ?? 0}    label="Skin"    color="#f59e0b" size={64} />
            <ScoreRing value={report.avgHabitScore ?? 0}   label="Habits"  color="#6366f1" size={64} />
            <ScoreRing value={report.avgFitnessScore ?? 0} label="Fitness" color="#f43f5e" size={64} />
          </div>
        </div>
      </motion.div>

      {/* 2-col grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">

        {/* Score timeline chart */}
        {scoreTimeline.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-card border border-border rounded-2xl p-5">
            <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-indigo-400" /> Score Trends
            </h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={scoreTimeline} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  {[
                    { key: "overall", color: "#6366f1" },
                    { key: "gut",     color: "#10b981" },
                    { key: "skin",    color: "#f59e0b" },
                    { key: "habit",   color: "#8b5cf6" },
                    { key: "fitness", color: "#f43f5e" },
                  ].map(({ key, color: c }) => (
                    <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={c} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={c} stopOpacity={0.02} />
                    </linearGradient>
                  ))}
                </defs>
                <XAxis dataKey="date" tickFormatter={v => format(parseISO(v), "EEE")} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "hsl(222 47% 11%)", border: "1px solid hsl(215 20% 25%)", borderRadius: 12, fontSize: 11 }} />
                <Area type="monotone" dataKey="overall" stroke="#6366f1" fill="url(#grad-overall)" strokeWidth={2} dot={false} name="Overall" />
                <Area type="monotone" dataKey="gut"     stroke="#10b981" fill="url(#grad-gut)"     strokeWidth={1.5} dot={false} name="Gut" />
                <Area type="monotone" dataKey="skin"    stroke="#f59e0b" fill="url(#grad-skin)"    strokeWidth={1.5} dot={false} name="Skin" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Radar chart */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-card border border-border rounded-2xl p-5">
          <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-rose-400" /> Health Overview
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <RadarChart data={radarData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <PolarGrid stroke="hsl(215 20% 20%)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Symptom chart */}
        {symptomData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-card border border-border rounded-2xl p-5">
            <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4 text-amber-400" /> Daily Symptoms (0–100)
            </h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={symptomData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "hsl(222 47% 11%)", border: "1px solid hsl(215 20% 25%)", borderRadius: 12, fontSize: 11 }} />
                <Bar dataKey="Mood"      stackId="a" fill="#10b981" radius={[0,0,0,0]} />
                <Bar dataKey="Digestion" stackId="b" fill="#6366f1" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Week-over-week deltas */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-card border border-border rounded-2xl p-5">
          <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-400" /> Week-over-Week Change
          </h3>
          <div className="space-y-3">
            {deltaItems.map(({ label, val, color: c }) => {
              const d = deltaDisplay(val);
              if (!d) return (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <span className="text-xs text-muted-foreground">–</span>
                </div>
              );
              const DIcon = d.icon;
              return (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: c }} />
                    <span className="text-xs text-foreground font-medium">{label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <DIcon className="h-3 w-3" style={{ color: d.color }} />
                    <span className="text-xs font-bold" style={{ color: d.color }}>{d.text}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Metrics row */}
          <div className="mt-4 pt-4 border-t border-border/50 grid grid-cols-2 gap-2">
            {report.avgSleepHours != null && (
              <MetricPill icon={Moon}     label="Avg Sleep"  value={`${report.avgSleepHours.toFixed(1)}h`}    color="#8b5cf6" />
            )}
            {report.avgWaterIntake != null && (
              <MetricPill icon={Droplets} label="Avg Water"  value={`${report.avgWaterIntake.toFixed(1)}L`}   color="#0ea5e9" />
            )}
            {report.avgStressLevel != null && (
              <MetricPill icon={Brain}    label="Avg Stress" value={`${report.avgStressLevel.toFixed(1)}/10`} color="#f43f5e" />
            )}
            {report.avgEnergyLevel != null && (
              <MetricPill icon={Zap}      label="Avg Energy" value={`${report.avgEnergyLevel.toFixed(1)}/10`} color="#f59e0b" />
            )}
          </div>
        </motion.div>
      </div>

      {/* AI Insights */}
      {insights.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-card border border-violet-500/20 rounded-2xl p-5 mb-5">
          <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-400" /> AI Insights
          </h3>
          <div className="space-y-3">
            {insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-violet-500/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Star className="h-3 w-3 text-violet-400" />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{insight}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Food Triggers + Symptom Triggers side by side */}
      {(foodTriggers.length > 0 || symptomTriggers.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          {foodTriggers.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
              className="bg-card border border-amber-500/20 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                <Utensils className="h-4 w-4 text-amber-400" /> Food Triggers
              </h3>
              <div className="space-y-3">
                {foodTriggers.map((ft, i) => (
                  <div key={i} className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-foreground capitalize">{ft.food}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">→ {ft.symptom}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <div className="h-1 w-12 bg-border rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full"
                          style={{ width: `${ft.confidence * 100}%` }} />
                      </div>
                      <span className="text-[10px] text-muted-foreground">{Math.round(ft.confidence * 100)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {symptomTriggers.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="bg-card border border-rose-500/20 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-400" /> Symptom Triggers
              </h3>
              <div className="space-y-3">
                {symptomTriggers.map((st, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0 mt-1.5" />
                    <div>
                      <p className="text-xs font-semibold text-foreground">{st.trigger}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">→ {st.effect}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* AI Recommendations */}
      {aiRecs.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="bg-card border border-emerald-500/20 rounded-2xl p-5 mb-5">
          <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Recommendations for Next Week
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {aiRecs.map((rec, i) => {
              const cat = CATEGORY_CONFIG[rec.category] ?? CATEGORY_CONFIG.general;
              const CatIcon = cat.icon;
              const isHigh = rec.priority === "high";
              return (
                <div key={i} className="flex items-start gap-3 bg-muted/30 rounded-xl p-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${cat.color}15` }}>
                    <CatIcon className="h-3.5 w-3.5" style={{ color: cat.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <p className="text-xs font-semibold text-foreground">{rec.title}</p>
                      {isHigh && <span className="text-[9px] font-bold bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded-full">Priority</span>}
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{rec.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Top foods */}
      {topFoods.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="bg-card border border-border rounded-2xl p-5">
          <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <Utensils className="h-4 w-4 text-amber-400" /> Most Logged Foods
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {topFoods.slice(0, 9).map((f, i) => (
              <div key={i} className="flex items-center gap-2 bg-muted/30 rounded-xl px-3 py-2">
                <span className="text-[10px] font-bold text-muted-foreground w-4">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate capitalize">{f.name}</p>
                  <p className="text-[10px] text-muted-foreground">{f.count}× · {f.mealType}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const [openReportId, setOpenReportId] = useState<number | null>(null);
  const [generating, setGenerating]     = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useListReports({ limit: 52, offset: 0 }, {
    query: { queryKey: ["reports"] },
  });
  const { mutateAsync: generateReport } = useGenerateReport();

  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    try {
      const report = await generateReport({ data: { weekStart: getLastMonday() } });
      await queryClient.invalidateQueries({ queryKey: ["reports"] });
      setOpenReportId(report.id);
    } catch (err) {
      console.error("Failed to generate report", err);
    } finally {
      setGenerating(false);
    }
  }, [generateReport, queryClient]);

  const reports = data?.reports ?? [];

  // ── Report detail view ──
  if (openReportId != null) {
    return (
      <div className="max-w-5xl mx-auto">
        <ReportDetail reportId={openReportId} onBack={() => setOpenReportId(null)} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-violet-500/10 flex items-center justify-center">
              <FileText className="h-4 w-4 text-violet-400" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Health Reports</h1>
          </div>
          <p className="text-sm text-muted-foreground font-medium">
            AI-generated weekly summaries with charts and insights
          </p>
        </div>
        <Button
          onClick={handleGenerate}
          disabled={generating}
          className="gap-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 h-9 text-sm font-semibold"
        >
          {generating
            ? <><RefreshCw className="h-4 w-4 animate-spin" /> Generating…</>
            : <><Sparkles className="h-4 w-4" /> Generate This Week</>
          }
        </Button>
      </motion.div>

      {/* Generating spinner */}
      <AnimatePresence>
        {generating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-5"
          >
            <div className="bg-violet-500/10 border border-violet-500/20 rounded-2xl p-6 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5 text-violet-400 animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">AI is analyzing your week…</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Crunching data across meals, symptoms, check-ins, and wellness scores. This takes ~15 seconds.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-36 w-full rounded-2xl" />)}
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-card border border-dashed border-border rounded-2xl p-16 text-center">
          <FileText className="h-14 w-14 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="text-foreground font-semibold text-lg mb-2">No reports yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
            Generate your first AI weekly report to see personalized insights, triggers, and recommendations.
          </p>
          <Button onClick={handleGenerate} disabled={generating} className="gap-2 rounded-xl">
            <Sparkles className="h-4 w-4" /> Generate Report
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map(r => (
            <ReportCard key={r.id} report={r} onOpen={id => setOpenReportId(id)} />
          ))}
        </div>
      )}
    </div>
  );
}
