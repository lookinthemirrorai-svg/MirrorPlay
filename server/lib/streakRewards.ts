export interface MilestoneReward {
  ppBonus: number;
  badge: string;
}

export interface StreakReward {
  dailyPP: number;
  milestone?: MilestoneReward;
}

const MILESTONE_REWARDS: Record<number, MilestoneReward> = {
  3: { ppBonus: 50, badge: "3-day-streak" },
  7: { ppBonus: 100, badge: "week-warrior" },
  30: { ppBonus: 500, badge: "month-master" },
  100: { ppBonus: 1000, badge: "century-champion" },
};

export function calculateStreakReward(
  currentStreak: number,
  milestone: number | null
): StreakReward {
  const baseBonus = 10;
  const dailyPP = Math.min(baseBonus + (currentStreak * 2), 50);

  const reward: StreakReward = {
    dailyPP,
  };

  if (milestone && MILESTONE_REWARDS[milestone]) {
    reward.milestone = MILESTONE_REWARDS[milestone];
  }

  return reward;
}

export function getMilestoneBadgeName(milestone: number): string | null {
  return MILESTONE_REWARDS[milestone]?.badge || null;
}
