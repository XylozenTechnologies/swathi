import { Link } from "wouter";
import { motion } from "framer-motion";
import { Lock, ArrowRight, Sparkles, Zap } from "lucide-react";
import { Button } from "./button";
import type { PremiumFeature } from "@/context/subscription";

const FEATURE_COPY: Record<string, { title: string; desc: string; icon: React.ElementType; color: string }> = {
  ai_insights:          { title: "AI Health Insights", desc: "Unlock personalized AI-powered analysis of your wellness data.", icon: Sparkles, color: "from-violet-500 to-purple-600" },
  predictive_analytics: { title: "Predictive Analytics", desc: "See health risk forecasts before symptoms appear.", icon: Zap, color: "from-amber-500 to-orange-500" },
  full_reports:         { title: "Full AI Reports", desc: "Unlock comprehensive weekly health reports with AI narratives.", icon: Sparkles, color: "from-blue-500 to-indigo-500" },
  ai_coach:             { title: "AI Wellness Coach", desc: "Get personalized guidance from your AI health coach.", icon: Sparkles, color: "from-violet-500 to-purple-600" },
  unlimited_tracking:   { title: "Unlimited History", desc: "Access your complete health history without limits.", icon: Zap, color: "from-emerald-500 to-teal-500" },
  correlations:         { title: "Correlation Analysis", desc: "Discover what's driving your health patterns.", icon: Sparkles, color: "from-rose-500 to-pink-500" },
  recommendations:      { title: "AI Recommendations", desc: "Unlock personalized action plans.", icon: Sparkles, color: "from-violet-500 to-purple-600" },
};

interface UpgradePromptProps {
  feature: PremiumFeature;
  compact?: boolean;
  className?: string;
}

export function UpgradePrompt({ feature, compact = false, className = "" }: UpgradePromptProps) {
  const cfg = FEATURE_COPY[feature] ?? FEATURE_COPY["ai_insights"]!;
  const Icon = cfg.icon;

  if (compact) {
    return (
      <div className={`flex items-center gap-3 p-3 rounded-xl border border-primary/20 bg-primary/5 ${className}`}>
        <div className={`h-8 w-8 rounded-lg bg-gradient-to-br ${cfg.color} flex items-center justify-center shrink-0`}>
          <Lock className="h-4 w-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">{cfg.title}</p>
          <p className="text-xs text-muted-foreground truncate">{cfg.desc}</p>
        </div>
        <Link href="/pricing">
          <Button size="sm" className="shrink-0 h-7 text-xs bg-primary hover:bg-primary/90 text-primary-foreground">
            Upgrade
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center text-center p-8 rounded-2xl border border-border/60 bg-card/60 backdrop-blur ${className}`}
    >
      <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${cfg.color} flex items-center justify-center shadow-lg mb-4`}>
        <Lock className="h-7 w-7 text-white" />
      </div>
      <h3 className="text-lg font-bold text-foreground mb-2">{cfg.title}</h3>
      <p className="text-sm text-muted-foreground max-w-xs mb-6">{cfg.desc}</p>
      <Link href="/pricing">
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20">
          Upgrade to Premium
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </Link>
      <p className="mt-3 text-xs text-muted-foreground">14-day free trial · Cancel anytime</p>
    </motion.div>
  );
}
