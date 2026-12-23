import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  useListCoachMessages,
  useSendCoachMessage,
  useClearCoachMessages,
  useListCoachGoals,
  useCreateCoachGoal,
  useUpdateCoachGoal,
  useDeleteCoachGoal,
  CoachMessage,
  CoachGoal,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Send, Trash2, Plus, CheckCircle2, Circle, Target,
  Brain, Sparkles, ChevronDown, ChevronUp, X, Zap,
  BedDouble, Droplets, Dumbbell, Utensils, Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// ── Quick prompt chips ────────────────────────────────────────────────────────

const QUICK_PROMPTS = [
  { label: "Why did my score drop?",          icon: "📉" },
  { label: "Why am I bloated?",               icon: "💢" },
  { label: "What should I eat today?",        icon: "🥗" },
  { label: "What habit should I improve?",    icon: "🎯" },
  { label: "How's my sleep?",                 icon: "😴" },
  { label: "Am I at risk of burnout?",        icon: "🔥" },
  { label: "Give me an energy boost plan",    icon: "⚡" },
  { label: "Why is my skin breaking out?",    icon: "🌿" },
];

const GOAL_TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  sleep:     { icon: BedDouble, color: "#6366f1", label: "Sleep"      },
  hydration: { icon: Droplets,  color: "#0ea5e9", label: "Hydration"  },
  habit:     { icon: Zap,       color: "#f59e0b", label: "Habit"      },
  nutrition: { icon: Utensils,  color: "#10b981", label: "Nutrition"  },
  stress:    { icon: Wind,      color: "#8b5cf6", label: "Stress"     },
  fitness:   { icon: Dumbbell,  color: "#ef4444", label: "Fitness"    },
  custom:    { icon: Target,    color: "#64748b", label: "Custom"     },
};

// ── Markdown-lite renderer ────────────────────────────────────────────────────

function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];

  lines.forEach((line, i) => {
    // Bold: **text**
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={j} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
      }
      return part;
    });

    if (line.startsWith("- ") || line.startsWith("• ")) {
      elements.push(
        <li key={i} className="flex items-start gap-2 text-sm leading-relaxed">
          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary/60 shrink-0" />
          <span>{parts}</span>
        </li>
      );
    } else if (line.trim() === "") {
      elements.push(<div key={i} className="h-2" />);
    } else {
      elements.push(
        <p key={i} className="text-sm leading-relaxed">{parts}</p>
      );
    }
  });

  return <div className="space-y-1">{elements}</div>;
}

// ── Message bubble ────────────────────────────────────────────────────────────

function MessageBubble({ msg }: { msg: CoachMessage }) {
  const isUser = msg.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="shrink-0 flex items-end">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md shadow-violet-500/20">
            <Brain className="h-4 w-4 text-white" />
          </div>
        </div>
      )}

      <div className={`flex flex-col gap-1 max-w-[82%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`px-4 py-3 rounded-2xl ${
            isUser
              ? "bg-primary text-primary-foreground rounded-br-sm"
              : "bg-card border border-border/60 text-foreground rounded-bl-sm"
          }`}
        >
          {isUser
            ? <p className="text-sm leading-relaxed">{msg.content}</p>
            : renderMarkdown(msg.content)
          }
        </div>
        <span className="text-[10px] text-muted-foreground px-1">
          {format(new Date(msg.createdAt), "h:mm a")}
        </span>
      </div>
    </motion.div>
  );
}

// ── Typing indicator ──────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      className="flex gap-3 items-end"
    >
      <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md shadow-violet-500/20 shrink-0">
        <Brain className="h-4 w-4 text-white" />
      </div>
      <div className="bg-card border border-border/60 rounded-2xl rounded-bl-sm px-4 py-3">
        <div className="flex items-center gap-1.5 h-5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="h-2 w-2 rounded-full bg-muted-foreground/60"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── Goal item ─────────────────────────────────────────────────────────────────

function GoalItem({ goal, onToggle, onDelete }: {
  goal: CoachGoal;
  onToggle: (id: number, completed: boolean) => void;
  onDelete: (id: number) => void;
}) {
  const cfg = GOAL_TYPE_CONFIG[goal.goalType] ?? GOAL_TYPE_CONFIG["custom"]!;
  const Icon = cfg.icon;
  const done = goal.completed === "true";

  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
      done ? "border-border/30 bg-card/30 opacity-60" : "border-border/60 bg-card/60"
    }`}>
      <button
        onClick={() => onToggle(goal.id, !done)}
        className="mt-0.5 shrink-0 transition-transform active:scale-90"
      >
        {done
          ? <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          : <Circle className="h-5 w-5 text-muted-foreground hover:text-primary" />
        }
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: cfg.color }} />
          <p className={`text-sm font-medium truncate ${done ? "line-through text-muted-foreground" : "text-foreground"}`}>
            {goal.title}
          </p>
        </div>
        {goal.targetValue && (
          <p className="text-xs text-muted-foreground">Target: {goal.targetValue}</p>
        )}
        {goal.currentProgress && (
          <p className="text-xs text-primary/80 mt-0.5">Progress: {goal.currentProgress}</p>
        )}
      </div>
      <button
        onClick={() => onDelete(goal.id)}
        className="shrink-0 p-1 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ── Add goal form ─────────────────────────────────────────────────────────────

