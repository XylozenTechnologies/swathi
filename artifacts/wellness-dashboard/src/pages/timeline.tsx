import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO, isToday, isYesterday, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, subMonths, addMonths } from "date-fns";
import { useGetTimeline, TimelineEvent } from "@workspace/api-client-react";
import {
  Utensils, Activity, ClipboardCheck, TrendingUp, Sparkles,
  ChevronLeft, ChevronRight, Calendar, Filter, Loader2,
  Droplets, Moon, Zap, Heart, Brain, Leaf, CheckCircle2, Clock,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// ── Config ───────────────────────────────────────────────────────────────────
const EVENT_TYPES = [
  { key: "all",            label: "All",             icon: Filter      },
  { key: "meal",           label: "Meals",           icon: Utensils    },
  { key: "symptom",        label: "Symptoms",        icon: Activity    },
  { key: "checkin",        label: "Check-ins",       icon: ClipboardCheck },
  { key: "score",          label: "Scores",          icon: TrendingUp  },
  { key: "recommendation", label: "AI Recs",         icon: Sparkles    },
] as const;
type FilterKey = (typeof EVENT_TYPES)[number]["key"];

const TYPE_CONFIG: Record<string, {
  color: string; bg: string; border: string;
  icon: React.ElementType; accent: string;
}> = {
  meal:           { color: "#f59e0b", bg: "bg-amber-500/10",   border: "border-amber-500/20",  icon: Utensils,      accent: "text-amber-400" },
  symptom:        { color: "#f43f5e", bg: "bg-rose-500/10",    border: "border-rose-500/20",   icon: Activity,      accent: "text-rose-400"  },
  checkin:        { color: "#10b981", bg: "bg-emerald-500/10", border: "border-emerald-500/20",icon: ClipboardCheck, accent: "text-emerald-400"},
  score:          { color: "#6366f1", bg: "bg-indigo-500/10",  border: "border-indigo-500/20", icon: TrendingUp,    accent: "text-indigo-400"},
  recommendation: { color: "#8b5cf6", bg: "bg-violet-500/10",  border: "border-violet-500/20", icon: Sparkles,      accent: "text-violet-400"},
};

const MEAL_TYPE_ICON: Record<string, React.ElementType> = {
  breakfast: Moon,
  lunch: Utensils,
  dinner: Utensils,
  snacks: Zap,
};

const CATEGORY_CONFIG: Record<string, { color: string; label: string }> = {
  gut:       { color: "#10b981", label: "Gut" },
  skin:      { color: "#f59e0b", label: "Skin" },
  habit:     { color: "#6366f1", label: "Habit" },
  fitness:   { color: "#f43f5e", label: "Fitness" },
  general:   { color: "#94a3b8", label: "General" },
  breakfast: { color: "#f59e0b", label: "Breakfast" },
  lunch:     { color: "#10b981", label: "Lunch" },
  dinner:    { color: "#6366f1", label: "Dinner" },
  snacks:    { color: "#f43f5e", label: "Snack" },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function dateLabel(dateStr: string): string {
  const d = parseISO(dateStr);
  if (isToday(d))     return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "EEEE, MMMM d");
}

function scoreColor(s: number): string {
  if (s >= 85) return "#10b981";
  if (s >= 70) return "#65a30d";
  if (s >= 55) return "#ca8a04";
  if (s >= 40) return "#ea580c";
  return "#dc2626";
}

// ── Sub-components ────────────────────────────────────────────────────────────
function ScoreMiniBar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1 h-1 bg-border rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${(value / max) * 100}%`, backgroundColor: color }} />
      </div>
      <span className="text-[10px] font-semibold text-muted-foreground w-6 text-right">{value}</span>
    </div>
  );
}

function MealCard({ event }: { event: TimelineEvent }) {
  const cfg = TYPE_CONFIG.meal;
  const meta = event.metadata as Record<string, unknown>;
  const MealIcon = MEAL_TYPE_ICON[String(meta.mealType ?? "").toLowerCase()] ?? Utensils;
  const catColor = CATEGORY_CONFIG[String(meta.mealType ?? "")]?.color ?? cfg.color;

  return (
    <div className={`rounded-2xl border ${cfg.border} bg-card p-4 hover:border-amber-500/30 transition-colors`}>
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
          <MealIcon className="h-4 w-4" style={{ color: cfg.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-foreground text-sm leading-tight">{event.title}</h4>
            {event.category && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0"
                style={{ backgroundColor: `${catColor}15`, color: catColor }}>
                {CATEGORY_CONFIG[event.category]?.label ?? event.category}
              </span>
            )}
          </div>
          {event.subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{event.subtitle}</p>
          )}
          {meta.notes != null && (
            <p className="text-xs text-muted-foreground/70 mt-1.5 italic">"{String(meta.notes)}"</p>
          )}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {!!meta.hasDairy && <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-medium">Dairy</span>}
            {!!meta.hasGluten && <span className="text-[10px] bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded-full font-medium">Gluten</span>}
            {(meta.processedScore as number) > 5 && <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full font-medium">Processed</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function SymptomCard({ event }: { event: TimelineEvent }) {
  const cfg = TYPE_CONFIG.symptom;
  const meta = event.metadata as Record<string, unknown>;

  const metrics = [
    { key: "mood",             label: "Mood",       max: 10, invert: false },
    { key: "fatigue",          label: "Fatigue",    max: 10, invert: true  },
    { key: "stress",           label: "Stress",     max: 10, invert: true  },
    { key: "bloating",         label: "Bloating",   max: 10, invert: true  },
    { key: "digestionQuality", label: "Digestion",  max: 10, invert: false },
    { key: "brainFog",         label: "Brain Fog",  max: 10, invert: true  },
  ].filter(m => meta[m.key] != null);

  return (
    <div className={`rounded-2xl border ${cfg.border} bg-card p-4 hover:border-rose-500/30 transition-colors`}>
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
          <span className="text-lg leading-none">{String(meta.moodEmoji ?? "🌡️")}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-semibold text-foreground text-sm">Daily Symptoms</h4>
            {event.scoreLabel && (
              <span className="text-[10px] font-semibold text-muted-foreground">{event.scoreLabel}</span>
            )}
          </div>
          {metrics.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
              {metrics.map(m => {
                const val = meta[m.key] as number;
                const displayVal = m.invert ? 10 - val : val;
                const color = displayVal >= 7 ? "#10b981" : displayVal >= 4 ? "#f59e0b" : "#f43f5e";
                return (
                  <div key={m.key}>
                    <div className="flex justify-between mb-0.5">
                      <span className="text-[10px] text-muted-foreground">{m.label}</span>
                      <span className="text-[10px] font-semibold text-foreground">{val}/{m.max}</span>
                    </div>
                    <ScoreMiniBar value={val} max={m.max} color={color} />
                  </div>
                );
              })}
            </div>
          )}
          {meta.notes != null && (
            <p className="text-xs text-muted-foreground/70 mt-2 italic">"{String(meta.notes)}"</p>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckinCard({ event }: { event: TimelineEvent }) {
  const cfg = TYPE_CONFIG.checkin;
  const meta = event.metadata as Record<string, unknown>;
  const stats = [
    { icon: Moon,     label: "Sleep",  value: meta.sleepHours != null ? `${meta.sleepHours}h` : null, color: "#6366f1" },
    { icon: Droplets, label: "Water",  value: meta.waterIntake != null ? `${meta.waterIntake}L` : null, color: "#0ea5e9" },
    { icon: Zap,      label: "Energy", value: meta.energyLevel != null ? `${meta.energyLevel}/10` : null, color: "#f59e0b" },
    { icon: Brain,    label: "Stress", value: meta.stressLevel != null ? `${meta.stressLevel}/10` : null, color: "#f43f5e" },
  ].filter(s => s.value != null);

  return (
    <div className={`rounded-2xl border ${cfg.border} bg-card p-4 hover:border-emerald-500/30 transition-colors`}>
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
          <ClipboardCheck className="h-4 w-4" style={{ color: cfg.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-foreground text-sm">Daily Check-in</h4>
            {meta.mood != null && (
              <span className="text-[10px] text-muted-foreground capitalize">{String(meta.mood)}</span>
            )}
          </div>
          {stats.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-3">
              {stats.map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
                    <Icon className="h-3 w-3" style={{ color }} />
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground">{label}</div>
                    <div className="text-xs font-semibold text-foreground leading-tight">{value}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {/* Scores grid */}
          <div className="mt-3 grid grid-cols-4 gap-2">
            {[
              { label: "Gut",     value: meta.gutHealth,    color: "#10b981" },
              { label: "Skin",    value: meta.skinHealth,   color: "#f59e0b" },
              { label: "Habits",  value: meta.habitScore,   color: "#6366f1" },
              { label: "Fitness", value: meta.fitnessScore, color: "#f43f5e" },
            ].filter(s => s.value != null).map(({ label, value, color }) => (
              <div key={label} className="text-center">
                <div className="text-sm font-bold" style={{ color }}>{String(value)}</div>
                <div className="text-[10px] text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreCard({ event }: { event: TimelineEvent }) {
  const cfg = TYPE_CONFIG.score;
  const meta = event.metadata as Record<string, unknown>;
  const overall = event.score ?? 0;
  const color = scoreColor(overall);

  return (
    <div className={`rounded-2xl border ${cfg.border} bg-card p-4 hover:border-indigo-500/30 transition-colors`}>
      <div className="flex items-center gap-3">
        <div className="relative w-12 h-12 shrink-0">
          <svg className="transform -rotate-90" width="48" height="48">
            <circle strokeWidth="3" stroke="hsl(215 20% 25%)" fill="transparent" r="21" cx="24" cy="24" />
            <circle
              strokeWidth="3" strokeDasharray={2 * Math.PI * 21}
              strokeDashoffset={2 * Math.PI * 21 * (1 - overall / 100)}
              strokeLinecap="round" fill="transparent" r="21" cx="24" cy="24"
              style={{ stroke: color, transition: "stroke-dashoffset 1s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-foreground">{overall}</span>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-foreground text-sm">Wellness Score</h4>
            {event.scoreLabel && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${color}15`, color }}>
                {event.scoreLabel}
              </span>
            )}
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {[
              { label: "Gut",     value: meta.gutScore,     color: "#10b981" },
              { label: "Skin",    value: meta.skinScore,    color: "#f59e0b" },
              { label: "Habits",  value: meta.habitScore,   color: "#6366f1" },
              { label: "Fitness", value: meta.fitnessScore, color: "#f43f5e" },
            ].map(({ label, value, color: c }) => (
              <div key={label}>
                <div className="flex justify-between mb-0.5">
                  <span className="text-[9px] text-muted-foreground">{label}</span>
                  <span className="text-[9px] font-semibold text-foreground">{Math.round(value as number)}</span>
                </div>
                <ScoreMiniBar value={Math.round(value as number)} max={100} color={c} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function RecommendationCard({ event }: { event: TimelineEvent }) {
  const cfg = TYPE_CONFIG.recommendation;
  const meta = event.metadata as Record<string, unknown>;
  const catColor = CATEGORY_CONFIG[String(meta.category ?? "")]?.color ?? cfg.color;
  const isCompleted = !!meta.completed;
  const isHigh = meta.priority === "high";

  return (
    <div className={`rounded-2xl border ${isCompleted ? "border-border/50 opacity-70" : `${cfg.border}`} bg-card p-4 hover:border-violet-500/30 transition-colors`}>
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
          {isCompleted
            ? <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            : <Sparkles className="h-4 w-4" style={{ color: cfg.color }} />
          }
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className={`font-semibold text-sm leading-tight ${isCompleted ? "line-through text-muted-foreground" : "text-foreground"}`}>
              {event.title}
            </h4>
            <div className="flex gap-1 shrink-0">
              {isHigh && !isCompleted && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400">Priority</span>
              )}
              {event.category && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: `${catColor}15`, color: catColor }}>
                  {CATEGORY_CONFIG[event.category]?.label ?? event.category}
                </span>
              )}
            </div>
          </div>
          {event.subtitle && (
            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{event.subtitle}</p>
          )}
          {isCompleted && meta.completedAt != null && (
            <p className="text-[10px] text-emerald-400 mt-1.5 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Completed {format(new Date(String(meta.completedAt)), "MMM d")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function TimelineCard({ event }: { event: TimelineEvent }) {
  const cfg = TYPE_CONFIG[event.type] ?? TYPE_CONFIG.checkin;

  const cardMap: Record<string, React.ReactNode> = {
    meal:           <MealCard event={event} />,
    symptom:        <SymptomCard event={event} />,
    checkin:        <CheckinCard event={event} />,
    score:          <ScoreCard event={event} />,
    recommendation: <RecommendationCard event={event} />,
  };

  const timeStr = event.time ? format(new Date(event.time), "h:mm a") : null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="flex gap-4"
    >
      {/* Timeline connector */}
      <div className="flex flex-col items-center shrink-0">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${cfg.color}15`, border: `1px solid ${cfg.color}25` }}>
          {(() => { const Icon = cfg.icon; return <Icon className="h-4 w-4" style={{ color: cfg.color }} />; })()}
        </div>
        <div className="flex-1 w-px bg-border/40 mt-2" />
      </div>

      {/* Card content */}
      <div className="flex-1 pb-4 min-w-0">
        {timeStr && (
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground mb-2">
            <Clock className="h-3 w-3" />
            {timeStr}
          </div>
        )}
        {cardMap[event.type] ?? (
          <div className="bg-card border border-border rounded-2xl p-4">
            <p className="text-sm font-medium text-foreground">{event.title}</p>
            {event.subtitle && <p className="text-xs text-muted-foreground mt-1">{event.subtitle}</p>}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function DateSeparator({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="h-px flex-1 bg-border/40" />
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest whitespace-nowrap px-2">
        {label}
      </span>
      <div className="h-px flex-1 bg-border/40" />
    </div>
  );
}

// ── Mini Calendar ─────────────────────────────────────────────────────────────
function MiniCalendar({
  onSelect,
  activeDates,
}: {
  onSelect: (date: string) => void;
  activeDates: Set<string>;
}) {
  const [viewing, setViewing] = useState(new Date());
  const days = eachDayOfInterval({ start: startOfMonth(viewing), end: endOfMonth(viewing) });
  const startPad = startOfMonth(viewing).getDay();

  return (
    <div className="bg-card border border-border rounded-2xl p-4 w-64 shrink-0">
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setViewing(v => subMonths(v, 1))} className="p-1 hover:bg-muted rounded-lg transition-colors">
          <ChevronLeft className="h-4 w-4 text-muted-foreground" />
        </button>
        <span className="text-sm font-semibold text-foreground">{format(viewing, "MMMM yyyy")}</span>
        <button onClick={() => setViewing(v => addMonths(v, 1))} className="p-1 hover:bg-muted rounded-lg transition-colors">
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
      <div className="grid grid-cols-7 mb-2">
        {["S","M","T","W","T","F","S"].map((d, i) => (
          <div key={i} className="text-center text-[10px] text-muted-foreground font-medium py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} />)}
        {days.map(day => {
          const dateStr = format(day, "yyyy-MM-dd");
          const hasData = activeDates.has(dateStr);
          const today   = isToday(day);
          return (
            <button
              key={dateStr}
              onClick={() => onSelect(dateStr)}
              className={`relative h-7 w-full flex items-center justify-center rounded-lg text-xs font-medium transition-all
                ${today     ? "bg-emerald-500/20 text-emerald-400 font-bold" : ""}
                ${hasData && !today ? "text-foreground hover:bg-muted" : "text-muted-foreground/50"}
                ${!hasData  ? "cursor-default" : "cursor-pointer hover:bg-muted"}
              `}
            >
              {format(day, "d")}
              {hasData && !today && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function TimelinePage() {
  const [filter, setFilter]       = useState<FilterKey>("all");
  const [showCal, setShowCal]     = useState(false);
  const [events, setEvents]       = useState<TimelineEvent[]>([]);
  const [cursor, setCursor]       = useState<string | undefined>(undefined);
  const [hasMore, setHasMore]     = useState(true);
  const [jumpDate, setJumpDate]   = useState<string | undefined>(undefined);
  const loadMoreRef               = useRef<HTMLDivElement>(null);

  const typesParam = filter === "all" ? undefined : filter;

  const { data, isFetching, isLoading } = useGetTimeline({
    before: cursor,
    limit: 25,
    types: typesParam,
  }, {
    query: {
      queryKey: ["timeline", filter, cursor],
      staleTime: 60_000,
    },
  });

  // Accumulate pages
  useEffect(() => {
    if (!data) return;
    setEvents(prev => {
      const existingIds = new Set(prev.map(e => e.id));
      const newEvts = data.events.filter(e => !existingIds.has(e.id));
      return [...prev, ...newEvts];
    });
    setHasMore(data.hasMore);
  }, [data]);

  // Reset on filter change
  useEffect(() => {
    setEvents([]);
    setCursor(undefined);
    setHasMore(true);
  }, [filter]);

  // Infinite scroll observer
  const loadMore = useCallback(() => {
    if (!hasMore || isFetching) return;
    if (data?.nextCursor) setCursor(data.nextCursor);
  }, [hasMore, isFetching, data]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) loadMore();
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [loadMore]);

  // Jump to date
  const handleDateSelect = (dateStr: string) => {
    setShowCal(false);
    const el = document.getElementById(`date-${dateStr}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Active dates for calendar dots
  const activeDates = useMemo(() => new Set(events.map(e => e.date)), [events]);

  // Group events by date
  const grouped = useMemo(() => {
    const map = new Map<string, TimelineEvent[]>();
    for (const e of events) {
      const arr = map.get(e.date) ?? [];
      arr.push(e);
      map.set(e.date, arr);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [events]);

  const totalEvents = events.length;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Calendar className="h-4 w-4 text-emerald-400" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Health Timeline</h1>
            </div>
            <p className="text-sm text-muted-foreground font-medium">
              {totalEvents > 0 ? `${totalEvents} events · Your complete wellness journey` : "Your complete wellness journey"}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCal(v => !v)}
            className="rounded-xl border-border h-8 text-xs"
          >
            <Calendar className="h-3.5 w-3.5 mr-1.5" />
            Calendar
          </Button>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap gap-2">
          {EVENT_TYPES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full transition-all ${
                filter === key
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-secondary text-secondary-foreground hover:bg-muted"
              }`}
            >
              <Icon className="h-3 w-3" />
              {label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Main layout */}
      <div className="flex gap-6 items-start">
        {/* Timeline feed */}
        <div className="flex-1 min-w-0">
          {isLoading && events.length === 0 ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="w-8 h-8 rounded-xl shrink-0" />
                  <Skeleton className="flex-1 h-28 rounded-2xl" />
                </div>
              ))}
            </div>
          ) : grouped.length === 0 && !isFetching ? (
            <div className="bg-card border border-dashed border-border rounded-2xl p-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-foreground font-semibold text-lg mb-2">No events yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Start logging check-ins, meals, and symptoms to build your health timeline.
              </p>
            </div>
          ) : (
            <div>
              {grouped.map(([date, dayEvents]) => (
                <div key={date} id={`date-${date}`}>
                  <DateSeparator label={dateLabel(date)} />
                  <div className="space-y-0">
                    {dayEvents.map(event => (
                      <TimelineCard key={event.id} event={event} />
                    ))}
                  </div>
                </div>
              ))}

              {/* Infinite scroll trigger */}
              <div ref={loadMoreRef} className="py-6 flex justify-center">
                {isFetching && events.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading more…
                  </div>
                )}
                {!hasMore && events.length > 0 && (
                  <p className="text-xs text-muted-foreground/60">All events loaded</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Calendar sidebar */}
        <AnimatePresence>
          {showCal && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
              className="hidden lg:block sticky top-4"
            >
              <MiniCalendar onSelect={handleDateSelect} activeDates={activeDates} />

              {/* Legend */}
              <div className="mt-3 bg-card border border-border rounded-2xl p-4 w-64">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Event Types</p>
                {Object.entries(TYPE_CONFIG).map(([type, cfg]) => {
                  const Icon = cfg.icon;
                  const label = EVENT_TYPES.find(e => e.key === type)?.label ?? type;
                  return (
                    <div key={type} className="flex items-center gap-2 mb-2">
                      <div className={`w-5 h-5 rounded-md ${cfg.bg} flex items-center justify-center`}>
                        <Icon className="h-3 w-3" style={{ color: cfg.color }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{label}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
