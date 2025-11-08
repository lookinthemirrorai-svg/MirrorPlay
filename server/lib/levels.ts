/**
 * Level System for Peace Points (PP)
 * 
 * Formula: Level N requires 100 * (N^1.5) total PP, rounded to nearest 50
 */

export interface LevelInfo {
  level: number;
  currentPoints: number;
  pointsForCurrentLevel: number;
  pointsForNextLevel: number;
  progressToNext: number; // 0-1
  pointsNeededForNext: number;
}

export interface LevelBadge {
  id: string;
  name: string;
  description: string;
  requiredLevel: number;
}

// Badge unlock thresholds
const LEVEL_BADGES: LevelBadge[] = [
  {
    id: "beginner",
    name: "Beginner",
    description: "Started your peace journey",
    requiredLevel: 1,
  },
  {
    id: "balanced",
    name: "Balanced",
    description: "Achieved level 5 - Finding balance",
    requiredLevel: 5,
  },
  {
    id: "grounded",
    name: "Grounded",
    description: "Achieved level 10 - Deeply grounded",
    requiredLevel: 10,
  },
  {
    id: "empath",
    name: "Empath",
    description: "Achieved level 15 - Master of empathy",
    requiredLevel: 15,
  },
  {
    id: "zen-master",
    name: "Zen Master",
    description: "Achieved level 20 - True zen mastery",
    requiredLevel: 20,
  },
  {
    id: "peace-keeper",
    name: "Peace Keeper",
    description: "Achieved level 30 - Guardian of peace",
    requiredLevel: 30,
  },
  {
    id: "enlightened",
    name: "Enlightened",
    description: "Achieved level 50 - Fully enlightened",
    requiredLevel: 50,
  },
];

/**
 * Round to nearest 50
 */
function roundTo50(num: number): number {
  return Math.round(num / 50) * 50;
}

/**
 * Calculate points needed for a given level using the formula
 * Formula: 100 * (level^1.5) rounded to nearest 50
 */
function calculateLevelThreshold(level: number): number {
  if (level === 1) return 0;
  
  // Use consistent formula: 100 * level^1.5, rounded to nearest 50
  const points = 100 * Math.pow(level, 1.5);
  return roundTo50(points);
}

/**
 * Get all level thresholds up to a certain level
 */
function getAllThresholds(maxLevel: number = 100): number[] {
  const thresholds: number[] = [];
  
  for (let i = 1; i <= maxLevel; i++) {
    thresholds[i] = calculateLevelThreshold(i);
  }
  
  return thresholds;
}

/**
 * Calculate user's current level and progress from total points
 */
export function calculateLevel(totalPoints: number): LevelInfo {
  // Get thresholds for reasonable max level
  const thresholds = getAllThresholds(100);
  
  // Find current level
  let currentLevel = 1;
  for (let level = 1; level < thresholds.length; level++) {
    if (totalPoints >= thresholds[level]) {
      currentLevel = level;
    } else {
      break;
    }
  }
  
  // Get threshold for current and next level
  const pointsForCurrentLevel = thresholds[currentLevel];
  const nextLevel = currentLevel + 1;
  const pointsForNextLevel = thresholds[nextLevel] || calculateLevelThreshold(nextLevel);
  
  // Calculate progress within current level
  const pointsIntoLevel = totalPoints - pointsForCurrentLevel;
  const pointsNeededForNext = pointsForNextLevel - pointsForCurrentLevel;
  const progressToNext = pointsNeededForNext > 0 ? pointsIntoLevel / pointsNeededForNext : 0;
  
  return {
    level: currentLevel,
    currentPoints: totalPoints,
    pointsForCurrentLevel,
    pointsForNextLevel,
    progressToNext: Math.min(1, Math.max(0, progressToNext)),
    pointsNeededForNext: Math.max(0, pointsForNextLevel - totalPoints),
  };
}

/**
 * Get all level-based badges unlocked at a given level
 */
export function getUnlockedBadges(level: number): LevelBadge[] {
  return LEVEL_BADGES.filter(badge => level >= badge.requiredLevel);
}

/**
 * Get all level-based badge definitions
 */
export function getAllLevelBadges(): LevelBadge[] {
  return LEVEL_BADGES;
}

/**
 * Check if a specific badge is unlocked at a given level
 */
export function isBadgeUnlocked(badgeId: string, level: number): boolean {
  const badge = LEVEL_BADGES.find(b => b.id === badgeId);
  return badge ? level >= badge.requiredLevel : false;
}
