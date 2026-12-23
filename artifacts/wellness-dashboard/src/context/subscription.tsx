import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useGetCurrentSubscription, useListSubscriptionPlans } from "@workspace/api-client-react";

export type PlanName = "free" | "premium" | "pro" | "business";

export interface SubscriptionContextValue {
  planName: PlanName;
  status: string;
  isLoading: boolean;
  isTrial: boolean;
  trialEnd: string | null;
  cancelAtPeriodEnd: boolean;
  periodEnd: string | null;
  canAccess: (feature: PremiumFeature) => boolean;
}

export type PremiumFeature =
  | "ai_insights"
  | "predictive_analytics"
  | "full_reports"
  | "ai_coach"
  | "unlimited_tracking"
  | "correlations"
  | "recommendations";

const PLAN_RANK: Record<string, number> = {
  free: 0, premium: 1, pro: 2, business: 3,
};

const FEATURE_MIN_PLAN: Record<PremiumFeature, number> = {
  correlations:         0,
  recommendations:      0,
  ai_insights:          1,
  predictive_analytics: 1,
  full_reports:         1,
  ai_coach:             1,
  unlimited_tracking:   1,
};

const SubscriptionContext = createContext<SubscriptionContextValue>({
  planName: "free",
  status: "active",
  isLoading: true,
  isTrial: false,
  trialEnd: null,
  cancelAtPeriodEnd: false,
  periodEnd: null,
  canAccess: () => false,
});

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = useGetCurrentSubscription();

  const value = useMemo((): SubscriptionContextValue => {
    const planName = (data?.plan?.name ?? "free") as PlanName;
    const rank = PLAN_RANK[planName] ?? 0;
    const status = data?.subscription?.status ?? "active";
    const isTrial = status === "trialing";
    const isActive = status === "active" || status === "trialing";

    return {
      planName,
      status,
      isLoading,
      isTrial,
      trialEnd: data?.subscription?.trialEnd ?? null,
      cancelAtPeriodEnd: data?.subscription?.cancelAtPeriodEnd ?? false,
      periodEnd: data?.subscription?.currentPeriodEnd ?? null,
      canAccess: (feature: PremiumFeature) => {
        if (!isActive) return feature === "correlations" || feature === "recommendations";
        return rank >= (FEATURE_MIN_PLAN[feature] ?? 99);
      },
    };
  }, [data, isLoading]);

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  return useContext(SubscriptionContext);
}

// ── Gate component ────────────────────────────────────────────────────────────

export function FeatureGate({
  feature,
  children,
  fallback,
}: {
  feature: PremiumFeature;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { canAccess, isLoading } = useSubscription();
  if (isLoading) return null;
  if (canAccess(feature)) return <>{children}</>;
  return <>{fallback ?? null}</>;
}
