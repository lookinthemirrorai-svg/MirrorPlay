export const SUBSCRIPTION_TIERS = {
  free: {
    name: "Free",
    price: 0,
    dailyPracticeLimit: 3,
    dailyGiftLimit: 1,
    ppMultiplier: 1.0,
    streakProtection: 1,
    features: ["basic_challenges"],
  },
  peace_plus: {
    name: "Peace+",
    price: 4.99,
    dailyPracticeLimit: -1, // -1 means unlimited
    dailyGiftLimit: 5,
    ppMultiplier: 1.5,
    streakProtection: 2,
    features: ["all_challenges", "priority_insights", "weekly_insight_card"],
  },
  pro_mind: {
    name: "Pro Mind",
    price: 9.99,
    dailyPracticeLimit: -1, // -1 means unlimited
    dailyGiftLimit: -1, // -1 means unlimited
    ppMultiplier: 2.0,
    streakProtection: 3,
    weeklyPTBonus: 200,
    features: [
      "all_challenges",
      "priority_insights",
      "weekly_insight_card",
      "advanced_coaching",
      "premium_challenges",
      "avatar_generation",
      "all_premium_gifts",
      "weekly_pt_bonus",
    ],
  },
} as const;

export type TierName = keyof typeof SUBSCRIPTION_TIERS;

export function canPerformAction(
  tier: string,
  action: "practice" | "send_gift",
  todayCount: number,
): { allowed: boolean; limit: number; remaining: number } {
  const tierInfo =
    SUBSCRIPTION_TIERS[tier as TierName] || SUBSCRIPTION_TIERS.free;

  const limit =
    action === "practice"
      ? tierInfo.dailyPracticeLimit
      : tierInfo.dailyGiftLimit;

  // -1 means unlimited
  if (limit === -1) {
    return { allowed: true, limit: -1, remaining: -1 };
  }

  const remaining = limit - todayCount;
  return {
    allowed: remaining > 0,
    limit,
    remaining: Math.max(0, remaining),
  };
}

export function getPPMultiplier(tier: string): number {
  const tierInfo =
    SUBSCRIPTION_TIERS[tier as TierName] || SUBSCRIPTION_TIERS.free;
  return tierInfo.ppMultiplier;
}

export function getTierInfo(tier: string) {
  return SUBSCRIPTION_TIERS[tier as TierName] || SUBSCRIPTION_TIERS.free;
}

export function hasFeature(tier: string, feature: string): boolean {
  const tierInfo =
    SUBSCRIPTION_TIERS[tier as TierName] || SUBSCRIPTION_TIERS.free;
  return tierInfo.features.includes(feature as any);
}
