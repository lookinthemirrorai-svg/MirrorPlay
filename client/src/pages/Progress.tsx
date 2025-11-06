import { useEffect, useState } from "react";
import BadgeCollection from "@/components/BadgeCollection";
import SessionHistory from "@/components/SessionHistory";
import StreakCounter from "@/components/StreakCounter";
import { motion } from "framer-motion";
import { getUserProgress, getSessions, type UserProgress, type Session } from "@/lib/api";

const BADGE_DEFINITIONS = [
  { id: 'first-steps', name: 'First Steps', description: 'Complete your first practice' },
  { id: '3-day-streak', name: '3-Day Streak', description: 'Practice for 3 days in a row' },
  { id: 'week-warrior', name: 'Week Warrior', description: 'Complete a 7-day streak' },
  { id: 'perfect-score', name: 'Perfect Score', description: 'Score 95+ in any tone' },
  { id: 'calm-master', name: 'Calm Master', description: 'Score 90+ in calm tone 5 times' },
  { id: 'explorer', name: 'Explorer', description: 'Try all tone categories' },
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

  const badges = BADGE_DEFINITIONS.map(badge => ({
    ...badge,
    earned: progress?.badges.includes(badge.id) || false,
  }));

  const sessionItems = sessions.map(session => ({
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
          <h1 className="text-3xl font-semibold tracking-tight">Your Progress</h1>
          <p className="text-muted-foreground">
            Track your journey to better emotional intelligence
          </p>
        </motion.div>

        {progress && (
          <StreakCounter
            currentStreak={progress.currentStreak}
            totalPractices={progress.totalPractices}
            totalPoints={progress.totalPoints}
          />
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <BadgeCollection badges={badges} />
          <SessionHistory sessions={sessionItems} />
        </div>
      </div>
    </div>
  );
}
