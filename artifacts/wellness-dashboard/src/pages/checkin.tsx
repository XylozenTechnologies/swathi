import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import {
  useCreateCheckin,
  getGetDashboardSummaryQueryKey,
  getListScoresQueryKey,
  getGetLatestScoresQueryKey,
  getGetScoreHistoryQueryKey,
  getListCheckinsQueryKey,
  getListRecommendationsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";

const checkinSchema = z.object({
  sleepQuality: z.number().min(1).max(10),
  gutHealth:    z.number().min(1).max(10),
  skinHealth:   z.number().min(1).max(10),
  stressLevel:  z.number().min(1).max(10),
  energyLevel:  z.number().min(1).max(10),
  habitScore:   z.number().min(1).max(10),
  fitnessScore: z.number().min(1).max(10),
  moodScore:    z.number().min(1).max(10),
  sleepHours:   z.number().min(0).max(24).optional(),
  waterIntake:  z.number().min(0).optional(),
  notes:        z.string().optional(),
});

type CheckinFormValues = z.infer<typeof checkinSchema>;

const SLIDER_QUESTIONS = [
  { id: "sleepQuality", label: "Sleep Quality",     description: "How restorative was your sleep?",             emojis: ["😫","😴","😌","🌟"] },
  { id: "gutHealth",    label: "Digestion",          description: "How was your digestive comfort today?",        emojis: ["🤢","😐","😊","✨"] },
  { id: "skinHealth",   label: "Skin Condition",     description: "How does your skin look and feel?",            emojis: ["😞","😐","😊","💎"] },
  { id: "stressLevel",  label: "Stress Level",       description: "How stressed are you feeling?",               emojis: ["🔥","😰","😌","🧘"] },
  { id: "energyLevel",  label: "Energy Level",       description: "Rate your energy and vitality today",         emojis: ["💤","😑","⚡","🚀"] },
  { id: "habitScore",   label: "Habit Adherence",    description: "How well did you stick to your protocols?",   emojis: ["❌","😐","✅","🏆"] },
  { id: "fitnessScore", label: "Exercise Activity",  description: "How active were you today?",                  emojis: ["🛋️","🚶","🏃","💪"] },
  { id: "moodScore",    label: "Mood",               description: "How are you feeling emotionally?",            emojis: ["😔","😐","😊","🥰"] },
] as const;

function getEmojiForValue(value: number, emojis: readonly string[]) {
  if (value <= 2) return emojis[0];
  if (value <= 5) return emojis[1];
  if (value <= 8) return emojis[2];
  return emojis[3];
}

function getMoodString(value: number) {
  if (value <= 2) return "poor";
  if (value <= 4) return "fair";
  if (value <= 6) return "neutral";
  if (value <= 8) return "good";
  return "excellent";
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

export default function Checkin() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const createCheckin = useCreateCheckin();
  const [isSuccess, setIsSuccess] = useState(false);
  const [touchedSliders, setTouchedSliders] = useState<Set<string>>(new Set());

  const form = useForm<CheckinFormValues>({
    resolver: zodResolver(checkinSchema),
    defaultValues: {
      sleepQuality: 5, gutHealth: 5, skinHealth: 5, stressLevel: 5,
      energyLevel: 5,  habitScore: 5, fitnessScore: 5, moodScore: 5,
      sleepHours: 7, waterIntake: 2, notes: "",
    },
  });

  const { watch } = form;
  const values = watch();
  const progress = Math.min(100, Math.round((touchedSliders.size / SLIDER_QUESTIONS.length) * 100));

  const handleSliderChange = (id: string) => {
    setTouchedSliders((prev) => new Set(prev).add(id));
  };

  const onSubmit = (data: CheckinFormValues) => {
    createCheckin.mutate(
      {
        data: {
          date: format(new Date(), "yyyy-MM-dd"),
          sleepQuality: data.sleepQuality,
          gutHealth:    data.gutHealth,
          skinHealth:   data.skinHealth,
          stressLevel:  data.stressLevel,
          energyLevel:  data.energyLevel,
          habitScore:   data.habitScore,
          fitnessScore: data.fitnessScore,
          mood:         getMoodString(data.moodScore),
          sleepHours:   data.sleepHours,
          waterIntake:  data.waterIntake,
          notes:        data.notes,
        },
      },
      {
        onSuccess: () => {
          setIsSuccess(true);
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListScoresQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetLatestScoresQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetScoreHistoryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListCheckinsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListRecommendationsQueryKey() });
          toast.success("Check-in logged!", {
            description: "Your scores have been calculated and recommendations updated.",
          });
          setTimeout(() => setLocation("/dashboard"), 2200);
        },
        onError: () => {
          toast.error("Failed to save check-in", {
            description: "Please try again in a moment.",
          });
        },
      }
    );
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-xl">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", damping: 20, stiffness: 200 }}
          className="flex flex-col items-center text-center px-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring", damping: 14, stiffness: 200 }}
            className="w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-6 shadow-2xl shadow-emerald-500/30"
          >
            <CheckCircle2 className="w-12 h-12 text-white" />
          </motion.div>
          <motion.h2
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold text-foreground"
          >
            Check-in Complete
          </motion.h2>
          <motion.p
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-muted-foreground mt-2 text-lg"
          >
            Your daily metrics have been logged.
          </motion.p>
          <motion.p
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="text-muted-foreground/60 text-sm mt-1"
          >
            Redirecting to your dashboard…
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pb-20 lg:pb-6">
      {/* Sticky Progress Header */}
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border px-0 py-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 mb-8">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">Daily Ritual</h1>
            <p className="text-xs text-muted-foreground">{format(new Date(), "EEEE, MMMM d")}</p>
          </div>
          <div className="flex items-center gap-3 flex-1 max-w-xs">
            <div className="h-1.5 flex-1 bg-border rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-emerald-500 rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: "easeOut" as const }}
              />
            </div>
            <span className="text-xs font-semibold text-muted-foreground tabular-nums w-8 text-right">
              {progress}%
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="mb-8 text-center">
          <p className="text-muted-foreground text-base font-light">
            Take a moment to tune into your body.
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="space-y-4"
            >
              {SLIDER_QUESTIONS.map((q) => {
                const val = values[q.id as keyof CheckinFormValues] as number;
                return (
                  <motion.div key={q.id} variants={itemVariants}>
                    <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 hover:border-border/80 transition-colors">
                      <div className="mb-6 flex flex-col items-center text-center">
                        <h3 className="text-lg font-semibold text-foreground mb-1">{q.label}</h3>
                        <p className="text-sm text-muted-foreground">{q.description}</p>
                      </div>

                      <div className="flex justify-center mb-8">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={Math.floor(val / 3)}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="text-5xl select-none"
                          >
                            {getEmojiForValue(val, q.emojis)}
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      <FormField
                        control={form.control}
                        name={q.id as keyof CheckinFormValues}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="relative">
                                <div className="absolute inset-y-0 left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-gradient-to-r from-rose-500/30 via-amber-400/30 to-emerald-500/30 pointer-events-none" />
                                <Slider
                                  min={1} max={10} step={1}
                                  value={[field.value as number]}
                                  onValueChange={(vals) => {
                                    field.onChange(vals[0]);
                                    handleSliderChange(q.id);
                                  }}
                                  className="relative z-10 [&_[role=slider]]:h-6 [&_[role=slider]]:w-6 [&_[role=slider]]:border-2 [&_[role=slider]]:border-white/20 [&_[role=slider]]:shadow-lg [&_[role=slider]]:bg-emerald-500"
                                />
                              </div>
                            </FormControl>
                            <div className="flex justify-between mt-2 px-1">
                              <span className="text-xs text-muted-foreground">1</span>
                              <span className="text-xs text-muted-foreground font-semibold text-foreground">{val}</span>
                              <span className="text-xs text-muted-foreground">10</span>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>
                  </motion.div>
                );
              })}

              {/* Additional Details */}
              <motion.div variants={itemVariants}>
                <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
                  <h3 className="text-lg font-semibold text-foreground mb-5">Additional Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                    <FormField
                      control={form.control}
                      name="sleepHours"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-muted-foreground font-medium text-sm">Sleep Duration (hrs)</FormLabel>
                          <FormControl>
                            <Input
                              type="number" step="0.5"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                              className="bg-background/50 border-border/60 focus:border-primary h-11 rounded-xl"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="waterIntake"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-muted-foreground font-medium text-sm">Water Intake (L)</FormLabel>
                          <FormControl>
                            <Input
                              type="number" step="0.1"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                              className="bg-background/50 border-border/60 focus:border-primary h-11 rounded-xl"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-muted-foreground font-medium text-sm">Journal Notes</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Anything worth noting today?"
                            className="bg-background/50 border-border/60 focus:border-primary resize-none h-28 rounded-xl text-sm p-4"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </motion.div>

              {/* Submit */}
              <motion.div variants={itemVariants} className="pt-2">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full h-14 rounded-2xl text-base font-semibold bg-emerald-500 hover:bg-emerald-400 text-emerald-950 shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:translate-y-0"
                  disabled={createCheckin.isPending}
                >
                  {createCheckin.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>
                  ) : (
                    "Complete Check-in"
                  )}
                </Button>
              </motion.div>
            </motion.div>
          </form>
        </Form>
      </div>
    </div>
  );
}
