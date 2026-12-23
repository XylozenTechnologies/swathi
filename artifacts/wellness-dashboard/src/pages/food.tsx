import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, subDays } from "date-fns";
import { toast } from "sonner";
import {
  useListFoodLogs,
  useCreateFoodLog,
  useDeleteFoodLog,
  useSearchFoods,
  getSearchFoodsQueryKey,
} from "@workspace/api-client-react";
import type {
  FoodLog,
  FoodSearchResult,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus, Trash2, Search, Utensils, ChevronLeft, ChevronRight,
  Flame, Milk, Wheat, Zap, Clock, Camera, X, Check,
  Coffee, Sun, Sunset, Cookie, FileText,
} from "lucide-react";

type MealType = "breakfast" | "lunch" | "dinner" | "snacks";

const MEAL_CONFIG: Record<MealType, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  breakfast: { label: "Breakfast",  icon: Coffee,  color: "text-amber-400",  bg: "bg-amber-400/10" },
  lunch:     { label: "Lunch",      icon: Sun,     color: "text-emerald-400", bg: "bg-emerald-400/10" },
  dinner:    { label: "Dinner",     icon: Sunset,  color: "text-violet-400",  bg: "bg-violet-400/10" },
  snacks:    { label: "Snacks",     icon: Cookie,  color: "text-rose-400",    bg: "bg-rose-400/10" },
};

const FOOD_CATEGORIES = [
  "Protein", "Grains", "Fruit", "Vegetable", "Dairy", "Dairy Alternative",
  "Nuts & Seeds", "Snack", "Fast Food", "Beverage", "Salad", "Soup", "Meal", "Breakfast", "Other",
];

const processedScoreLabel = (score: number | null | undefined) => {
  if (score == null) return null;
  if (score <= 2) return { label: "Whole Food",      color: "text-emerald-400" };
  if (score <= 4) return { label: "Minimally Proc.", color: "text-green-400" };
  if (score <= 6) return { label: "Processed",       color: "text-yellow-400" };
  if (score <= 8) return { label: "Highly Proc.",    color: "text-orange-400" };
  return                 { label: "Ultra Proc.",     color: "text-red-400" };
};

function getMealQueryKey(date: string) {
  return ["listFoodLogs", { date }];
}

