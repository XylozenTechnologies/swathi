import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO, subDays } from "date-fns";
import {
  useGetHabitAnalytics,
  useListHabitAchievements,
  useGetTodayHabits,
  useUpsertHabitLog,
  useDeleteHabitLog,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Flame, Droplets, Dumbbell, Brain, Footprints, Utensils, BedDouble,
  Star, Zap, Trophy, Shield, CheckCircle2, Crown, ClipboardCheck,
  Plus, X, TrendingUp, Target, Calendar, Award, ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
};

// ── Habit metadata ─────────────────────────────────────────────────────────────
interface HabitMeta {
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  color: string;
  unit: string;
  target: number;
  targetLabel: string;
  inputType: "number" | "toggle" | "slider";
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}

const HABIT_META: Record<string, HabitMeta> = {
  hydration: {
    label: "Hydration",
    icon: Droplets,
    color: "#38bdf8",
    unit: "L",
    target: 2.0,
    targetLabel: "2.0L",
    inputType: "number",
    min: 0, max: 6, step: 0.1,
    placeholder: "Litres e.g. 2.5",
  },
  workout: {
    label: "Workout",
    icon: Dumbbell,
    color: "#f97316",
    unit: "min",
    target: 1,
    targetLabel: "30 min",
    inputType: "number",
    min: 0, max: 300, step: 5,
    placeholder: "Duration in minutes",
  },
  meditation: {
    label: "Meditation",
    icon: Brain,
    color: "#a78bfa",
    unit: "min",
    target: 1,
    targetLabel: "10 min",
    inputType: "number",
    min: 0, max: 120, step: 1,
    placeholder: "Duration in minutes",
  },
  steps: {
    label: "Steps",
    icon: Footprints,
    color: "#34d399",
    unit: "steps",
    target: 8000,
    targetLabel: "8,000",
    inputType: "number",
    min: 0, max: 50000, step: 100,
    placeholder: "Step count",
  },
  food_discipline: {
    label: "Food Discipline",
    icon: Utensils,
    color: "#fbbf24",
    unit: "/10",
    target: 7,
    targetLabel: "Score 7+",
    inputType: "slider",
    min: 1, max: 10, step: 1,
  },
  sleep_consistency: {
    label: "Sleep Consistency",
    icon: BedDouble,
    color: "#818cf8",
    unit: "h",
    target: 420,
    targetLabel: "7 hours",
    inputType: "number",
    min: 0, max: 12, step: 0.25,
    placeholder: "Hours slept",
  },
};

const HABIT_TYPES = Object.keys(HABIT_META);

// ── Achievement icon map ───────────────────────────────────────────────────────
const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Star, Flame, Zap, Trophy, Shield, CheckCircle2, Crown, ClipboardCheck,
  Droplets, Dumbbell, Brain, Footprints,
};

// ── Streak display ─────────────────────────────────────────────────────────────
function StreakFlame({ count, color }: { count: number; color: string }) {
  return (
    <div className="flex items-center gap-1">
      <Flame className="h-4 w-4" style={{ color }} />
      <span className="text-sm font-bold" style={{ color }}>{count}</span>
    </div>
  );
}

// ── Weekly mini bar (7 dots) ───────────────────────────────────────────────────
function WeekMini({ habitType, calendarMap }: { habitType: string; calendarMap: Record<string, boolean> }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    const ds = format(d, "yyyy-MM-dd");
    return { ds, done: calendarMap?.[ds] === true, isToday: i === 6 };
  });
  const meta = HABIT_META[habitType]!;
  return (
    <div className="flex items-center gap-0.5">
      {days.map(({ ds, done, isToday }) => (
        <div
          key={ds}
          title={ds}
          className={`h-2 w-2 rounded-full ring-1 ${isToday ? "ring-white/30" : "ring-transparent"}`}
          style={{ backgroundColor: done ? meta.color : "hsl(217.2 32.6% 20%)" }}
        />
      ))}
    </div>
  );
}

// ── Big ring (overall score) ───────────────────────────────────────────────────
function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 80 ? "#34d399" : score >= 60 ? "#fbbf24" : "#f87171";
  return (
    <svg width={130} height={130} viewBox="0 0 130 130" className="mx-auto">
      <circle cx={65} cy={65} r={r} fill="none" stroke="hsl(217.2 32.6% 17.5%)" strokeWidth={12} />
      <circle
        cx={65} cy={65} r={r}
        fill="none" stroke={color} strokeWidth={12}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 65 65)"
        style={{ filter: `drop-shadow(0 0 8px ${color}66)` }}
      />
      <text x={65} y={61} textAnchor="middle" fill={color} fontSize={22} fontWeight={700}>{score}%</text>
      <text x={65} y={78} textAnchor="middle" fill="hsl(215 20.2% 55%)" fontSize={10}>weekly</text>
    </svg>
  );
}

