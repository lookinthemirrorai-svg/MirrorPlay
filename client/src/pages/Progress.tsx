import BadgeCollection from "@/components/BadgeCollection";
import SessionHistory from "@/components/SessionHistory";
import StreakCounter from "@/components/StreakCounter";
import { motion } from "framer-motion";

export default function Progress() {
  // todo: remove mock functionality
  const mockProgress = {
    currentStreak: 7,
    totalPractices: 23,
    totalPoints: 1840
  };

  // todo: remove mock functionality
  const mockBadges = [
    { id: '1', name: 'First Steps', description: 'Complete your first practice', earned: true },
    { id: '2', name: '3-Day Streak', description: 'Practice for 3 days in a row', earned: true },
    { id: '3', name: 'Week Warrior', description: 'Complete a 7-day streak', earned: true },
    { id: '4', name: 'Perfect Score', description: 'Score 95+ in any tone', earned: false },
    { id: '5', name: 'Calm Master', description: 'Score 90+ in calm tone 5 times', earned: false },
    { id: '6', name: 'Explorer', description: 'Try all tone categories', earned: false },
  ];

  // todo: remove mock functionality
  const mockSessions = [
    {
      id: '1',
      tone: 'calm',
      score: 85,
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      text: 'I feel unheard when people interrupt me during important conversations.'
    },
    {
      id: '2',
      tone: 'curious',
      score: 72,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      text: 'I wonder what makes them feel the need to cut me off mid-sentence.'
    },
    {
      id: '3',
      tone: 'neutral',
      score: 65,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
      text: 'Sometimes people interrupt because they are excited to share their thoughts.'
    },
    {
      id: '4',
      tone: 'calm',
      score: 78,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      text: 'Taking a breath helps me respond more thoughtfully in difficult situations.'
    },
  ];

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

        <StreakCounter
          currentStreak={mockProgress.currentStreak}
          totalPractices={mockProgress.totalPractices}
          totalPoints={mockProgress.totalPoints}
        />

        <div className="grid md:grid-cols-2 gap-6">
          <BadgeCollection badges={mockBadges} />
          <SessionHistory sessions={mockSessions} />
        </div>
      </div>
    </div>
  );
}