export default function FoodPage() {
  const queryClient = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const [selectedDate, setSelectedDate] = useState(today);
  const [activeMeal, setActiveMeal] = useState<MealType>("breakfast");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addMealType, setAddMealType] = useState<MealType>("breakfast");

  const { data: logs = [], isLoading } = useListFoodLogs({ date: selectedDate });

  const grouped = (["breakfast", "lunch", "dinner", "snacks"] as MealType[]).reduce(
    (acc, meal) => {
      acc[meal] = logs.filter((l) => l.mealType === meal);
      return acc;
    },
    {} as Record<MealType, FoodLog[]>
  );

  const totalCalories = logs.reduce((sum, l) => sum + (l.calories ?? 0), 0);
  const totalSugar = logs.reduce((sum, l) => sum + (l.sugarEstimate ?? 0), 0);
  const hasDairyCount = logs.filter((l) => l.hasDairy).length;
  const hasGlutenCount = logs.filter((l) => l.hasGluten).length;
  const avgProcessed = logs.length
    ? Math.round(logs.reduce((sum, l) => sum + (l.processedScore ?? 0), 0) / logs.length)
    : null;

  function goDate(dir: -1 | 1) {
    const base = new Date(selectedDate + "T12:00:00");
    setSelectedDate(format(dir === -1 ? subDays(base, 1) : new Date(base.getTime() + 86400000), "yyyy-MM-dd"));
  }

  function openAddFor(meal: MealType) {
    setAddMealType(meal);
    setIsAddOpen(true);
  }

  const dateLabel = selectedDate === today
    ? "Today"
    : selectedDate === format(subDays(new Date(), 1), "yyyy-MM-dd")
      ? "Yesterday"
      : format(new Date(selectedDate + "T12:00:00"), "MMMM d, yyyy");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Food Log</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Track your meals and nutrition</p>
        </div>
        <Button
          onClick={() => openAddFor(activeMeal)}
          className="h-9 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold shadow-md shadow-emerald-500/20 gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Add Meal
        </Button>
      </div>

      {/* Date Navigator */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => goDate(-1)}
          className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="flex-1 text-center">
          <span className="text-sm font-semibold text-foreground">{dateLabel}</span>
          <span className="text-xs text-muted-foreground ml-2">
            {selectedDate !== today && format(new Date(selectedDate + "T12:00:00"), "yyyy-MM-dd")}
          </span>
        </div>
        <button
          onClick={() => goDate(1)}
          disabled={selectedDate >= today}
          className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        {selectedDate !== today && (
          <button
            onClick={() => setSelectedDate(today)}
            className="text-xs text-primary hover:text-primary/80 font-medium transition-colors px-2 py-1 rounded-lg hover:bg-primary/10"
          >
            Today
          </button>
        )}
      </div>

      {/* Daily Summary */}
      {logs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-card p-4"
        >
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Daily Summary</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <SummaryTile icon={Flame} label="Calories" value={`${totalCalories} kcal`} color="text-orange-400" />
            <SummaryTile icon={Zap} label="Sugar" value={`${totalSugar.toFixed(1)}g`} color="text-yellow-400" />
            <SummaryTile icon={Milk} label="Dairy items" value={String(hasDairyCount)} color="text-blue-400" />
            <SummaryTile icon={Wheat} label="Gluten items" value={String(hasGlutenCount)} color="text-amber-400" />
          </div>
          {avgProcessed != null && (
            <div className="mt-3 pt-3 border-t border-border/50">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">Avg. Processing Level</span>
                <span className={`text-xs font-semibold ${processedScoreLabel(avgProcessed)?.color}`}>
                  {processedScoreLabel(avgProcessed)?.label}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(avgProcessed / 10) * 100}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" as const }}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-yellow-500 to-red-500"
                />
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Meal Tabs */}
      <Tabs value={activeMeal} onValueChange={(v) => setActiveMeal(v as MealType)}>
        <TabsList className="grid grid-cols-4 h-auto p-1 bg-card border border-border rounded-2xl gap-1">
          {(["breakfast", "lunch", "dinner", "snacks"] as MealType[]).map((meal) => {
            const cfg = MEAL_CONFIG[meal];
            const count = grouped[meal].length;
            return (
              <TabsTrigger
                key={meal}
                value={meal}
                className="flex flex-col items-center gap-0.5 py-2 rounded-xl data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none text-muted-foreground transition-all"
              >
                <cfg.icon className="h-4 w-4" />
                <span className="text-[10px] font-medium hidden sm:block">{cfg.label}</span>
                {count > 0 && (
                  <span className="text-[9px] font-bold bg-primary/20 text-primary rounded-full px-1.5">
                    {count}
                  </span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {/* Meal Section */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeMeal}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="space-y-3"
        >
          {/* Meal header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {(() => {
                const cfg = MEAL_CONFIG[activeMeal];
                return (
                  <div className={`p-1.5 rounded-lg ${cfg.bg}`}>
                    <cfg.icon className={`h-4 w-4 ${cfg.color}`} />
                  </div>
                );
              })()}
              <div>
                <h2 className="text-sm font-semibold text-foreground">{MEAL_CONFIG[activeMeal].label}</h2>
                {grouped[activeMeal].length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {grouped[activeMeal].reduce((s, l) => s + (l.calories ?? 0), 0)} kcal
                  </p>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openAddFor(activeMeal)}
              className="h-8 rounded-xl text-primary hover:bg-primary/10 gap-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Add food
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 rounded-2xl bg-card border border-border animate-pulse" />
              ))}
            </div>
          ) : grouped[activeMeal].length === 0 ? (
            <EmptyMeal meal={activeMeal} onAdd={() => openAddFor(activeMeal)} />
          ) : (
            <div className="space-y-2">
              {grouped[activeMeal].map((entry) => (
                <FoodCard
                  key={entry.id}
                  entry={entry}
                  onDelete={() => {
                    queryClient.invalidateQueries({ queryKey: ["listFoodLogs"] });
                  }}
                />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Add Food Dialog */}
      <AddFoodDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        initialMeal={addMealType}
        selectedDate={selectedDate}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["listFoodLogs"] });
          setIsAddOpen(false);
        }}
      />
    </div>
  );
}

// ── Summary Tile ─────────────────────────────────────────────────────────────
function SummaryTile({
  icon: Icon, label, value, color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="p-2 rounded-xl bg-muted/50">
        <Icon className={`h-4 w-4 ${color}`} />
      </div>
      <div>
        <p className="text-xs text-muted-foreground leading-none mb-0.5">{label}</p>
        <p className="text-sm font-bold text-foreground">{value}</p>
      </div>
    </div>
  );
}

// ── Empty Meal State ─────────────────────────────────────────────────────────
function EmptyMeal({ meal, onAdd }: { meal: MealType; onAdd: () => void }) {
  const cfg = MEAL_CONFIG[meal];
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
      <div className={`inline-flex items-center justify-center p-3 rounded-2xl ${cfg.bg} mb-3`}>
        <cfg.icon className={`h-6 w-6 ${cfg.color}`} />
      </div>
      <p className="text-sm font-medium text-foreground mb-1">No {cfg.label.toLowerCase()} logged</p>
      <p className="text-xs text-muted-foreground mb-4">Track what you eat to monitor your nutrition</p>
      <Button
        variant="outline"
        size="sm"
        onClick={onAdd}
        className="h-8 rounded-xl border-border text-sm gap-1.5"
      >
        <Plus className="h-3.5 w-3.5" />
        Log {cfg.label.toLowerCase()}
      </Button>
    </div>
  );
}

