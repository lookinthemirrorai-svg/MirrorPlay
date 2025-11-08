import type { IStorage } from "../storage";
import { startOfWeek, differenceInDays } from "date-fns";

export async function checkAndAwardWeeklyPTBonus(
  userId: string,
  tier: string,
  storage: IStorage,
): Promise<{ awarded: boolean; amount: number }> {
  if (tier !== "pro_mind") {
    return { awarded: false, amount: 0 };
  }

  const progress = await storage.getUserProgress(userId);
  if (!progress) {
    return { awarded: false, amount: 0 };
  }

  const now = new Date();
  const lastBonusDate = progress.lastWeeklyBonusDate
    ? new Date(progress.lastWeeklyBonusDate)
    : null;

  if (!lastBonusDate) {
    await storage.addPT(
      userId,
      200,
      "Weekly Pro Mind Bonus",
      "weekly_bonus",
    );
    await storage.updateUserProgress(userId, {
      lastWeeklyBonusDate: now,
    });
    return { awarded: true, amount: 200 };
  }

  const daysSinceLastBonus = differenceInDays(now, lastBonusDate);

  if (daysSinceLastBonus >= 7) {
    await storage.addPT(
      userId,
      200,
      "Weekly Pro Mind Bonus",
      "weekly_bonus",
    );
    await storage.updateUserProgress(userId, {
      lastWeeklyBonusDate: now,
    });
    return { awarded: true, amount: 200 };
  }

  return { awarded: false, amount: 0 };
}

export async function generateWeeklyInsightCard(
  userId: string,
  tier: string,
  storage: IStorage,
): Promise<{
  generated: boolean;
  insightCard: InsightCard | null;
}> {
  if (tier !== "peace_plus" && tier !== "pro_mind") {
    return { generated: false, insightCard: null };
  }

  const progress = await storage.getUserProgress(userId);
  if (!progress) {
    return { generated: false, insightCard: null };
  }

  const now = new Date();
  const lastInsightDate = progress.lastInsightCardDate
    ? new Date(progress.lastInsightCardDate)
    : null;

  if (!lastInsightDate) {
    const insightCard = await createInsightCard(userId, storage);
    await storage.updateUserProgress(userId, {
      weeklyInsightCard: insightCard as any,
      lastInsightCardDate: now,
    });
    return { generated: true, insightCard };
  }

  const daysSinceLastInsight = differenceInDays(now, lastInsightDate);

  if (daysSinceLastInsight >= 7) {
    const insightCard = await createInsightCard(userId, storage);
    await storage.updateUserProgress(userId, {
      weeklyInsightCard: insightCard as any,
      lastInsightCardDate: now,
    });
    return { generated: true, insightCard };
  }

  return { generated: false, insightCard: progress.weeklyInsightCard as any };
}

type InsightCard = {
  title: string;
  insight: string;
  stats: {
    averageScore: number;
    topTones: string[];
    practiceCount: number;
    improvement: number;
  };
  weekStart: string;
  weekEnd: string;
};

async function createInsightCard(
  userId: string,
  storage: IStorage,
): Promise<InsightCard> {
  const sessions = await storage.getSessions(userId, 50);

  const now = new Date();
  const weekStart = startOfWeek(now);
  const weekSessions = sessions.filter((s) => {
    const sessionDate = new Date(s.createdAt);
    return sessionDate >= weekStart;
  });

  if (weekSessions.length === 0) {
    return {
      title: "Ready to Begin",
      insight:
        "Start your practice this week to receive personalized insights about your communication growth.",
      stats: {
        averageScore: 0,
        topTones: [],
        practiceCount: 0,
        improvement: 0,
      },
      weekStart: weekStart.toISOString(),
      weekEnd: now.toISOString(),
    };
  }

  const averageScore =
    weekSessions.reduce((sum, s) => sum + s.score, 0) / weekSessions.length;

  const toneCounts = weekSessions.reduce(
    (acc, s) => {
      const tone = s.tone.toLowerCase();
      acc[tone] = (acc[tone] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const topTones = Object.entries(toneCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([tone]) => tone);

  const previousWeekSessions = sessions
    .filter((s) => {
      const sessionDate = new Date(s.createdAt);
      const previousWeekStart = new Date(weekStart);
      previousWeekStart.setDate(previousWeekStart.getDate() - 7);
      return sessionDate >= previousWeekStart && sessionDate < weekStart;
    });

  const previousAverage =
    previousWeekSessions.length > 0
      ? previousWeekSessions.reduce((sum, s) => sum + s.score, 0) /
        previousWeekSessions.length
      : 0;

  const improvement =
    previousAverage > 0
      ? Math.round(((averageScore - previousAverage) / previousAverage) * 100)
      : 0;

  const insights = [
    `This week, you practiced ${weekSessions.length} times with an average score of ${Math.round(averageScore)}.`,
    `Your most frequent tone was ${topTones[0] || "balanced"}, showing your natural communication style.`,
    improvement > 0
      ? `You improved ${improvement}% compared to last week - great progress!`
      : improvement < 0
        ? `Your scores dipped ${Math.abs(improvement)}% this week. Remember, growth isn't always linear.`
        : "Your consistency is building strong communication habits.",
  ];

  return {
    title: "Your Weekly Growth",
    insight: insights.join(" "),
    stats: {
      averageScore: Math.round(averageScore),
      topTones,
      practiceCount: weekSessions.length,
      improvement,
    },
    weekStart: weekStart.toISOString(),
    weekEnd: now.toISOString(),
  };
}
