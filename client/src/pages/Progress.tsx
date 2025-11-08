import { useEffect, useState } from "react";
import BadgeCollection from "@/components/BadgeCollection";
import SessionHistory from "@/components/SessionHistory";
import StreakCounter from "@/components/StreakCounter";
import LevelDisplay from "@/components/LevelDisplay";
import { motion } from "framer-motion";
import {
  getUserProgress,
  getSessions,
  type UserProgress,
  type Session,
} from "@/lib/api";

// Achievement badges (earned through specific actions)
const ACHIEVEMENT_BADGES = [
  {
    id: "first-steps",
    name: "First Steps",
    description: "Complete your first practice",
  },
  {
    id: "3-day-streak",
    name: "3-Day Streak",
    description: "Practice for 3 days in a row",
  },
  {
    id: "week-warrior",
    name: "Week Warrior",
    description: "Complete a 7-day streak",
  },
  {
    id: "month-master",
    name: "Month Master",
    description: "Complete a 30-day streak",
  },
  {
    id: "century-champion",
    name: "Century Champion",
    description: "Complete a 100-day streak",
  },
  {
    id: "perfect-score",
    name: "Perfect Score",
    description: "Score 95+ in any tone",
  },
  {
    id: "calm-master",
    name: "Calm Master",
    description: "Score 90+ in calm tone 5 times",
  },
  { id: "explorer", name: "Explorer", description: "Try all tone categories" },
];

// Level badges (earned by reaching specific levels)
const LEVEL_BADGES = [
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

export default function Progress() {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [progressData, sessionsData] = await Promise.all([
        getUserProgress(),
        getSessions(10),
      ]);
      setProgress(progressData);
      setSessions(sessionsData);
    } catch (error) {
      console.error("Failed to load data:", error);
      // Show empty state if data fails to load
      setProgress({
        id: "error",
        userId: null,
        currentStreak: 0,
        totalPractices: 0,
        totalPoints: 0,
        badges: [],
        lastPracticeDate: null,
      });
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };

  // Combine achievement badges and level badges
  const achievementBadges = ACHIEVEMENT_BADGES.map((badge) => ({
    ...badge,
    earned: progress?.badges.includes(badge.id) || false,
  }));

  const levelBadges = LEVEL_BADGES.map((badge) => ({
    ...badge,
    earned: progress?.unlockedBadges?.includes(badge.id) || false,
  }));

  const allBadges = [...achievementBadges, ...levelBadges];

  const sessionItems = sessions.map((session) => ({
    id: session.id,
    tone: session.tone,
    score: session.score,
    timestamp: new Date(session.createdAt),
    text: session.text,
  }));

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h1 className="text-3xl font-semibold tracking-tight">
            Your Progress
          </h1>
          <p className="text-muted-foreground">
            Track your journey to better emotional intelligence
          </p>
        </motion.div>

        {progress && progress.level !== undefined && (
          <LevelDisplay
            level={progress.level}
            currentPoints={progress.totalPoints}
            nextLevelAt={progress.nextLevelAt || 0}
            levelProgress={progress.levelProgress || 0}
            pointsNeededForNext={progress.pointsNeededForNext || 0}
          />
        )}

        {progress && (
          <StreakCounter
            currentStreak={progress.currentStreak}
            totalPractices={progress.totalPractices}
            totalPoints={progress.totalPoints}
          />
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <BadgeCollection badges={allBadges} />
          <SessionHistory sessions={sessionItems} />
        </div>
      </div>
    </div>
  );
}