// ── Calendar heatmap (12 weeks × 7 days) ─────────────────────────────────────
function HabitCalendar({ calendarDays }: { calendarDays: Array<{ date: string; completedCount: number; totalHabits: number }> }) {
  const weeks: typeof calendarDays[] = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }
  const dayLabels = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

  function cellColor(count: number, total: number) {
    if (count === 0) return "hsl(217.2 32.6% 15%)";
    const ratio = count / total;
    if (ratio >= 1) return "#34d399";
    if (ratio >= 0.67) return "#a7f3d0";
    if (ratio >= 0.33) return "#fbbf24";
    return "#f87171";
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-0.5 mb-1 pl-6">
        {weeks.map((_, wi) => (
          <div key={wi} className="w-5 text-[9px] text-muted-foreground text-center shrink-0">
            {wi % 3 === 0 ? format(parseISO(weeks[wi]?.[0]?.date ?? "2024-01-01"), "MMM d") : ""}
          </div>
        ))}
      </div>
      <div className="flex gap-0.5">
        <div className="flex flex-col gap-0.5 mr-1">
          {dayLabels.map((d) => (
            <div key={d} className="h-5 text-[9px] text-muted-foreground leading-5">{d}</div>
          ))}
        </div>
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-0.5">
            {Array.from({ length: 7 }, (_, di) => {
              const cell = week[di];
              return (
                <div
                  key={di}
                  title={cell ? `${cell.date}: ${cell.completedCount}/${cell.totalHabits} habits` : ""}
                  className="h-5 w-5 rounded-sm shrink-0 cursor-default"
                  style={{ backgroundColor: cell ? cellColor(cell.completedCount, cell.totalHabits) : "hsl(217.2 32.6% 12%)" }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground">
        <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: "hsl(217.2 32.6% 15%)" }} /> None
        <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: "#f87171" }} /> Low
        <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: "#fbbf24" }} /> Mid
        <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: "#a7f3d0" }} /> Good
        <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: "#34d399" }} /> Perfect
      </div>
    </div>
  );
}

