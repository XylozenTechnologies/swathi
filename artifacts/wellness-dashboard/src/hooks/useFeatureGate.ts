import { useSubscription, type PremiumFeature } from "@/context/subscription";
import { useLocation } from "wouter";

export function useFeatureGate(feature: PremiumFeature) {
  const { canAccess, isLoading, planName } = useSubscription();
  const [, navigate] = useLocation();

  const hasAccess = canAccess(feature);

  function requireAccess(): boolean {
    if (isLoading) return false;
    if (!hasAccess) {
      navigate("/pricing");
      return false;
    }
    return true;
  }

  return { hasAccess, isLoading, planName, requireAccess };
}
