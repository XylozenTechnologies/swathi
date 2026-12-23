import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, subDays, parseISO } from "date-fns";
import { toast } from "sonner";
import {
  useListSymptomLogs,
  useCreateSymptomLog,
  useUpdateSymptomLog,
  useGetTodaySymptomLog,
} from "@workspace/api-client-react";
import type { SymptomLog, CreateSymptomLogBody } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import {
  Save, History, BarChart2, Pencil, CheckCircle2,
} from "lucide-react";

// ── Constants ────────────────────────────────────────────────────────────────
const MOOD_EMOJIS = [
  { emoji: "😭", label: "Terrible",  min: 0,  max: 1  },
  { emoji: "😞", label: "Bad",       min: 2,  max: 3  },
  { emoji: "😐", label: "Neutral",   min: 4,  max: 6  },
  { emoji: "😊", label: "Good",      min: 7,  max: 8  },
  { emoji: "😄", label: "Amazing",   min: 9,  max: 10 },
];

function getMoodEmoji(val: number) {
  return MOOD_EMOJIS.find((m) => val >= m.min && val <= m.max) ?? MOOD_EMOJIS[2];
}

type SymptomKey =
  | "acneSeverity" | "bloating" | "fatigue" | "mood"
  | "stress" | "digestionQuality" | "brainFog" | "cravings";

const SYMPTOMS: {
  key: SymptomKey;
  label: string;
  desc: string;
  lowLabel: string;
  highLabel: string;
  color: string;
  trackColor: string;
  invertedGood?: boolean; // true = higher is better (mood, digestion)
}[] = [
  { key: "mood",             label: "Mood",              desc: "Overall emotional state",       lowLabel: "Terrible",   highLabel: "Amazing",   color: "#22c55e",  trackColor: "from-red-500 via-yellow-400 to-emerald-500", invertedGood: true  },
  { key: "digestionQuality", label: "Digestion",         desc: "How well digestion is working", lowLabel: "Terrible",   highLabel: "Excellent", color: "#10b981",  trackColor: "from-red-500 via-yellow-400 to-emerald-500", invertedGood: true  },
  { key: "acneSeverity",     label: "Acne",              desc: "Skin clarity and breakouts",    lowLabel: "Clear skin", highLabel: "Severe",    color: "#f43f5e",  trackColor: "from-emerald-500 via-yellow-400 to-red-500"                     },
  { key: "bloating",         label: "Bloating",          desc: "Abdominal discomfort level",    lowLabel: "None",       highLabel: "Severe",    color: "#f97316",  trackColor: "from-emerald-500 via-yellow-400 to-red-500"                     },
  { key: "fatigue",          label: "Fatigue",           desc: "Energy and tiredness level",    lowLabel: "Energized",  highLabel: "Exhausted", color: "#eab308",  trackColor: "from-emerald-500 via-yellow-400 to-red-500"                     },
  { key: "stress",           label: "Stress",            desc: "Mental and emotional pressure", lowLabel: "Calm",       highLabel: "Extreme",   color: "#ef4444",  trackColor: "from-emerald-500 via-yellow-400 to-red-500"                     },
  { key: "brainFog",         label: "Brain Fog",         desc: "Mental clarity and focus",      lowLabel: "Crystal clear", highLabel: "Foggy", color: "#a855f7",  trackColor: "from-emerald-500 via-yellow-400 to-red-500"                     },
  { key: "cravings",         label: "Cravings",          desc: "Food urges intensity",          lowLabel: "None",       highLabel: "Intense",   color: "#ec4899",  trackColor: "from-emerald-500 via-yellow-400 to-red-500"                     },
];

const tooltipStyle = {
  backgroundColor: "hsl(222 47% 12%)",
  border: "1px solid hsl(217.2 32.6% 20%)",
  borderRadius: "10px",
  color: "hsl(210 40% 98%)",
  fontSize: "12px",
};

type FormValues = Record<SymptomKey, number> & { notes: string };

function defaultForm(): FormValues {
  return {
    acneSeverity: 0, bloating: 0, fatigue: 3, mood: 7,
    stress: 3, digestionQuality: 7, brainFog: 2, cravings: 2,
    notes: "",
  };
}

