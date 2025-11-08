/**
 * Practice Rewards System
 * 
 * This module calculates Peace Points (PP) rewards for practice sessions.
 * 
 * PP EARNING RATES SUMMARY:
 * -------------------------
 * 
 * 1. PRACTICE SESSIONS:
 *    - Base reward: 10 PP for completing any practice
 *    - Performance bonuses (based on score):
 *      • 70-79: +5 PP
 *      • 80-89: +10 PP
 *      • 90-100: +20 PP
 *    - First practice ever: +25 PP (one-time bonus)
 *    - Personal record: +15 PP (when beating your best score for that tone)
 *    - Maximum possible: 70 PP (10 base + 20 performance + 25 first + 15 PR)
 * 
 * 2. DAILY CHECK-INS (see streakRewards.ts):
 *    - Base: 12 PP (day 1)
 *    - Scales: +2 PP per day of streak
 *    - Cap: 50 PP max (day 20+)
 *    - Milestone bonuses:
 *      • 3-day streak: +50 PP
 *      • 7-day streak: +100 PP
 *      • 30-day streak: +500 PP
 *      • 100-day streak: +1000 PP
 * 
 * 3. ACHIEVEMENT BADGES:
 *    - 25 PP for each new badge earned
 *    - Excludes streak badges (those already give milestone PP)
 */

export interface PracticeReward {
  basePP: number;
  performanceBonus: number;
  firstPracticeBonus: number;
  prBonus: number;
  totalPP: number;
  breakdown: string[];
}

/**
 * Calculate PP reward for completing a practice session
 * 
 * @param score - The score achieved (0-100)
 * @param isFirstPractice - Whether this is the user's first ever practice
 * @param isPR - Whether this is a personal record for this tone
 * @returns Detailed breakdown of PP earned
 */
export function calculatePracticeReward(
  score: number, 
  isFirstPractice: boolean, 
  isPR: boolean
): PracticeReward {
  const basePP = 10;
  let performanceBonus = 0;
  
  if (score >= 90) {
    performanceBonus = 20;
  } else if (score >= 80) {
    performanceBonus = 10;
  } else if (score >= 70) {
    performanceBonus = 5;
  }
  
  const firstPracticeBonus = isFirstPractice ? 25 : 0;
  const prBonus = isPR ? 15 : 0;
  
  const totalPP = basePP + performanceBonus + firstPracticeBonus + prBonus;
  
  const breakdown: string[] = [];
  breakdown.push(`Practice completion: ${basePP} PP`);
  if (performanceBonus > 0) {
    breakdown.push(`Performance (score ${score}): +${performanceBonus} PP`);
  }
  if (firstPracticeBonus > 0) {
    breakdown.push(`First practice: +${firstPracticeBonus} PP`);
  }
  if (prBonus > 0) {
    breakdown.push(`Personal record: +${prBonus} PP`);
  }
  
  return { 
    basePP, 
    performanceBonus, 
    firstPracticeBonus, 
    prBonus, 
    totalPP, 
    breakdown 
  };
}

/**
 * Determine which badges should award PP
 * Excludes streak badges as they already provide milestone PP
 */
export function shouldAwardBadgePP(badgeId: string): boolean {
  const streakBadges = ['3-day-streak', 'week-warrior'];
  return !streakBadges.includes(badgeId);
}

/**
 * Calculate total PP for new achievement badges
 */
export function calculateBadgePP(newBadges: string[]): {
  totalPP: number;
  badgeBreakdown: string[];
} {
  const PP_PER_BADGE = 25;
  const eligibleBadges = newBadges.filter(shouldAwardBadgePP);
  const totalPP = eligibleBadges.length * PP_PER_BADGE;
  
  const badgeBreakdown = eligibleBadges.map(badge => 
    `${badge} badge: +${PP_PER_BADGE} PP`
  );
  
  return { totalPP, badgeBreakdown };
}