// ── Food Card ────────────────────────────────────────────────────────────────
function FoodCard({
  entry,
  onDelete,
}: {
  entry: FoodLog;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const { mutate: deleteLog, isPending } = useDeleteFoodLog();

  function handleDelete() {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
      return;
    }
    deleteLog({ id: entry.id }, {
      onSuccess: () => {
        toast.success(`${entry.foodName} removed`);
        onDelete();
      },
      onError: () => toast.error("Failed to delete entry"),
    });
  }

  const ps = processedScoreLabel(entry.processedScore);
  const timeStr = format(new Date(entry.loggedAt), "h:mm a");

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-2xl border border-border bg-card overflow-hidden"
    >
      <div className="flex gap-3 p-4">
        {/* Image or placeholder */}
        {entry.imageUrl ? (
          <img
            src={entry.imageUrl}
            alt={entry.foodName}
            className="h-16 w-16 rounded-xl object-cover shrink-0 border border-border"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
          />
        ) : (
          <div className="h-14 w-14 rounded-xl bg-muted/50 border border-border flex items-center justify-center shrink-0">
            <Utensils className="h-5 w-5 text-muted-foreground" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{entry.foodName}</p>
              {entry.category && (
                <p className="text-xs text-muted-foreground">{entry.category}</p>
              )}
            </div>
            <button
              onClick={handleDelete}
              disabled={isPending}
              className={`shrink-0 p-1.5 rounded-lg transition-all ${
                confirming
                  ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                  : "text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              }`}
            >
              {confirming ? <Check className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* Nutrition row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
            {entry.calories != null && (
              <span className="flex items-center gap-1 text-xs text-foreground font-medium">
                <Flame className="h-3 w-3 text-orange-400" />
                {entry.calories} kcal
              </span>
            )}
            {entry.sugarEstimate != null && (
              <span className="text-xs text-muted-foreground">{entry.sugarEstimate}g sugar</span>
            )}
            {entry.hasDairy && (
              <Badge variant="outline" className="text-[10px] h-4 px-1.5 border-blue-500/30 text-blue-400 bg-blue-400/10">
                <Milk className="h-2.5 w-2.5 mr-0.5" /> Dairy
              </Badge>
            )}
            {entry.hasGluten && (
              <Badge variant="outline" className="text-[10px] h-4 px-1.5 border-amber-500/30 text-amber-400 bg-amber-400/10">
                <Wheat className="h-2.5 w-2.5 mr-0.5" /> Gluten
              </Badge>
            )}
            {ps && (
              <span className={`text-[10px] font-medium ${ps.color}`}>{ps.label}</span>
            )}
          </div>

          {/* Notes & time */}
          <div className="flex items-center gap-2 mt-1.5">
            <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
              <Clock className="h-2.5 w-2.5" />
              {timeStr}
            </span>
            {entry.notes && (
              <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground truncate max-w-[180px]">
                <FileText className="h-2.5 w-2.5 shrink-0" />
                {entry.notes}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── Add Food Dialog ──────────────────────────────────────────────────────────
function AddFoodDialog({
  open,
  onOpenChange,
  initialMeal,
  selectedDate,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initialMeal: MealType;
  selectedDate: string;
  onSuccess: () => void;
}) {
  const [mealType, setMealType] = useState<MealType>(initialMeal);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Form state
  const [foodName, setFoodName] = useState("");
  const [category, setCategory] = useState("");
  const [calories, setCalories] = useState("");
  const [sugar, setSugar] = useState("");
  const [hasDairy, setHasDairy] = useState(false);
  const [hasGluten, setHasGluten] = useState(false);
  const [processedScore, setProcessedScore] = useState("3");
  const [notes, setNotes] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [logTime, setLogTime] = useState(format(new Date(), "HH:mm"));

  useEffect(() => { setMealType(initialMeal); }, [initialMeal]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const { data: searchResults = [] } = useSearchFoods(
    { q: debouncedSearch },
    { query: { enabled: debouncedSearch.length > 1, queryKey: getSearchFoodsQueryKey({ q: debouncedSearch }) } }
  );

  const { mutate: createLog, isPending } = useCreateFoodLog();

  function fillFromResult(result: FoodSearchResult) {
    setFoodName(result.name);
    setCategory(result.category);
    setCalories(String(result.calories));
    setSugar(String(result.sugarEstimate));
    setHasDairy(result.hasDairy);
    setHasGluten(result.hasGluten);
    setProcessedScore(String(result.processedScore));
    setSearchQuery(result.name);
    setShowDropdown(false);
  }

  function reset() {
    setSearchQuery("");
    setDebouncedSearch("");
    setFoodName("");
    setCategory("");
    setCalories("");
    setSugar("");
    setHasDairy(false);
    setHasGluten(false);
    setProcessedScore("3");
    setNotes("");
    setImageUrl("");
    setLogTime(format(new Date(), "HH:mm"));
    setShowDropdown(false);
  }

  function handleClose() {
    reset();
    onOpenChange(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!foodName.trim()) {
      toast.error("Please enter a food name");
      return;
    }

    const [h, m] = logTime.split(":").map(Number);
    const loggedAt = new Date(selectedDate + "T12:00:00");
    loggedAt.setHours(h ?? 0, m ?? 0, 0, 0);

    createLog(
      {
        data: {
          foodName: foodName.trim(),
          category: category || undefined,
          mealType,
          calories: calories ? parseInt(calories) : undefined,
          sugarEstimate: sugar ? parseFloat(sugar) : undefined,
          hasDairy,
          hasGluten,
          processedScore: parseInt(processedScore),
          notes: notes.trim() || undefined,
          imageUrl: imageUrl.trim() || undefined,
          loggedAt: loggedAt.toISOString(),
        },
      },
      {
        onSuccess: () => {
          toast.success(`${foodName} logged to ${MEAL_CONFIG[mealType].label}!`);
          reset();
          onSuccess();
        },
        onError: () => toast.error("Failed to log food. Please try again."),
      }
    );
  }

  const ps = processedScoreLabel(parseInt(processedScore));

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto bg-card border-border rounded-2xl p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <DialogTitle className="text-foreground flex items-center gap-2">
            <Utensils className="h-5 w-5 text-primary" />
            Log a Meal
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-5">
          {/* Meal type selector */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Meal Type</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {(["breakfast", "lunch", "dinner", "snacks"] as MealType[]).map((meal) => {
                const cfg = MEAL_CONFIG[meal];
                const active = mealType === meal;
                return (
                  <button
                    key={meal}
                    type="button"
                    onClick={() => setMealType(meal)}
                    className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                      active
                        ? `${cfg.bg} ${cfg.color} border-current/20`
                        : "border-border text-muted-foreground hover:bg-muted/50"
                    }`}
                  >
                    <cfg.icon className="h-4 w-4" />
                    <span className="text-[10px]">{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Food search */}
          <div className="space-y-2 relative" ref={searchRef}>
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Search Foods
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search or type a food name..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setFoodName(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                className="pl-9 bg-background border-border rounded-xl text-foreground placeholder:text-muted-foreground"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(""); setFoodName(""); setShowDropdown(false); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Dropdown results */}
            <AnimatePresence>
              {showDropdown && searchResults.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute left-0 right-0 top-full mt-1 z-50 rounded-xl border border-border bg-card shadow-xl overflow-hidden"
                >
                  {searchResults.slice(0, 8).map((result) => (
                    <button
                      key={result.name}
                      type="button"
                      onClick={() => fillFromResult(result)}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-muted/50 transition-colors border-b border-border/50 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">{result.name}</p>
                        <p className="text-[10px] text-muted-foreground">{result.category}</p>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <p className="text-xs font-semibold text-foreground">{result.calories} kcal</p>
                        <div className="flex items-center gap-1 justify-end">
                          {result.hasDairy && <Milk className="h-2.5 w-2.5 text-blue-400" />}
                          {result.hasGluten && <Wheat className="h-2.5 w-2.5 text-amber-400" />}
                        </div>
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Category
            </Label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="">Select category...</option>
              {FOOD_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Calories & Sugar */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="calories" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Calories (kcal)
              </Label>
              <Input
                id="calories"
                type="number"
                min="0"
                placeholder="e.g. 350"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="bg-background border-border rounded-xl text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sugar" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Sugar (g)
              </Label>
              <Input
                id="sugar"
                type="number"
                min="0"
                step="0.1"
                placeholder="e.g. 12"
                value={sugar}
                onChange={(e) => setSugar(e.target.value)}
                className="bg-background border-border rounded-xl text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Dairy & Gluten toggles */}
          <div className="space-y-3">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Indicators</Label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <Switch checked={hasDairy} onCheckedChange={setHasDairy} />
                <span className="flex items-center gap-1.5 text-sm text-foreground">
                  <Milk className="h-3.5 w-3.5 text-blue-400" />
                  Contains dairy
                </span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <Switch checked={hasGluten} onCheckedChange={setHasGluten} />
                <span className="flex items-center gap-1.5 text-sm text-foreground">
                  <Wheat className="h-3.5 w-3.5 text-amber-400" />
                  Contains gluten
                </span>
              </label>
            </div>
          </div>

          {/* Processed Score */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Processing Level
              </Label>
              {ps && (
                <span className={`text-xs font-semibold ${ps.color}`}>{ps.label} ({processedScore}/10)</span>
              )}
            </div>
            <input
              type="range"
              min="0"
              max="10"
              value={processedScore}
              onChange={(e) => setProcessedScore(e.target.value)}
              className="w-full h-2 rounded-full appearance-none bg-gradient-to-r from-emerald-500 via-yellow-400 to-red-500 cursor-pointer accent-primary"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>Whole food</span>
              <span>Ultra-processed</span>
            </div>
          </div>

          {/* Time */}
          <div className="space-y-2">
            <Label htmlFor="logTime" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Time Eaten
            </Label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="logTime"
                type="time"
                value={logTime}
                onChange={(e) => setLogTime(e.target.value)}
                className="pl-9 bg-background border-border rounded-xl text-foreground"
              />
            </div>
          </div>

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="imageUrl" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Food Photo (URL)
            </Label>
            <div className="relative">
              <Camera className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="imageUrl"
                type="url"
                placeholder="https://..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="pl-9 bg-background border-border rounded-xl text-foreground placeholder:text-muted-foreground"
              />
            </div>
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Preview"
                className="h-24 w-full object-cover rounded-xl border border-border"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
              />
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Notes
            </Label>
            <Textarea
              id="notes"
              placeholder="How did it taste? Any reactions?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-background border-border rounded-xl text-foreground placeholder:text-muted-foreground resize-none"
              rows={2}
            />
          </div>

          {/* Submit */}
          <div className="flex gap-2 pt-1 pb-2">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="flex-1 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || !foodName.trim()}
              className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold shadow-md shadow-emerald-500/20 disabled:opacity-50"
            >
              {isPending ? "Saving..." : "Log Food"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