// ── Log habit modal ────────────────────────────────────────────────────────────
function LogHabitModal({
  open, onClose, defaultHabit, todayLogs,
}: {
  open: boolean;
  onClose: () => void;
  defaultHabit: string;
  todayLogs: Array<{ habitType: string; value?: number | null; completed: boolean }>;
}) {
  const [habitType, setHabitType] = useState(defaultHabit);
  const [value, setValue] = useState<number | "">(0);
  const [sliderVal, setSliderVal] = useState(7);
  const [notes, setNotes] = useState("");
  const qc = useQueryClient();
  const upsert = useUpsertHabitLog();

  const meta = HABIT_META[habitType]!;
  const existing = todayLogs.find((l) => l.habitType === habitType);

  function handleOpen(ht: string) {
    setHabitType(ht);
    const ex = todayLogs.find((l) => l.habitType === ht);
    const m = HABIT_META[ht]!;
    if (m.inputType === "slider") {
      setSliderVal(ex?.value ?? 7);
    } else {
      setValue(ex?.value ?? 0);
    }
    setNotes("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const raw = meta.inputType === "slider" ? sliderVal : (value === "" ? 0 : Number(value));
    let convertedValue = raw;
    if (habitType === "sleep_consistency") convertedValue = raw * 60;

    try {
      await upsert.mutateAsync({ data: { habitType, value: convertedValue, notes: notes || undefined } });
      await qc.invalidateQueries({ queryKey: ["getHabitAnalytics"] });
      await qc.invalidateQueries({ queryKey: ["getTodayHabits"] });
      toast.success(`${meta.label} logged!`);
      onClose();
    } catch {
      toast.error("Failed to log habit");
    }
  }

  if (!open) return null;
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          className="relative bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold">Log Habit</h2>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Habit type selector */}
          <div className="grid grid-cols-3 gap-2 mb-5">
            {HABIT_TYPES.map((ht) => {
              const m = HABIT_META[ht]!;
              const Icon = m.icon;
              const done = todayLogs.find((l) => l.habitType === ht)?.completed;
              return (
                <button
                  key={ht}
                  type="button"
                  onClick={() => handleOpen(ht)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all text-xs font-medium ${
                    habitType === ht
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted/30 text-muted-foreground hover:border-border/80 hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" style={{ color: habitType === ht ? m.color : undefined }} />
                  <span>{m.label.split(" ")[0]}</span>
                  {done && <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-0.5" />}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Target indicator */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg px-3 py-2">
              <Target className="h-3.5 w-3.5" />
              <span>Target: <span className="text-foreground font-medium">{meta.targetLabel}</span></span>
              {existing?.completed && (
                <span className="ml-auto flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Done today
                </span>
              )}
            </div>

            {/* Value input */}
            {meta.inputType === "slider" ? (
              <div className="space-y-3">
                <label className="text-sm font-medium">
                  Score: <span className="text-primary font-bold">{sliderVal}/10</span>
                </label>
                <Slider
                  min={meta.min ?? 1}
                  max={meta.max ?? 10}
                  step={meta.step ?? 1}
                  value={[sliderVal]}
                  onValueChange={([v]) => setSliderVal(v ?? 7)}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Poor</span><span>Excellent</span>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-sm font-medium">{meta.label} ({meta.unit})</label>
                <input
                  type="number"
                  min={meta.min}
                  max={meta.max}
                  step={meta.step}
                  value={value}
                  onChange={(e) => setValue(e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder={meta.placeholder}
                  className="w-full rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-muted-foreground">Notes (optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any notes…"
                className="w-full rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <Button type="submit" className="w-full" disabled={upsert.isPending}>
              {upsert.isPending ? "Saving…" : existing ? "Update Log" : "Log Habit"}
            </Button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function HabitsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeHabit, setActiveHabit] = useState("hydration");
  const qc = useQueryClient();
  const deleteHabit = useDeleteHabitLog();

  const { data: analytics, isLoading: analyticsLoading } = useGetHabitAnalytics({ days: 84 });
  const { data: achievements, isLoading: achievementsLoading } = useListHabitAchievements();
  const { data: todayLogs = [], isLoading: todayLoading } = useGetTodayHabits();

  // Build calendarMap per habit from calendarDays (for WeekMini)
  const perHabitCalendarMap = useMemo(() => {
    const map: Record<string, Record<string, boolean>> = {};
    if (!analytics) return map;
    for (const h of analytics.habits) {
      const hm: Record<string, boolean> = {};
      for (const day of analytics.calendarDays) {
        // We approximate: if completedCount >= habits.indexOf(h)+1 for that day
        // Instead use the weekly consistency from analytics, but for the mini we need a per-habit map.
        // We'll rebuild from the habit stats — the backend sends calendarDays with total counts, not per-habit.
        // We fallback to coloring by completedCount > 0 for the weekly mini.
        hm[day.date] = day.completedCount > 0;
      }
      map[h.habitType] = hm;
    }
    return map;
  }, [analytics]);

  function openModal(habitType: string) {
    setActiveHabit(habitType);
    setModalOpen(true);
  }

  const overallScore = analytics?.overallWeeklyConsistency ?? 0;
  const perfectDays  = analytics?.perfectDays ?? 0;
  const totalLogs    = analytics?.totalLogs ?? 0;
  const habitsMap    = useMemo(() => {
    const m: Record<string, { currentStreak: number; longestStreak: number; weeklyConsistency: number }> = {};
    for (const h of analytics?.habits ?? []) m[h.habitType] = h;
    return m;
  }, [analytics]);

  const todayComplete = todayLogs.filter((l) => l.completed).length;

  const loading = analyticsLoading || todayLoading;

  return (
    <motion.div
      className="max-w-5xl mx-auto px-4 py-6 space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* ── Header ── */}
      <motion.div variants={itemVariants} className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Flame className="h-6 w-6 text-orange-400" />
            <h1 className="text-2xl font-bold text-foreground">Habit Intelligence</h1>
          </div>
          <p className="text-muted-foreground text-sm">Track streaks, build consistency, earn achievements</p>
        </div>
        <Button onClick={() => openModal(activeHabit)} className="shrink-0 gap-2 shadow-[0_0_15px_rgba(16,185,129,0.25)]">
          <Plus className="h-4 w-4" /> Log Habit
        </Button>
      </motion.div>

      {/* ── Summary row ── */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Overall ring */}
        <div className="col-span-1 sm:col-span-1 bg-card border border-border rounded-2xl p-5 flex flex-col items-center justify-center gap-2">
          {loading ? (
            <Skeleton className="h-[130px] w-[130px] rounded-full" />
          ) : (
            <>
              <ScoreRing score={overallScore} />
              <p className="text-xs text-muted-foreground text-center">Overall weekly consistency</p>
            </>
          )}
        </div>

        {/* Stats */}
        <div className="col-span-1 sm:col-span-2 grid grid-cols-2 gap-3">
          {[
            { label: "Today's Progress", value: loading ? "—" : `${todayComplete}/6`, sub: "habits completed", icon: CheckCircle2, color: "#34d399" },
            { label: "Perfect Days", value: loading ? "—" : String(perfectDays), sub: "all 6 habits done", icon: Crown, color: "#fbbf24" },
            { label: "Total Logs", value: loading ? "—" : String(totalLogs), sub: "habit entries", icon: ClipboardCheck, color: "#818cf8" },
            { label: "Achievements", value: achievementsLoading ? "—" : String(achievements?.length ?? 0), sub: "badges earned", icon: Award, color: "#f97316" },
          ].map(({ label, value, sub, icon: Icon, color }) => (
            <div key={label} className="bg-card border border-border rounded-2xl p-4 flex items-start gap-3">
              <div className="p-2 rounded-xl" style={{ backgroundColor: `${color}18` }}>
                <Icon className="h-4 w-4" style={{ color }} />
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">{value}</div>
                <div className="text-xs text-muted-foreground leading-tight">{label}</div>
                <div className="text-[10px] text-muted-foreground/70">{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Habit cards grid ── */}
      <motion.div variants={itemVariants}>
        <h2 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" /> Today's Habits
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HABIT_TYPES.map((ht) => {
            const meta = HABIT_META[ht]!;
            const Icon = meta.icon;
            const stats = habitsMap[ht];
            const todayEntry = todayLogs.find((l) => l.habitType === ht);
            const done = todayEntry?.completed ?? false;
            return (
              <motion.div
                key={ht}
                variants={itemVariants}
                className={`bg-card border rounded-2xl p-5 transition-all cursor-pointer group hover:border-primary/40 ${
                  done ? "border-emerald-500/40 bg-emerald-500/5" : "border-border"
                }`}
                onClick={() => openModal(ht)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl" style={{ backgroundColor: `${meta.color}18` }}>
                      <Icon className="h-4 w-4" style={{ color: meta.color }} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground">{meta.label}</div>
                      <div className="text-[10px] text-muted-foreground">Target: {meta.targetLabel}</div>
                    </div>
                  </div>
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Plus className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  )}
                </div>

                {/* Today's value */}
                {todayEntry && (
                  <div className="mb-3 text-xs text-muted-foreground bg-muted/30 rounded-lg px-2.5 py-1.5">
                    Today: <span className="font-semibold text-foreground">
                      {ht === "sleep_consistency"
                        ? `${((todayEntry.value ?? 0) / 60).toFixed(1)}h`
                        : ht === "food_discipline"
                        ? `${todayEntry.value}/10`
                        : `${todayEntry.value} ${meta.unit}`}
                    </span>
                  </div>
                )}

                {/* Streak */}
                {loading ? (
                  <Skeleton className="h-4 w-20 mb-2" />
                ) : (
                  <div className="flex items-center justify-between mb-3">
                    <StreakFlame count={stats?.currentStreak ?? 0} color={meta.color} />
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <TrendingUp className="h-3 w-3" />
                      Best: {stats?.longestStreak ?? 0}
                    </div>
                  </div>
                )}

                {/* Mini week */}
                <WeekMini habitType={ht} calendarMap={perHabitCalendarMap[ht] ?? {}} />

                {/* Weekly consistency bar */}
                <div className="mt-2.5">
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                    <span>Weekly</span>
                    <span>{stats?.weeklyConsistency ?? 0}%</span>
                  </div>
                  <div className="h-1 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${stats?.weeklyConsistency ?? 0}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* ── Habit Calendar ── */}
      <motion.div variants={itemVariants} className="bg-card border border-border rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold text-foreground">12-Week Habit Calendar</h2>
          <span className="ml-auto text-xs text-muted-foreground">Combined habit completion per day</span>
        </div>
        {analyticsLoading ? (
          <div className="space-y-1.5">
            {Array.from({ length: 7 }, (_, i) => <Skeleton key={i} className="h-5 w-full" />)}
          </div>
        ) : (
          <HabitCalendar calendarDays={analytics?.calendarDays ?? []} />
        )}
      </motion.div>

      {/* ── Achievements ── */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-2 mb-4">
          <Award className="h-4 w-4 text-amber-400" />
          <h2 className="text-base font-semibold text-foreground">Achievement Badges</h2>
          <span className="ml-2 text-xs text-muted-foreground">
            {achievements?.length ?? 0} earned
          </span>
        </div>

        {achievementsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
          </div>
        ) : achievements && achievements.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {achievements.map((a) => {
              const Icon = ICON_MAP[a.iconName] ?? Star;
              const meta = a.habitType ? HABIT_META[a.habitType] : null;
              const color = meta?.color ?? "#fbbf24";
              return (
                <motion.div
                  key={a.id}
                  variants={itemVariants}
                  className="bg-card border border-amber-500/30 rounded-2xl p-4 flex flex-col items-center gap-2 text-center hover:border-amber-500/60 transition-colors"
                >
                  <div className="p-3 rounded-2xl" style={{ backgroundColor: `${color}20` }}>
                    <Icon className="h-6 w-6" style={{ color }} />
                  </div>
                  <div className="font-semibold text-sm text-foreground">{a.achievementName}</div>
                  <div className="text-[11px] text-muted-foreground leading-tight">{a.description}</div>
                  <div className="text-[10px] text-muted-foreground/70 mt-1">
                    {format(new Date(a.earnedAt), "MMM d, yyyy")}
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="bg-card border border-dashed border-border rounded-2xl p-8 flex flex-col items-center gap-3 text-center">
            <Award className="h-10 w-10 text-muted-foreground/40" />
            <div className="text-sm font-medium text-muted-foreground">No badges yet</div>
            <p className="text-xs text-muted-foreground/70 max-w-xs">
              Log your habits consistently to earn achievement badges. Start streaks to unlock milestones!
            </p>
            <Button variant="outline" size="sm" onClick={() => openModal("hydration")} className="mt-1 gap-2">
              <Plus className="h-3.5 w-3.5" /> Log first habit
            </Button>
          </div>
        )}

        {/* All possible achievements (locked) */}
        {(achievements?.length ?? 0) < 12 && (
          <div className="mt-4">
            <div className="flex items-center gap-2 mb-3">
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground font-medium">Locked badges</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                { key: "first_log", name: "First Step", desc: "Log your first habit", icon: "Star" },
                { key: "streak_3", name: "Trailblazer", desc: "3-day streak on any habit", icon: "Flame" },
                { key: "streak_7", name: "Weekly Warrior", desc: "7-day streak on any habit", icon: "Zap" },
                { key: "streak_21", name: "Habit Forger", desc: "21-day streak", icon: "Trophy" },
                { key: "streak_30", name: "Iron Will", desc: "30-day streak", icon: "Shield" },
                { key: "hydration_7", name: "Hydration Champion", desc: "7 consecutive hydration days", icon: "Droplets" },
                { key: "workout_7", name: "Fitness Fanatic", desc: "7 consecutive workouts", icon: "Dumbbell" },
                { key: "meditation_7", name: "Zen Master", desc: "7 meditation days", icon: "Brain" },
                { key: "steps_10k", name: "Step Legend", desc: "Log your steps", icon: "Footprints" },
                { key: "perfect_day", name: "Perfect Day", desc: "All 6 habits in one day", icon: "CheckCircle2" },
                { key: "perfect_week", name: "Flawless Week", desc: "All 6 habits, 7 days", icon: "Crown" },
                { key: "all_habits_logged", name: "Tracker Pro", desc: "Log all 6 habit types", icon: "ClipboardCheck" },
              ]
                .filter((a) => !achievements?.some((ea) => ea.achievementKey === a.key))
                .map((a) => {
                  const Icon = ICON_MAP[a.icon] ?? Star;
                  return (
                    <div
                      key={a.key}
                      className="bg-card border border-border/50 rounded-2xl p-4 flex flex-col items-center gap-2 text-center opacity-40 grayscale"
                    >
                      <div className="p-3 rounded-2xl bg-muted/40">
                        <Icon className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div className="font-medium text-sm text-muted-foreground">{a.name}</div>
                      <div className="text-[11px] text-muted-foreground/70 leading-tight">{a.desc}</div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </motion.div>

      {/* ── Log modal ── */}
      <LogHabitModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultHabit={activeHabit}
        todayLogs={todayLogs}
      />
    </motion.div>
  );
}
