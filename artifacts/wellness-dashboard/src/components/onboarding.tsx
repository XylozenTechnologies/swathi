import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useUpdateMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Activity, Brain, Droplets, Zap, ChevronRight,
  Target, BarChart3, Sparkles, CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const GOALS = [
  { value: "longevity",    label: "Longevity",    icon: Sparkles,  desc: "Anti-aging & healthspan" },
  { value: "performance",  label: "Performance",  icon: Zap,       desc: "Peak physical output" },
  { value: "cognitive",    label: "Cognitive",    icon: Brain,     desc: "Mental clarity & focus" },
  { value: "recovery",     label: "Recovery",     icon: Activity,  desc: "Healing & restoration" },
  { value: "aesthetic",    label: "Aesthetic",    icon: Droplets,  desc: "Skin & body vitality" },
] as const;

const FEATURES = [
  { icon: BarChart3, title: "Real-time score tracking", desc: "Gut, Skin, Habit & Fitness scores updated daily" },
  { icon: Target,    title: "Personalized protocols",   desc: "AI-generated recommendations tailored to you" },
  { icon: Sparkles,  title: "Trend analytics",          desc: "Visualize correlations between your habits" },
];

const STORAGE_KEY = "vitalflow_onboarded";

export function useOnboarding() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return true;
    }
  });

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {}
    setDismissed(true);
  };

  return { show: !dismissed, dismiss };
}

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState<string>("");
  const [, setLocation] = useLocation();
  const updateMe = useUpdateMe();
  const queryClient = useQueryClient();

  const totalSteps = 3;

  const handleGoalContinue = async () => {
    if (!selectedGoal) return;
    try {
      await updateMe.mutateAsync({ data: { fitnessGoal: selectedGoal } });
      queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
    } catch {
      // non-fatal — continue anyway
    }
    setStep(2);
  };

  const handleStart = () => {
    onComplete();
    setLocation("/checkin");
    toast.success("Welcome to VitalFlow!", {
      description: "Your first check-in awaits. Let's establish your baseline.",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xl">
      {/* Background glow */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/8 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 24, stiffness: 280 }}
        className="bg-card border border-border rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
      >
        {/* Progress bar */}
        <div className="h-1 bg-border">
          <motion.div
            className="h-full bg-emerald-500 rounded-full"
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" as const }}
          />
        </div>

        <div className="p-8">
          {/* Step dots */}
          <div className="flex gap-2 mb-8">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i <= step ? "bg-emerald-500 w-6" : "bg-border w-3"
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* Logo mark */}
                <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 mb-6">
                  <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <path d="M12 20C12 15.5817 15.5817 12 20 12C24.4183 12 28 15.5817 28 20" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                    <circle cx="20" cy="20" r="3" fill="white"/>
                    <path d="M14 26C15.5 24 18 24 20 26C22 28 24.5 28 26 26" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                </div>

                <h2 className="text-2xl font-bold tracking-tight mb-2">
                  Welcome to <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300">VitalFlow</span>
                </h2>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Your precision wellness cockpit. Track, analyze, and optimize your biological performance every day.
                </p>

                <div className="space-y-4 mb-8">
                  {FEATURES.map(({ icon: Icon, title, desc }) => (
                    <div key={title} className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="h-4.5 w-4.5 text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={() => setStep(1)}
                  className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold shadow-lg shadow-emerald-500/20 transition-all hover:shadow-emerald-500/30"
                >
                  Get Started <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold tracking-tight mb-1">Primary Goal</h2>
                <p className="text-muted-foreground mb-6 text-sm">
                  This personalizes your daily recommendations and scoring weights.
                </p>

                <div className="grid grid-cols-1 gap-2 mb-8">
                  {GOALS.map(({ value, label, icon: Icon, desc }) => (
                    <button
                      key={value}
                      onClick={() => setSelectedGoal(value)}
                      className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                        selectedGoal === value
                          ? "border-emerald-500 bg-emerald-500/10"
                          : "border-border hover:border-border/80 hover:bg-white/5"
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        selectedGoal === value ? "bg-emerald-500/20" : "bg-muted"
                      }`}>
                        <Icon className={`h-4.5 w-4.5 transition-colors ${
                          selectedGoal === value ? "text-emerald-400" : "text-muted-foreground"
                        }`} />
                      </div>
                      <div>
                        <p className={`text-sm font-semibold transition-colors ${
                          selectedGoal === value ? "text-emerald-400" : "text-foreground"
                        }`}>{label}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                      {selectedGoal === value && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 ml-auto shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    onClick={() => setStep(0)}
                    className="flex-1 h-12 rounded-xl"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleGoalContinue}
                    disabled={!selectedGoal || updateMe.isPending}
                    className="flex-[2] h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                  >
                    {updateMe.isPending ? "Saving..." : "Continue"}
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, type: "spring", damping: 18 }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/25"
                >
                  <CheckCircle2 className="w-8 h-8 text-white" />
                </motion.div>

                <h2 className="text-2xl font-bold tracking-tight mb-2">You're all set.</h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Complete your first daily check-in to establish your baseline scores and unlock personalized recommendations.
                </p>

                <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-2xl p-4 mb-8">
                  <p className="text-sm text-emerald-400 font-semibold mb-1">What happens next</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-[10px] font-bold flex-shrink-0">1</span>
                      Rate 8 wellness metrics (takes ~2 min)
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-[10px] font-bold flex-shrink-0">2</span>
                      Your gut, skin, habit & fitness scores are calculated
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-[10px] font-bold flex-shrink-0">3</span>
                      Personalized recommendations are generated
                    </li>
                  </ul>
                </div>

                <Button
                  onClick={handleStart}
                  className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold shadow-lg shadow-emerald-500/20 transition-all hover:shadow-emerald-500/30"
                >
                  Start my first check-in
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>

                <button
                  onClick={onComplete}
                  className="w-full mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
                >
                  Skip for now
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