function AddGoalForm({ onAdd }: { onAdd: (title: string, goalType: string, targetValue: string) => void }) {
  const [title, setTitle]         = useState("");
  const [goalType, setGoalType]   = useState("habit");
  const [target, setTarget]       = useState("");
  const [open, setOpen]           = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), goalType, target.trim());
    setTitle(""); setTarget(""); setOpen(false);
  }

  return (
    <div>
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-border/60 text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors text-sm"
        >
          <Plus className="h-4 w-4" />
          Add goal
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2 p-3 rounded-xl border border-primary/30 bg-primary/5">
          <input
            autoFocus
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Goal title…"
            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={goalType}
              onChange={e => setGoalType(e.target.value)}
              className="bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {Object.entries(GOAL_TYPE_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <input
              value={target}
              onChange={e => setTarget(e.target.value)}
              placeholder="Target (optional)"
              className="bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={!title.trim()} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground">
              Add goal
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

// ── Goals panel ───────────────────────────────────────────────────────────────

function GoalsPanel() {
  const queryClient = useQueryClient();
  const [collapsed, setCollapsed] = useState(false);
  const { data: goals = [], isLoading } = useListCoachGoals();
  const { mutateAsync: createGoal }  = useCreateCoachGoal();
  const { mutateAsync: updateGoal }  = useUpdateCoachGoal();
  const { mutateAsync: deleteGoal }  = useDeleteCoachGoal();

  const GOALS_KEY = ["/api/coach/goals"];

  async function handleAdd(title: string, goalType: string, targetValue: string) {
    try {
      await createGoal({ data: { title, goalType, targetValue: targetValue || undefined } });
      await queryClient.invalidateQueries({ queryKey: GOALS_KEY });
    } catch {
      toast.error("Failed to add goal");
    }
  }

  async function handleToggle(id: number, completed: boolean) {
    try {
      await updateGoal({ id, data: { completed: completed ? "true" : "false" } });
      await queryClient.invalidateQueries({ queryKey: GOALS_KEY });
    } catch {
      toast.error("Failed to update goal");
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteGoal({ id });
      await queryClient.invalidateQueries({ queryKey: GOALS_KEY });
    } catch {
      toast.error("Failed to delete goal");
    }
  }

  const active    = goals.filter(g => g.completed !== "true");
  const completed = goals.filter(g => g.completed === "true");

  return (
    <div className="border-t border-border/40 bg-background/50 backdrop-blur">
      <button
        onClick={() => setCollapsed(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <div className="flex items-center gap-2">
          <Target className="h-3.5 w-3.5 text-primary" />
          <span>GOALS {active.length > 0 && `(${active.length} active)`}</span>
        </div>
        {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2 max-h-64 overflow-y-auto">
              {isLoading
                ? <Skeleton className="h-10 w-full rounded-xl" />
                : (
                  <>
                    {active.map(g => (
                      <GoalItem key={g.id} goal={g} onToggle={handleToggle} onDelete={handleDelete} />
                    ))}
                    {completed.length > 0 && (
                      <details className="group">
                        <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground py-1 select-none">
                          {completed.length} completed
                        </summary>
                        <div className="space-y-2 mt-2">
                          {completed.map(g => (
                            <GoalItem key={g.id} goal={g} onToggle={handleToggle} onDelete={handleDelete} />
                          ))}
                        </div>
                      </details>
                    )}
                    <AddGoalForm onAdd={handleAdd} />
                  </>
                )
              }
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Empty / welcome state ─────────────────────────────────────────────────────

function WelcomeState({ onPrompt }: { onPrompt: (msg: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-8 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.4 }}
        className="h-16 w-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25 mb-5"
      >
        <Brain className="h-8 w-8 text-white" />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h2 className="text-lg font-bold text-foreground mb-2">VitalFlow AI Coach</h2>
        <p className="text-sm text-muted-foreground max-w-xs mb-6">
          Your personal health advisor with access to your real biometric data. Ask me anything about your wellness.
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 gap-2 w-full max-w-sm"
      >
        {QUICK_PROMPTS.slice(0, 4).map((p, i) => (
          <button
            key={i}
            onClick={() => onPrompt(p.label)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border/60 bg-card/60 hover:border-primary/40 hover:bg-primary/5 transition-all text-left group"
          >
            <span className="text-base">{p.icon}</span>
            <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors leading-tight">
              {p.label}
            </span>
          </button>
        ))}
      </motion.div>
    </div>
  );
}

// ── Main coach page ───────────────────────────────────────────────────────────

export default function Coach() {
  const queryClient = useQueryClient();
  const [input, setInput]         = useState("");
  const [isSending, setIsSending] = useState(false);
  const [optimisticMsgs, setOptimisticMsgs] = useState<CoachMessage[]>([]);
  const bottomRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLTextAreaElement>(null);

  const { data, isLoading } = useListCoachMessages({ limit: 60 });
  const { mutateAsync: sendMsg }  = useSendCoachMessage();
  const { mutateAsync: clearMsg } = useClearCoachMessages();

  const MSGS_KEY = ["/api/coach/messages"];

  const allMessages: CoachMessage[] = [
    ...(data?.messages ?? []),
    ...optimisticMsgs.filter(om => !(data?.messages ?? []).some(m => m.id === om.id)),
  ];

  // Auto-scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages.length, isSending]);

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px";
  };

  const handleSend = useCallback(async (content?: string) => {
    const msg = (content ?? input).trim();
    if (!msg || isSending) return;

    setInput("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    setIsSending(true);

    // Optimistic user message
    const tempId = Date.now();
    const tempMsg: CoachMessage = {
      id: tempId,
      userId: 0,
      role: "user",
      content: msg,
      createdAt: new Date().toISOString(),
    };
    setOptimisticMsgs(prev => [...prev, tempMsg]);

    try {
      const result = await sendMsg({ data: { content: msg } });
      setOptimisticMsgs(prev => prev.filter(m => m.id !== tempId));
      await queryClient.invalidateQueries({ queryKey: MSGS_KEY });
      // Scroll after AI response
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      void result;
    } catch {
      setOptimisticMsgs(prev => prev.filter(m => m.id !== tempId));
      toast.error("Failed to send message — please try again");
    } finally {
      setIsSending(false);
    }
  }, [input, isSending, sendMsg, queryClient]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  async function handleClear() {
    try {
      await clearMsg();
      setOptimisticMsgs([]);
      await queryClient.invalidateQueries({ queryKey: MSGS_KEY });
      toast.success("Conversation cleared");
    } catch {
      toast.error("Failed to clear conversation");
    }
  }

  const isEmpty = !isLoading && allMessages.length === 0;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-screen max-w-2xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 bg-background/80 backdrop-blur shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md shadow-violet-500/20">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-foreground">VitalFlow AI Coach</h1>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-muted-foreground">Online · Wellness-aware AI</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {allMessages.length > 0 && (
            <button
              onClick={handleClear}
              className="p-2 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors"
              title="Clear conversation"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className={`flex gap-3 ${i % 2 === 0 ? "" : "flex-row-reverse"}`}>
                <Skeleton className="h-8 w-8 rounded-xl shrink-0" />
                <Skeleton className={`h-16 rounded-2xl ${i % 2 === 0 ? "w-3/4" : "w-2/3"}`} />
              </div>
            ))}
          </div>
        ) : isEmpty ? (
          <WelcomeState onPrompt={msg => void handleSend(msg)} />
        ) : (
          <>
            <AnimatePresence mode="popLayout">
              {allMessages.map(msg => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
            </AnimatePresence>
            {isSending && <TypingIndicator />}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts (shown when chat has messages, scrollable) */}
      {!isEmpty && !isLoading && (
        <div className="px-4 pb-2 flex gap-2 overflow-x-auto scrollbar-hide shrink-0">
          {QUICK_PROMPTS.map((p, i) => (
            <button
              key={i}
              onClick={() => void handleSend(p.label)}
              disabled={isSending}
              className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/50 bg-card/60 hover:border-primary/40 hover:bg-primary/5 transition-all text-xs text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              <span>{p.icon}</span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Goals panel */}
      <GoalsPanel />

      {/* Input bar */}
      <div className="shrink-0 border-t border-border/40 bg-background/90 backdrop-blur px-4 py-3">
        <div className="flex items-end gap-3 bg-card border border-border/60 rounded-2xl px-4 py-2.5 focus-within:border-primary/50 transition-colors">
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask your coach anything…"
            rows={1}
            disabled={isSending}
            className="flex-1 resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none leading-relaxed max-h-[140px] min-h-[24px] disabled:opacity-50 py-0.5"
          />
          <button
            onClick={() => void handleSend()}
            disabled={!input.trim() || isSending}
            className="shrink-0 flex items-center justify-center h-8 w-8 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm shadow-primary/30 mb-0.5"
          >
            {isSending
              ? <Sparkles className="h-4 w-4 text-primary-foreground animate-spin" />
              : <Send className="h-4 w-4 text-primary-foreground" />
            }
          </button>
        </div>
        <p className="text-center text-[10px] text-muted-foreground/50 mt-2">
          Shift + Enter for newline · Enter to send
        </p>
      </div>
    </div>
  );
}
