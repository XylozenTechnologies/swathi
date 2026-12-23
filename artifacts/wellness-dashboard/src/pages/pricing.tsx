import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import {
  useListSubscriptionPlans,
  useGetCurrentSubscription,
  useCreateCheckoutSession,
  useCreateBillingPortalSession,
  useCancelSubscription,
  SubscriptionPlan,
} from "@workspace/api-client-react";
import { useSubscription } from "@/context/subscription";
import {
  Check, Zap, Crown, Building2, Sparkles,
  CreditCard, ArrowRight, Info, X, Star,
  RefreshCw, ShieldCheck, Rocket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

// ── Plan config ───────────────────────────────────────────────────────────────

const PLAN_STYLE: Record<string, {
  icon: React.ElementType;
  gradient: string;
  badge?: string;
  badgeColor?: string;
  highlight?: boolean;
}> = {
  free: {
    icon: Zap,
    gradient: "from-slate-500 to-slate-600",
  },
  premium: {
    icon: Sparkles,
    gradient: "from-violet-500 to-purple-600",
    badge: "Most Popular",
    badgeColor: "bg-violet-500",
    highlight: true,
  },
  pro: {
    icon: Crown,
    gradient: "from-amber-500 to-orange-500",
    badge: "Best Value",
    badgeColor: "bg-amber-500",
  },
  business: {
    icon: Building2,
    gradient: "from-blue-500 to-indigo-600",
  },
};

// ── Plan card ─────────────────────────────────────────────────────────────────

function PlanCard({
  plan,
  billing,
  isCurrentPlan,
  isLoading,
  onSelect,
  onManage,
}: {
  plan: SubscriptionPlan;
  billing: "monthly" | "yearly";
  isCurrentPlan: boolean;
  isLoading: boolean;
  onSelect: (plan: SubscriptionPlan) => void;
  onManage: () => void;
}) {
  const style   = PLAN_STYLE[plan.name] ?? PLAN_STYLE["free"]!;
  const Icon    = style.icon;
  const isFree  = plan.name === "free";
  const price   = billing === "yearly" ? plan.priceYearly : plan.priceMonthly;
  const monthly = billing === "yearly"
    ? (Number(plan.priceYearly) / 12).toFixed(0)
    : plan.priceMonthly;

  const yearlySavings = billing === "yearly" && !isFree
    ? Math.round((1 - Number(plan.priceYearly) / (Number(plan.priceMonthly) * 12)) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`relative flex flex-col rounded-2xl border transition-all ${
        style.highlight
          ? "border-violet-500/40 bg-gradient-to-b from-violet-500/10 to-transparent shadow-lg shadow-violet-500/10"
          : "border-border/60 bg-card/60"
      } ${isCurrentPlan ? "ring-2 ring-primary" : ""}`}
    >
      {/* Badge */}
      {style.badge && (
        <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold text-white ${style.badgeColor}`}>
          {style.badge}
        </div>
      )}
      {isCurrentPlan && (
        <div className="absolute -top-3 right-4 px-3 py-1 rounded-full text-xs font-bold text-white bg-primary">
          Current Plan
        </div>
      )}

      <div className="p-6 flex flex-col flex-1">
        {/* Icon + name */}
        <div className="flex items-center gap-3 mb-4">
          <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${style.gradient} flex items-center justify-center shadow-md`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">{plan.displayName}</h3>
            <p className="text-xs text-muted-foreground">{plan.description}</p>
          </div>
        </div>

        {/* Price */}
        <div className="mb-6">
          {isFree ? (
            <div className="flex items-end gap-1">
              <span className="text-4xl font-black text-foreground">$0</span>
              <span className="text-muted-foreground mb-1">/ forever</span>
            </div>
          ) : (
            <div>
              <div className="flex items-end gap-1">
                <span className="text-4xl font-black text-foreground">${monthly}</span>
                <span className="text-muted-foreground mb-1">/ mo</span>
              </div>
              {billing === "yearly" && (
                <p className="text-xs text-muted-foreground mt-1">
                  Billed ${price}/year
                  {yearlySavings > 0 && (
                    <span className="ml-2 text-emerald-400 font-semibold">
                      Save {yearlySavings}%
                    </span>
                  )}
                </p>
              )}
              {plan.trialDays > 0 && (
                <Badge variant="secondary" className="mt-2 text-xs bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                  {plan.trialDays}-day free trial
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Features */}
        <ul className="space-y-2 flex-1 mb-6">
          {plan.features.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{f}</span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        {isCurrentPlan ? (
          <Button
            onClick={onManage}
            disabled={isLoading || isFree}
            variant="outline"
            className="w-full"
          >
            {isFree ? "Current Plan" : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                Manage Billing
              </>
            )}
          </Button>
        ) : (
          <Button
            onClick={() => onSelect(plan)}
            disabled={isLoading || isFree}
            className={`w-full ${
              style.highlight
                ? "bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-600/30"
                : isFree
                  ? "bg-muted text-muted-foreground cursor-default"
                  : ""
            }`}
          >
            {isFree ? (
              "Get Started Free"
            ) : isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {plan.trialDays > 0 ? `Start ${plan.trialDays}-Day Trial` : `Upgrade to ${plan.displayName}`}
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        )}
      </div>
    </motion.div>
  );
}

// ── Feature comparison table ──────────────────────────────────────────────────

const COMPARISON_FEATURES = [
  { label: "Daily check-ins",          free: true,  premium: true,  pro: true,  business: true  },
  { label: "Symptom tracking",         free: true,  premium: true,  pro: true,  business: true  },
  { label: "Sleep & habit tracking",   free: true,  premium: true,  pro: true,  business: true  },
  { label: "Food log",                 free: true,  premium: true,  pro: true,  business: true  },
  { label: "AI health insights",       free: false, premium: true,  pro: true,  business: true  },
  { label: "Predictive analytics",     free: false, premium: true,  pro: true,  business: true  },
  { label: "Full AI weekly reports",   free: false, premium: true,  pro: true,  business: true  },
  { label: "AI wellness coach",        free: false, premium: true,  pro: true,  business: true  },
  { label: "Unlimited history",        free: false, premium: true,  pro: true,  business: true  },
  { label: "Correlation analysis",     free: false, premium: true,  pro: true,  business: true  },
  { label: "Data export (CSV/PDF)",    free: false, premium: false, pro: true,  business: true  },
  { label: "Custom goal tracking",     free: false, premium: false, pro: true,  business: true  },
  { label: "Priority AI processing",   free: false, premium: false, pro: true,  business: true  },
  { label: "Priority support",         free: false, premium: false, pro: true,  business: true  },
  { label: "Team members (up to 25)", free: false, premium: false, pro: false, business: true  },
  { label: "Team analytics dashboard", free: false, premium: false, pro: false, business: true  },
  { label: "API access",               free: false, premium: false, pro: false, business: true  },
  { label: "Dedicated advisor",        free: false, premium: false, pro: false, business: true  },
];

function ComparisonTable({ currentPlan }: { currentPlan: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border/60">
            <th className="text-left py-3 px-4 font-medium text-muted-foreground w-1/2">Feature</th>
            {["Free", "Premium", "Pro", "Business"].map((p) => (
              <th key={p} className={`text-center py-3 px-3 font-semibold ${
                currentPlan.toLowerCase() === p.toLowerCase() ? "text-primary" : "text-foreground"
              }`}>
                {p}
                {currentPlan.toLowerCase() === p.toLowerCase() && (
                  <span className="ml-1 text-[10px] text-primary">(you)</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISON_FEATURES.map((feature, i) => (
            <tr
              key={i}
              className={`border-b border-border/30 ${i % 2 === 0 ? "bg-muted/20" : ""}`}
            >
              <td className="py-3 px-4 text-muted-foreground">{feature.label}</td>
              {(["free", "premium", "pro", "business"] as const).map((p) => (
                <td key={p} className="py-3 px-3 text-center">
                  {feature[p]
                    ? <Check className="h-4 w-4 text-emerald-400 mx-auto" />
                    : <X className="h-4 w-4 text-muted-foreground/30 mx-auto" />
                  }
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Current subscription status banner ───────────────────────────────────────

function SubscriptionBanner({
  onManage,
  onCancel,
}: {
  onManage: () => void;
  onCancel: () => void;
}) {
  const { planName, status, isTrial, trialEnd, cancelAtPeriodEnd, periodEnd } = useSubscription();
  const [, navigate] = useLocation();

  if (planName === "free") return null;

  return (
    <div className="mb-8 p-4 rounded-2xl border border-primary/30 bg-primary/5 flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
        <div>
          <p className="text-sm font-semibold text-foreground">
            {isTrial
              ? `You're on a ${planName.charAt(0).toUpperCase() + planName.slice(1)} trial`
              : `Active ${planName.charAt(0).toUpperCase() + planName.slice(1)} plan`
            }
          </p>
          <p className="text-xs text-muted-foreground">
            {cancelAtPeriodEnd && periodEnd
              ? `Cancels ${format(new Date(periodEnd), "MMMM d, yyyy")}`
              : isTrial && trialEnd
                ? `Trial ends ${format(new Date(trialEnd), "MMMM d, yyyy")}`
                : periodEnd
                  ? `Renews ${format(new Date(periodEnd), "MMMM d, yyyy")}`
                  : status
            }
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={onManage}>
          <CreditCard className="h-3.5 w-3.5 mr-1.5" />
          Manage Billing
        </Button>
        {!cancelAtPeriodEnd && (
          <Button size="sm" variant="ghost" onClick={onCancel} className="text-muted-foreground hover:text-destructive">
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}

// ── Main pricing page ─────────────────────────────────────────────────────────

export default function Pricing() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [checkoutLoading, setCheckoutLoading] = useState<number | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const { planName } = useSubscription();
  const { data: plansData, isLoading: plansLoading } = useListSubscriptionPlans();
  const { data: subData, refetch: refetchSub } = useGetCurrentSubscription();
  const { mutateAsync: checkout } = useCreateCheckoutSession();
  const { mutateAsync: portal }   = useCreateBillingPortalSession();
  const { mutateAsync: cancel }   = useCancelSubscription();

  const plans = plansData?.plans ?? [];

  async function handleSelect(plan: SubscriptionPlan) {
    setCheckoutLoading(plan.id);
    try {
      const result = await checkout({ data: { planId: plan.id, billingInterval: billing } });
      if (result.url) {
        window.location.href = result.url;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to start checkout";
      if (msg.includes("not yet configured")) {
        toast.error("Stripe is not connected yet — connect it via Replit integrations to enable payments.");
      } else if (msg.includes("Price IDs")) {
        toast.info("Stripe plan prices not yet configured. Add your Stripe Price IDs to enable payments.");
      } else {
        toast.error(msg);
      }
    } finally {
      setCheckoutLoading(null);
    }
  }

  async function handleManageBilling() {
    setPortalLoading(true);
    try {
      const result = await portal();
      if (result.url) window.location.href = result.url;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to open billing portal";
      toast.error(msg);
    } finally {
      setPortalLoading(false);
    }
  }

  async function handleCancel() {
    try {
      await cancel();
      await refetchSub();
      setShowCancelConfirm(false);
      toast.success("Subscription will cancel at the end of the billing period.");
    } catch (err: unknown) {
      toast.error("Failed to cancel subscription");
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Header */}
      <div className="text-center space-y-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold"
        >
          <Rocket className="h-3.5 w-3.5" />
          Choose your plan
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="text-3xl md:text-4xl font-black text-foreground"
        >
          Invest in your health.<br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-purple-400">
            The ROI is life-changing.
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground max-w-lg mx-auto"
        >
          Every plan comes with a 14-day free trial. No credit card required to start.
        </motion.p>
      </div>

      {/* Billing toggle */}
      <div className="flex justify-center">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-card border border-border/60">
          <button
            onClick={() => setBilling("monthly")}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              billing === "monthly"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling("yearly")}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              billing === "yearly"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Yearly
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
              SAVE 33%
            </span>
          </button>
        </div>
      </div>

      {/* Current sub banner */}
      <SubscriptionBanner
        onManage={handleManageBilling}
        onCancel={() => setShowCancelConfirm(true)}
      />

      {/* Plan cards */}
      {plansLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              billing={billing}
              isCurrentPlan={planName === plan.name}
              isLoading={checkoutLoading === plan.id || portalLoading}
              onSelect={handleSelect}
              onManage={handleManageBilling}
            />
          ))}
        </div>
      )}

      {/* Compare all features toggle */}
      <div className="text-center">
        <button
          onClick={() => setShowComparison(v => !v)}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <Info className="h-4 w-4" />
          {showComparison ? "Hide" : "Compare"} all features
        </button>
      </div>

      <AnimatePresence>
        {showComparison && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-2xl border border-border/60 bg-card/60"
          >
            <ComparisonTable currentPlan={planName} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trust signals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        {[
          { icon: ShieldCheck, title: "256-bit SSL encryption",    desc: "Your health data is fully encrypted and never sold." },
          { icon: Star,        title: "Cancel anytime",            desc: "No long-term commitments. Cancel with one click." },
          { icon: RefreshCw,   title: "30-day money-back",         desc: "Not satisfied? Full refund, no questions asked." },
        ].map((item, i) => (
          <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-card/40 border border-border/40">
            <item.icon className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Cancel confirm modal */}
      <AnimatePresence>
        {showCancelConfirm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowCancelConfirm(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm">
                <h3 className="text-lg font-bold text-foreground mb-2">Cancel subscription?</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  You'll keep access to all premium features until the end of your billing period. You can resubscribe anytime.
                </p>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowCancelConfirm(false)}
                  >
                    Keep plan
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={handleCancel}
                  >
                    Cancel plan
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
