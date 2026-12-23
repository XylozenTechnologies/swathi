import React, { useState, useMemo } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { format, subDays } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, ChevronDown, ChevronRight, Activity, Droplets, Brain, Heart, Sparkles, Plus } from "lucide-react";
import { 
  useListRecommendations, 
  useCompleteRecommendation, 
  getListRecommendationsQueryKey, 
  getGetDashboardSummaryQueryKey 
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";

const COLORS = {
  gut:     { main: "#78A083", bg: "#78A0831a", text: "#4a6853" },
  skin:    { main: "#E29578", bg: "#E295781a", text: "#9a563d" },
  habit:   { main: "#827397", bg: "#8273971a", text: "#4b415a" },
  fitness: { main: "#8CB9BD", bg: "#8CB9BD1a", text: "#517477" },
  general: { main: "#94A3B8", bg: "#94A3B81a", text: "#475569" },
};

const PRIORITIES = {
  high:   { bg: "bg-rose-100", text: "text-rose-600" },
  medium: { bg: "bg-amber-100", text: "text-amber-600" },
  low:    { bg: "bg-emerald-100", text: "text-emerald-600" },
};

const CATEGORIES = ["all", "gut", "skin", "habit", "fitness", "general"] as const;

function getCategoryIcon(cat: string) {
  switch (cat) {
    case "gut": return <Activity className="h-3.5 w-3.5" />;
    case "skin": return <Droplets className="h-3.5 w-3.5" />;
    case "habit": return <Brain className="h-3.5 w-3.5" />;
    case "fitness": return <Heart className="h-3.5 w-3.5" />;
    default: return <Sparkles className="h-3.5 w-3.5" />;
  }
}

const STAGGER_DELAY = 0.05;

const listVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: STAGGER_DELAY },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
};