function logToForm(log: SymptomLog): FormValues {
  return {
    acneSeverity:     log.acneSeverity    ?? 0,
    bloating:         log.bloating        ?? 0,
    fatigue:          log.fatigue         ?? 3,
    mood:             log.mood            ?? 7,
    stress:           log.stress          ?? 3,
    digestionQuality: log.digestionQuality?? 7,
    brainFog:         log.brainFog        ?? 2,
    cravings:         log.cravings        ?? 2,
    notes:            log.notes           ?? "",
  };
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function SymptomsPage() {
  const queryClient = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");

  const [view, setView] = useState<"log" | "history">("log");
  const [form, setForm] = useState<FormValues>(defaultForm());
  const [isEditing, setIsEditing] = useState(false);

  const { data: todayLog, isLoading: loadingToday } = useGetTodaySymptomLog({
    query: { queryKey: ["getTodaySymptomLog"], retry: false },
  });

  const safeToday = todayLog as SymptomLog | undefined;

  useEffect(() => {
    if (safeToday?.id && !isEditing) {
      setForm(logToForm(safeToday));
    }
  }, [safeToday?.id]);

  const { data: history = [] } = useListSymptomLogs({ limit: 14 });

  const { mutate: create, isPending: isCreating } = useCreateSymptomLog();
  const { mutate: update, isPending: isUpdating } = useUpdateSymptomLog();
  const isSaving = isCreating || isUpdating;

  function setField(key: SymptomKey, val: number) {
    setIsEditing(true);
    setForm((f) => ({ ...f, [key]: val }));
  }

  function handleSave() {
    const body: CreateSymptomLogBody = {
      date: today,
      acneSeverity:     form.acneSeverity,
      bloating:         form.bloating,
      fatigue:          form.fatigue,
      mood:             form.mood,
      moodEmoji:        getMoodEmoji(form.mood).emoji,
      stress:           form.stress,
      digestionQuality: form.digestionQuality,
      brainFog:         form.brainFog,
      cravings:         form.cravings,
      notes:            form.notes || undefined,
    };

    const invalidate = () => {
      queryClient.invalidateQueries({ queryKey: ["getTodaySymptomLog"] });
      queryClient.invalidateQueries({ queryKey: ["listSymptomLogs"] });
      setIsEditing(false);
    };

    if (safeToday?.id) {
      update(
        { id: safeToday.id, data: body },
        {
          onSuccess: () => { toast.success("Symptoms updated!"); invalidate(); },
          onError: () => toast.error("Failed to save. Please try again."),
        }
      );
    } else {
      create(
        { data: body },
        {
          onSuccess: () => { toast.success("Symptoms logged for today!"); invalidate(); },
          onError: () => toast.error("Failed to save. Please try again."),
        }
      );
    }
  }

  const moodEntry = getMoodEmoji(form.mood);

  // Radar data for today's snapshot
  const radarData = SYMPTOMS.map((s) => {
    const raw = form[s.key];
    // Normalize: for "good high" symptoms (mood, digestion) keep as-is; for "bad high" invert
    const normalized = s.invertedGood ? raw : 10 - raw;
    return { symptom: s.label, value: normalized, fullMark: 10 };
  });

  // History trend data (last 14 days)
  const trendData = useMemo(() => {
    const sorted = [...history].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    return sorted.map((log) => ({
      date: format(parseISO(log.date), "MMM d"),
      mood:      log.mood             ?? null,
      digestion: log.digestionQuality ?? null,
      stress:    log.stress           ?? null,
      fatigue:   log.fatigue          ?? null,
      acne:      log.acneSeverity     ?? null,
      brainFog:  log.brainFog         ?? null,
    }));
  }, [history]);

  const alreadyLogged = !!safeToday?.id && !isEditing;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Symptom Tracker</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {format(new Date(), "EEEE, MMMM d")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-card border border-border rounded-xl p-1">
            <button
              onClick={() => setView("log")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                view === "log" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              Log
            </button>
            <button
              onClick={() => setView("history")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                view === "history" ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <History className="h-3.5 w-3.5" />
              History
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === "log" ? (
          <motion.div
            key="log"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            {/* Already logged notice */}
            {alreadyLogged && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <p className="text-sm text-emerald-400 font-medium">Today's symptoms already logged.</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setIsEditing(true); if (safeToday) setForm(logToForm(safeToday)); }}
                  className="ml-auto h-7 text-xs rounded-lg text-emerald-400 hover:bg-emerald-500/10"
                >
                  Edit
                </Button>
              </div>
            )}

            {/* ── Mood Emoji Picker ─────────────────────────────────────── */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                How are you feeling today?
              </p>
              <div className="flex items-center justify-center gap-2 mb-4">
                {MOOD_EMOJIS.map((m) => {
                  const active = form.mood >= m.min && form.mood <= m.max;
                  return (
                    <motion.button
                      key={m.emoji}
                      type="button"
                      onClick={() => setField("mood", Math.round((m.min + m.max) / 2))}
                      whileTap={{ scale: 0.9 }}
                      className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all cursor-pointer ${
                        active ? "bg-primary/10 scale-110 ring-1 ring-primary/30" : "hover:bg-muted/50"
                      }`}
                    >
                      <span className="text-3xl leading-none">{m.emoji}</span>
                      <span className={`text-[10px] font-medium ${active ? "text-primary" : "text-muted-foreground"}`}>
                        {m.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
              {/* Fine-tune mood slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Terrible</span>
                  <span className="text-sm font-bold text-foreground">
                    {moodEntry.emoji} {moodEntry.label} ({form.mood}/10)
                  </span>
                  <span>Amazing</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={form.mood}
                  onChange={(e) => setField("mood", Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer bg-gradient-to-r from-red-500 via-yellow-400 to-emerald-500"
                />
              </div>
            </div>

            {/* ── Today's Radar Snapshot ───────────────────────────────── */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Today's Profile
              </p>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} margin={{ top: 4, right: 24, bottom: 4, left: 24 }}>
                    <PolarGrid stroke="hsl(217.2 32.6% 22%)" />
                    <PolarAngleAxis
                      dataKey="symptom"
                      tick={{ fill: "hsl(215 20.2% 55%)", fontSize: 10 }}
                    />
                    <Radar
                      name="Wellness"
                      dataKey="value"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.18}
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[10px] text-center text-muted-foreground mt-1">Higher = better wellness</p>
            </div>

            {/* ── Symptom Sliders ──────────────────────────────────────── */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-6">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Rate Each Symptom (0–10)
              </p>
              {SYMPTOMS.filter((s) => s.key !== "mood").map((symptom) => {
                const val = form[symptom.key];
                const pct = (val / 10) * 100;
                return (
                  <div key={symptom.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-semibold text-foreground">{symptom.label}</span>
                        <span className="text-xs text-muted-foreground ml-2">{symptom.desc}</span>
                      </div>
                      <span
                        className="text-sm font-bold tabular-nums"
                        style={{ color: symptom.color }}
                      >
                        {val}/10
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={val}
                        onChange={(e) => setField(symptom.key, Number(e.target.value))}
                        className={`w-full h-2 rounded-full appearance-none cursor-pointer bg-gradient-to-r ${symptom.trackColor}`}
                        style={{ accentColor: symptom.color }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>{symptom.lowLabel}</span>
                      <div className="flex gap-1">
                        {Array.from({ length: 11 }, (_, i) => (
                          <div
                            key={i}
                            className="w-1 h-1 rounded-full transition-all"
                            style={{
                              background: i <= val ? symptom.color : "hsl(217.2 32.6% 25%)",
                              opacity: i <= val ? 1 : 0.4,
                            }}
                          />
                        ))}
                      </div>
                      <span>{symptom.highLabel}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Notes ───────────────────────────────────────────────── */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Notes</p>
              <Textarea
                placeholder="Any observations, triggers, or patterns you noticed today..."
                value={form.notes}
                onChange={(e) => { setIsEditing(true); setForm((f) => ({ ...f, notes: e.target.value })); }}
                className="bg-background border-border rounded-xl text-foreground placeholder:text-muted-foreground resize-none"
                rows={3}
              />
            </div>

            {/* ── Save Button ──────────────────────────────────────────── */}
            <Button
              onClick={handleSave}
              disabled={isSaving || loadingToday}
              className="w-full h-11 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold text-sm shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all gap-2"
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-emerald-800/40 border-t-emerald-900 animate-spin" />
                  Saving...
                </span>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {safeToday?.id ? "Update Today's Log" : "Save Today's Symptoms"}
                </>
              )}
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            <HistoryView history={history} trendData={trendData} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── History View ─────────────────────────────────────────────────────────────
function HistoryView({
  history,
  trendData,
}: {
  history: SymptomLog[];
  trendData: { date: string; mood: number | null; digestion: number | null; stress: number | null; fatigue: number | null; acne: number | null; brainFog: number | null }[];
}) {
  const [activeLines, setActiveLines] = useState({
    mood: true, digestion: true, stress: false, fatigue: false, acne: false, brainFog: false,
  });

  type LineKey = keyof typeof activeLines;

  const LINE_CONFIG: { key: LineKey; label: string; color: string }[] = [
    { key: "mood",      label: "Mood",      color: "#22c55e" },
    { key: "digestion", label: "Digestion", color: "#10b981" },
    { key: "stress",    label: "Stress",    color: "#ef4444" },
    { key: "fatigue",   label: "Fatigue",   color: "#eab308" },
    { key: "acne",      label: "Acne",      color: "#f43f5e" },
    { key: "brainFog",  label: "Brain Fog", color: "#a855f7" },
  ];

  return (
    <div className="space-y-5">
      {/* Trend chart */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-foreground">14-Day Trends</p>
            <p className="text-xs text-muted-foreground">Toggle lines to compare symptoms</p>
          </div>
          <BarChart2 className="h-4 w-4 text-muted-foreground" />
        </div>

        {/* Line toggles */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {LINE_CONFIG.map((l) => (
            <button
              key={l.key}
              onClick={() => setActiveLines((prev) => ({ ...prev, [l.key]: !prev[l.key] }))}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                activeLines[l.key]
                  ? "border-transparent text-white"
                  : "border-border text-muted-foreground bg-transparent"
              }`}
              style={activeLines[l.key] ? { background: l.color + "33", borderColor: l.color + "66", color: l.color } : {}}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: activeLines[l.key] ? l.color : "hsl(217.2 32.6% 30%)" }}
              />
              {l.label}
            </button>
          ))}
        </div>

        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(217.2 32.6% 20%)" />
              <XAxis
                dataKey="date"
                tick={{ fill: "hsl(215 20.2% 55%)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis domain={[0, 10]} tick={{ fill: "hsl(215 20.2% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              {LINE_CONFIG.map((l) =>
                activeLines[l.key] ? (
                  <Line
                    key={l.key}
                    type="monotone"
                    dataKey={l.key}
                    stroke={l.color}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                    name={l.label}
                    isAnimationActive={false}
                  />
                ) : null
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* History cards */}
      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
          <p className="text-3xl mb-3">📊</p>
          <p className="text-sm font-medium text-foreground mb-1">No symptom history yet</p>
          <p className="text-xs text-muted-foreground">Log today's symptoms to start tracking trends</p>
        </div>
      ) : (
        <div className="space-y-3">
          {[...history]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map((log) => (
              <HistoryCard key={log.id} log={log} />
            ))}
        </div>
      )}
    </div>
  );
}

// ── History Card ─────────────────────────────────────────────────────────────
function HistoryCard({ log }: { log: SymptomLog }) {
  const [expanded, setExpanded] = useState(false);
  const today = format(new Date(), "yyyy-MM-dd");
  const isToday = log.date === today;
  const moodEntry = log.mood != null ? getMoodEmoji(log.mood) : null;

  const displayedSymptoms = SYMPTOMS.filter((s) => s.key !== "mood").slice(0, expanded ? undefined : 4);

  return (
    <motion.div
      layout
      className="rounded-2xl border border-border bg-card overflow-hidden"
    >
      <div
        className="flex items-center gap-3 p-4 cursor-pointer"
        onClick={() => setExpanded((e) => !e)}
      >
        {/* Emoji + date */}
        <div className="shrink-0 text-2xl leading-none">{moodEntry?.emoji ?? "😐"}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-foreground">
              {format(parseISO(log.date), "EEEE, MMM d")}
            </p>
            {isToday && (
              <Badge className="text-[10px] h-4 px-1.5 bg-primary/15 text-primary border-0">Today</Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Mood: {moodEntry?.label ?? "–"}
            {log.digestionQuality != null && ` · Digestion: ${log.digestionQuality}/10`}
            {log.stress != null && ` · Stress: ${log.stress}/10`}
          </p>
        </div>
        <button className="text-muted-foreground shrink-0">
          <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </motion.div>
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-0 space-y-2 border-t border-border/50">
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 pt-3">
                {SYMPTOMS.filter((s) => s.key !== "mood").map((s) => {
                  const val = log[s.key as keyof SymptomLog] as number | null;
                  if (val == null) return null;
                  const pct = (val / 10) * 100;
                  return (
                    <div key={s.key}>
                      <div className="flex justify-between mb-0.5">
                        <span className="text-[11px] text-muted-foreground">{s.label}</span>
                        <span className="text-[11px] font-semibold" style={{ color: s.color }}>{val}/10</span>
                      </div>
                      <div className="h-1 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, background: s.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              {log.notes && (
                <p className="text-xs text-muted-foreground italic pt-1 border-t border-border/50">
                  "{log.notes}"
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