export default function Recommendations() {
  const { data: recommendations, isLoading } = useListRecommendations();
  const completeRec = useCompleteRecommendation();
  const queryClient = useQueryClient();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [historyOpen, setHistoryOpen] = useState(false);

  const todayStr = format(new Date(), "yyyy-MM-dd");

  const { todayRecs, pastRecsByDate, completionStats } = useMemo(() => {
    if (!recommendations) return { todayRecs: [], pastRecsByDate: {}, completionStats: { done: 0, total: 0 } };

    const todayR: typeof recommendations = [];
    const pastR: Record<string, typeof recommendations> = {};
    let done = 0;
    let total = 0;

    // We only want the last 7 days of history, excluding today
    const sevenDaysAgo = format(subDays(new Date(), 7), "yyyy-MM-dd");

    recommendations.forEach((r) => {
      if (r.date === todayStr) {
        todayR.push(r);
        total++;
        if (r.completed) done++;
      } else if (r.date >= sevenDaysAgo && r.date < todayStr) {
        if (!pastR[r.date]) pastR[r.date] = [];
        pastR[r.date].push(r);
      }
    });

    // Sort today's recs: pending first, then completed. Then by priority.
    const priorityWeight: Record<string, number> = { high: 3, medium: 2, low: 1 };
    todayR.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
    });

    return { todayRecs: todayR, pastRecsByDate: pastR, completionStats: { done, total } };
  }, [recommendations, todayStr]);

  const handleComplete = (id: number) => {
    completeRec.mutate({ id }, {
      onSuccess: () => {
        toast.success("Great job!", {
          description: "Recommendation marked as complete.",
        });
        queryClient.invalidateQueries({ queryKey: getListRecommendationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      },
      onError: () => {
        toast.error("Error", {
          description: "Failed to update recommendation.",
        });
      }
    });
  };

  const filteredTodayRecs = useMemo(() => {
    if (activeCategory === "all") return todayRecs;
    return todayRecs.filter(r => r.category === activeCategory);
  }, [todayRecs, activeCategory]);

  const progressPercent = completionStats.total > 0 
    ? Math.round((completionStats.done / completionStats.total) * 100) 
    : 0;

  // --- Sub-components ---

  const RecommendationCard = ({ rec, isToday }: { rec: any, isToday: boolean }) => {
    const isCompleted = rec.completed;
    const catColor = COLORS[rec.category as keyof typeof COLORS] || COLORS.general;
    const prioColor = PRIORITIES[rec.priority as keyof typeof PRIORITIES] || PRIORITIES.low;
    const scoreImpacts = rec.scoreImpact ? rec.scoreImpact.split(',').map((s: string) => s.trim()) : [];

    return (
      <motion.div
        layout
        variants={cardVariants}
        initial="hidden"
        animate="show"
        exit="exit"
        whileHover={!isCompleted ? { scale: 1.01, y: -2, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05)" } : {}}
        className={`relative overflow-hidden bg-white/70 backdrop-blur-md rounded-2xl border border-white shadow-sm flex flex-col sm:flex-row transition-all duration-300 ${
          isCompleted ? "opacity-60" : ""
        }`}
      >
        {/* Category Accent Bar */}
        <div 
          className="absolute left-0 top-0 bottom-0 w-1.5" 
          style={{ backgroundColor: isCompleted ? "#cbd5e1" : catColor.main }} 
        />

        <div className="p-5 pl-6 flex-1 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span 
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase"
              style={{ backgroundColor: isCompleted ? "#f1f5f9" : catColor.bg, color: isCompleted ? "#64748b" : catColor.text }}
            >
              {getCategoryIcon(rec.category)}
              {rec.category}
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${isCompleted ? "bg-slate-100 text-slate-400" : prioColor.bg + " " + prioColor.text}`}>
              {rec.priority}
            </span>
            
            {scoreImpacts.map((impact: string, i: number) => {
              const impactColor = COLORS[impact as keyof typeof COLORS] || COLORS.general;
              return (
                <span 
                  key={i}
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wide border"
                  style={{ 
                    backgroundColor: "transparent",
                    borderColor: isCompleted ? "#e2e8f0" : impactColor.main, 
                    color: isCompleted ? "#94a3b8" : impactColor.text 
                  }}
                >
                  +{impact}
                </span>
              );
            })}
          </div>

          <h3 className={`text-lg font-semibold mb-1 ${isCompleted ? "text-slate-500 line-through decoration-slate-300 decoration-2" : "text-slate-800"}`}>
            {rec.title}
          </h3>
          <p className={`text-sm ${isCompleted ? "text-slate-400" : "text-slate-500"}`}>
            {rec.description}
          </p>
        </div>

        {isToday && (
          <div className="px-5 pb-5 sm:pb-0 sm:pr-6 sm:py-5 flex items-center justify-end sm:justify-center border-t sm:border-t-0 sm:border-l border-slate-100/50">
            {isCompleted ? (
              <div className="flex items-center gap-2 text-emerald-600 font-medium text-sm">
                <CheckCircle2 className="h-5 w-5" />
                Done
              </div>
            ) : (
              <Button 
                variant="outline" 
                className="rounded-full bg-white/50 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-colors shadow-sm"
                onClick={() => handleComplete(rec.id)}
                disabled={completeRec.isPending}
              >
                Done for today
              </Button>
            )}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div
      className="min-h-[100dvh] -m-4 sm:-m-6 lg:-m-8 p-4 sm:p-6 lg:p-8 font-sans text-slate-800 selection:bg-emerald-100"
      style={{
        background: "linear-gradient(140deg, #F8FAFC 0%, #F1F5F9 50%, #E2E8F0 100%)",
        color: "#1e293b",
      }}
    >
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="pt-4"
        >
          <h1 className="text-3xl md:text-4xl font-light tracking-tight text-slate-800 mb-1">
            Your Daily Plan
          </h1>
          <p className="text-slate-500 font-medium tracking-wide">
            {completionStats.total > 0 
              ? `${completionStats.total} recommendations for ${format(new Date(), "MMMM d")}`
              : `No recommendations for ${format(new Date(), "MMMM d")}`}
          </p>
        </motion.header>

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-12 bg-slate-200/50 rounded-xl animate-pulse"></div>
            <div className="h-32 bg-slate-200/50 rounded-2xl animate-pulse"></div>
            <div className="h-32 bg-slate-200/50 rounded-2xl animate-pulse"></div>
          </div>
        ) : (
          <>
            {/* Progress Banner */}
            {completionStats.total > 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 text-sm">Today's Progress</h3>
                    <p className="text-xs text-slate-500 font-medium">{completionStats.done} of {completionStats.total} done today</p>
                  </div>
                </div>
                
                <div className="w-full sm:w-1/2 flex items-center gap-3">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full bg-emerald-400 rounded-full"
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-600 w-8 text-right">{progressPercent}%</span>
                </div>
              </motion.div>
            )}

            {/* Main Content */}
            {todayRecs.length > 0 ? (
              <div className="space-y-6">
                
                {/* Category Filters */}
                <div className="flex overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 hide-scrollbar gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        activeCategory === cat 
                          ? "bg-slate-800 text-white shadow-md" 
                          : "bg-white/60 text-slate-600 hover:bg-white border border-transparent hover:border-slate-200"
                      }`}
                    >
                      {cat === "all" ? "All" : cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                  ))}
                </div>

                {/* Today's List */}
                <motion.div 
                  variants={listVariants}
                  initial="hidden"
                  animate="show"
                  className="space-y-4"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredTodayRecs.length > 0 ? (
                      filteredTodayRecs.map(rec => (
                        <RecommendationCard key={`today-${rec.id}`} rec={rec} isToday={true} />
                      ))
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-12 text-center text-slate-500"
                      >
                        No active recommendations for this category.
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            ) : (
              /* Empty State */
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/60 backdrop-blur-md rounded-3xl p-8 sm:p-12 text-center border border-white border-dashed shadow-sm flex flex-col items-center max-w-lg mx-auto mt-12"
              >
                <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                  <Sparkles className="h-8 w-8 text-slate-400" />
                </div>
                <h2 className="text-xl font-semibold text-slate-800 mb-2">No Plan Yet</h2>
                <p className="text-slate-500 mb-8 max-w-sm mx-auto">
                  Complete today's check-in to generate your personalized action plan based on your latest wellness data.
                </p>
                <Link href="/checkin">
                  <Button className="bg-slate-800 hover:bg-slate-700 text-white rounded-full px-6 py-5 shadow-md group">
                    <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform" />
                    Log Check-in
                  </Button>
                </Link>
              </motion.div>
            )}

            {/* History Section */}
            {Object.keys(pastRecsByDate).length > 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="pt-8 mt-12 border-t border-slate-200/50"
              >
                <button 
                  onClick={() => setHistoryOpen(!historyOpen)}
                  className="w-full flex items-center justify-between p-4 bg-white/40 hover:bg-white/60 backdrop-blur-sm rounded-xl border border-white/60 transition-colors"
                >
                  <div className="flex items-center gap-3 text-slate-700">
                    <div className="h-8 w-8 bg-slate-200/50 rounded-full flex items-center justify-center">
                      <Activity className="h-4 w-4 text-slate-500" />
                    </div>
                    <span className="font-semibold">Past Recommendations</span>
                  </div>
                  <div className="text-slate-400 flex items-center gap-2">
                    <span className="text-sm font-medium">Last 7 days</span>
                    {historyOpen ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                  </div>
                </button>

                <AnimatePresence>
                  {historyOpen && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-6 space-y-8 pb-4">
                        {Object.entries(pastRecsByDate).sort((a,b) => b[0].localeCompare(a[0])).map(([date, recs]) => {
                          const pDone = recs.filter(r => r.completed).length;
                          const pTotal = recs.length;
                          const pPending = pTotal - pDone;

                          return (
                            <div key={date} className="space-y-4">
                              <h4 className="text-sm font-bold tracking-widest text-slate-400 uppercase pl-2 flex items-center gap-3">
                                {format(new Date(date), "MMMM d")}
                                <span className="text-xs font-medium normal-case tracking-normal text-slate-400/80">
                                  — {pDone} completed, {pPending} pending
                                </span>
                              </h4>
                              <div className="space-y-3 opacity-80">
                                {recs.map(rec => (
                                  <RecommendationCard key={`past-${rec.id}`} rec={rec} isToday={false} />
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

          </>
        )}
      </div>
      
      {/* Utility class to hide scrollbar for tabs */}
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
