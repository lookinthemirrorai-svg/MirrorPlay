import type { Express } from "express";
import { z } from "zod";
import type { IStorage } from "./storage";
import { insertSessionSchema, insertVocalMetricsSchema } from "@shared/schema";
import { analyzeTone, generateSpeech } from "./lib/openai";
import {
  calculateLevel,
  getUnlockedBadges,
  getAllLevelBadges,
} from "./lib/levels";
import { calculateStreakReward } from "./lib/streakRewards";
import {
  calculatePracticeReward,
  calculateBadgePP,
} from "./lib/practiceRewards";
import { PT_PACKAGES, calculatePTBonus } from "./lib/peaceTokens";
import { SUBSCRIPTION_TIERS, type TierName } from "./lib/subscriptionTiers";
import {
  checkAndAwardWeeklyPTBonus,
  generateWeeklyInsightCard,
} from "./lib/weeklyBenefits";
import { getAllGifts, getGiftsByTier } from "./lib/giftEffects";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Missing required Stripe secret: STRIPE_SECRET_KEY");
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export function registerRoutes(app: Express, storage: IStorage) {
  // helpers
  const startOfDay = (d: Date) =>
    new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

  // Helper to ensure user exists - handles both UUIDs and usernames
  const ensureUserExists = async (userIdOrUsername: string) => {
    // First, try to find by ID
    let user = await storage.getUser(userIdOrUsername);

    if (!user) {
      // If not found by ID, try by username
      user = await storage.getUserByUsername(userIdOrUsername);
    }

    if (!user) {
      // Create user if not found (with proper defaults)
      user = await storage.createUser({
        username: userIdOrUsername,
        email: null,
        password: null,
        handle: null,
      });
    }

    return user;
  };

  const REQ_ANALYZE = z.object({
    text: z.string().trim().min(1).max(1000),
    prompt: z.string().trim().min(1).max(500),
    vocalMetrics: z
      .object({
        avgPitch: z.number().min(0).max(500).optional(),
        avgVolume: z.number().min(-60).max(0).optional(),
        speakingRate: z.number().min(0).max(300).optional(),
        pitchVariance: z.number().min(0).max(200).optional(),
        deviceInfo: z.string().optional(),
        confidenceScore: z.number().min(0).max(1).optional(),
      })
      .partial()
      .optional(),
  });

  const VOICE_WHITELIST = new Set([
    "nova",
    "alloy",
    "echo",
    "fable",
    "onyx",
    "shimmer",
  ]);

  app.post("/api/analyze", async (req, res) => {
    try {
      const { canPerformAction, getPPMultiplier } = await import(
        "./lib/subscriptionTiers"
      );
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");

      const parsed = REQ_ANALYZE.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({ error: "Invalid request", details: parsed.error.errors });
      }
      const text = parsed.data.text.trim();
      const prompt = parsed.data.prompt.trim();

      // Ensure the user exists and get the actual user.id
      const user = await ensureUserExists(userIdOrUsername);
      if (!user) {
        return res.status(500).json({ error: "Failed to create or find user" });
      }
      const userId = user.id;

      // Get user's subscription tier
      const subscription = await storage.getSubscription(userId);
      const currentTier = subscription?.tier || "free";

      // Load progress
      const now = new Date();
      const progress =
        (await storage.getUserProgress(userId)) ??
        (await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        }));

      // Check if daily practice counter needs reset
      const startOfToday = startOfDay(now);
      const lastPracticeReset = progress.lastPracticeReset
        ? new Date(progress.lastPracticeReset)
        : null;

      let dailyPracticeCount = progress.dailyPracticeCount || 0;

      if (
        !lastPracticeReset ||
        lastPracticeReset.getTime() < startOfToday.getTime()
      ) {
        dailyPracticeCount = 0;
      }

      // Check practice limit before processing
      const practiceCheck = canPerformAction(
        currentTier,
        "practice",
        dailyPracticeCount,
      );

      if (!practiceCheck.allowed) {
        return res.status(403).json({
          error: "Daily practice limit reached",
          limit: practiceCheck.limit,
          currentTier,
          upgradeRequired: true,
        });
      }

      // Pass prompt and vocal metrics to tone analysis for context-aware feedback
      const result = await analyzeTone(text, prompt, parsed.data.vocalMetrics);

      // Validate DB payload right before insert
      const sessionInsert = insertSessionSchema.parse({
        userId,
        prompt,
        text,
        tone: result.tone,
        score: result.score,
        tips: result.tips,
        exampleResponses: result.exampleResponses,
      });
      const session = await storage.createSession(sessionInsert);

      // Load or create streak
      let streak = await storage.getStreak(userId);
      if (!streak) {
        streak = await storage.createStreak(userId);
      }

      // Streak calc by days with freeze/grace period
      const userSub = await storage.getSubscription(userId);
      const tier = userSub?.tier || "free";
      const streakProtection =
        SUBSCRIPTION_TIERS[tier as TierName]?.streakProtection || 1;

      const last = streak.lastCheckin ? new Date(streak.lastCheckin) : null;
      const dayDiff = last
        ? Math.floor((+startOfDay(now) - +startOfDay(last)) / 86400000)
        : null;
      const newStreak =
        dayDiff === 1
          ? (streak.current || 0) + 1
          : dayDiff === 0
            ? streak.current || 1
            : dayDiff !== null && dayDiff <= streakProtection
              ? streak.current || 1
              : 1;

      const totalPractices = (progress.totalPractices || 0) + 1;
      const totalPoints = (progress.totalPoints || 0) + result.score;

      // Badges
      const sessions = await storage.getSessions(userId, 100);
      const all = [session, ...sessions];
      const badges = new Set(progress.badges || []);

      if (totalPractices === 1) badges.add("first-steps");
      if (newStreak >= 3) badges.add("3-day-streak");
      if (newStreak >= 7) badges.add("week-warrior");
      if (result.score >= 95) badges.add("perfect-score");

      const calmHigh = all.filter(
        (s) => s.tone.toLowerCase() === "calm" && s.score >= 90,
      ).length;
      if (calmHigh >= 5) badges.add("calm-master");

      const uniqueTones = new Set(all.map((s) => s.tone.toLowerCase()));
      const required = [
        "calm",
        "curious",
        "neutral",
        "empathetic",
        "assertive",
      ];
      if (required.every((t) => uniqueTones.has(t))) badges.add("explorer");

      // Increment daily practice counter and update progress
      await storage.updateUserProgress(userId, {
        totalPractices,
        totalPoints,
        badges: Array.from(badges),
        lastPracticeDate: now,
        dailyPracticeCount: dailyPracticeCount + 1,
        lastPracticeReset: startOfToday,
      });

      // Update streak separately
      const newBest = Math.max(newStreak, streak.best || 0);
      await storage.updateStreak(userId, {
        current: newStreak,
        best: newBest,
        lastCheckin: now,
      });

      // Vocal metrics
      let savedVocalMetrics = null;
      if (parsed.data.vocalMetrics) {
        const v = insertVocalMetricsSchema.parse({
          sessionId: session.id,
          ...parsed.data.vocalMetrics,
        });
        savedVocalMetrics = await storage.createVocalMetrics(v);
      }

      // Calculate improvement metrics
      const previousToneSessions = await storage.getSessionsByTone(
        userId,
        result.tone,
        100,
      );
      // Filter out the newly created session by ID to avoid comparing with itself
      const filteredPreviousSessions = previousToneSessions.filter(
        (s) => s.id !== session.id,
      );
      const toneSessions = [session, ...filteredPreviousSessions];

      let improvement = null;
      if (filteredPreviousSessions.length > 0) {
        const previousSession = filteredPreviousSessions[0];
        const scoreDelta = session.score - previousSession.score;

        const toneScores = toneSessions.map((s) => s.score);
        const maxScore = Math.max(...toneScores);
        const isPR =
          session.score === maxScore &&
          session.score > (previousSession?.score || 0);

        const averageScore = Math.round(
          toneScores.reduce((sum, score) => sum + score, 0) / toneScores.length,
        );

        improvement = {
          scoreDelta,
          isPR,
          averageScore,
          previousScore: previousSession.score,
          previousSession: {
            id: previousSession.id,
            score: previousSession.score,
            tips: previousSession.tips,
            createdAt: previousSession.createdAt,
          },
        };
      }

      // Calculate Peace Points (PP) rewards for this practice session
      // Check if this is truly the first practice by looking at actual session history
      // (more reliable than progress.totalPractices which could be reset)
      const allUserSessions = await storage.getSessions(userId, 999);
      const previousSessions = allUserSessions.filter(
        (s) => s.id !== session.id,
      );
      const isFirstPractice = previousSessions.length === 0;

      // Only award PR bonus if there was a previous session AND current score beats it
      const isPR =
        improvement?.isPR === true && improvement.previousSession !== null;

      const practiceReward = calculatePracticeReward(
        result.score,
        isFirstPractice,
        isPR,
      );

      // Calculate PP for new badges (excluding streak badges)
      const newBadgesList = Array.from(badges).filter(
        (b) => !(progress.badges || []).includes(b),
      );
      const badgeReward = calculateBadgePP(newBadgesList);

      // Total PP earned (base amount)
      let basePPEarned = practiceReward.totalPP + badgeReward.totalPP;
      let fullBreakdown = [
        ...practiceReward.breakdown,
        ...badgeReward.badgeBreakdown,
      ];

      // Check for active Growth Boost
      const activeBoosts = (progress.activeBoosts as any) || {
        growthBoost: { active: false, sessionsRemaining: 0 },
        reflectionGem: { active: false, expiresAt: null },
      };

      let boostMultiplier = 1;
      let boostActive = false;

      if (
        activeBoosts.growthBoost?.active &&
        activeBoosts.growthBoost?.sessionsRemaining > 0
      ) {
        boostMultiplier = 2;
        boostActive = true;

        // Decrement sessions remaining
        activeBoosts.growthBoost.sessionsRemaining -= 1;

        // Deactivate if no sessions left
        if (activeBoosts.growthBoost.sessionsRemaining <= 0) {
          activeBoosts.growthBoost.active = false;
          activeBoosts.growthBoost.sessionsRemaining = 0;
        }

        // Update progress with new boost state
        await storage.updateUserProgress(userId, {
          activeBoosts: activeBoosts as any,
        });
      }

      // Apply boost multiplier
      let totalPPEarned = basePPEarned * boostMultiplier;

      if (boostActive) {
        fullBreakdown.push(
          `Growth Boost: ${basePPEarned} PP × 2 = ${totalPPEarned} PP`,
        );
      }

      // Apply subscription tier PP multiplier
      const tierMultiplier = getPPMultiplier(currentTier);
      if (tierMultiplier > 1.0) {
        const beforeTierMultiplier = totalPPEarned;
        totalPPEarned = Math.round(totalPPEarned * tierMultiplier);
        fullBreakdown.push(
          `${currentTier === "peace_plus" ? "Peace+" : "Pro Mind"} Tier Bonus: ${beforeTierMultiplier} PP × ${tierMultiplier} = ${totalPPEarned} PP`,
        );
      }

      // Award PP to wallet
      let wallet = await storage.getWallet(userId);
      if (!wallet) {
        wallet = await storage.createWallet(userId);
      }

      const newBalance = (wallet.balance || 0) + totalPPEarned;
      await storage.updateWallet(userId, newBalance);

      // Create ledger entry for practice PP
      if (practiceReward.totalPP > 0) {
        await storage.createLedger({
          userId,
          delta: practiceReward.totalPP,
          reason: `Practice session (${result.tone}, score: ${result.score})`,
          refId: session.id,
        });
      }

      // Create ledger entries for badge PP
      if (badgeReward.totalPP > 0) {
        await storage.createLedger({
          userId,
          delta: badgeReward.totalPP,
          reason: `Achievement badges: ${newBadgesList.filter((b) => !["3-day-streak", "week-warrior"].includes(b)).join(", ")}`,
          refId: null,
        });
      }

      res.status(201).json({
        session,
        result,
        newBadges: newBadgesList,
        vocalMetrics: savedVocalMetrics,
        improvement,
        ppEarned: totalPPEarned,
        ppBreakdown: fullBreakdown,
        boostActive,
        boostInfo: boostActive
          ? {
              multiplier: boostMultiplier,
              sessionsRemaining: activeBoosts.growthBoost.sessionsRemaining,
            }
          : null,
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message ?? "Failed to analyze tone" });
    }
  });

  app.get("/api/sessions", async (req, res) => {
    try {
      const userId = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");

      const user = await ensureUserExists(userId);
      if (!user) {
        return res.status(500).json({ error: "Failed to create or find user" });
      }

      const limit = Math.min(
        parseInt(String(req.query.limit ?? "20"), 10) || 20,
        100,
      );
      const sessions = await storage.getSessions(user.id, limit);
      res.json(sessions);
    } catch {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  // Get best sessions (top 5 highest scores)
  app.get("/api/sessions/best", async (req, res) => {
    try {
      const userId = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");

      const user = await ensureUserExists(userId);
      if (!user) {
        return res.status(500).json({ error: "Failed to create or find user" });
      }

      const limit = Math.min(
        parseInt(String(req.query.limit ?? "5"), 10) || 5,
        20,
      );
      const bestSessions = await storage.getBestSessions(user.id, limit);
      res.json(bestSessions);
    } catch (error: any) {
      console.error("Best sessions error:", error);
      res.status(500).json({ error: "Failed to fetch best sessions" });
    }
  });

  // Get favorited sessions
  app.get("/api/sessions/favorites", async (req, res) => {
    try {
      const userId = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");

      const user = await ensureUserExists(userId);
      if (!user) {
        return res.status(500).json({ error: "Failed to create or find user" });
      }

      const limit = Math.min(
        parseInt(String(req.query.limit ?? "20"), 10) || 20,
        100,
      );
      const favoriteSessions = await storage.getFavoriteSessions(
        user.id,
        limit,
      );
      res.json(favoriteSessions);
    } catch (error: any) {
      console.error("Favorite sessions error:", error);
      res.status(500).json({ error: "Failed to fetch favorite sessions" });
    }
  });

  // Toggle favorite status on a session
  app.patch("/api/sessions/:id/favorite", async (req, res) => {
    try {
      const sessionId = z.string().min(1).parse(req.params.id);

      const session = await storage.toggleFavorite(sessionId);
      res.json(session);
    } catch (error: any) {
      console.error("Toggle favorite error:", error);
      res
        .status(500)
        .json({ error: error.message || "Failed to toggle favorite" });
    }
  });

  // Get user progress
  app.get("/api/progress", async (req, res) => {
    try {
      // Disable caching to avoid 304 issues
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
      res.setHeader("Pragma", "no-cache");

      // Ensure the user exists and get the actual user.id
      const user = await ensureUserExists("anonymous");
      if (!user) {
        return res
          .status(500)
          .json({ error: "Failed to create or find anonymous user" });
      }
      const userId = user.id;

      let progress = await storage.getUserProgress(userId);

      if (!progress) {
        progress = await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        });
      }

      // Get user subscription tier
      const userSub = await storage.getSubscription(userId);
      const tier = userSub?.tier || "free";

      // Check and award weekly benefits
      const weeklyBonus = await checkAndAwardWeeklyPTBonus(
        userId,
        tier,
        storage,
      );
      const insightCard = await generateWeeklyInsightCard(
        userId,
        tier,
        storage,
      );

      // Refresh progress if bonus was awarded
      if (weeklyBonus.awarded) {
        progress = (await storage.getUserProgress(userId))!;
      }

      // Fetch streak separately
      let streak = await storage.getStreak(userId);
      if (!streak) {
        streak = await storage.createStreak(userId);
      }

      // Calculate level and progress from total points
      const levelInfo = calculateLevel(progress.totalPoints);
      const unlockedLevelBadges = getUnlockedBadges(levelInfo.level);

      // Merge streak and level info into progress response
      res.json({
        ...progress,
        currentStreak: streak.current,
        bestStreak: streak.best,
        level: levelInfo.level,
        levelProgress: levelInfo.progressToNext,
        nextLevelAt: levelInfo.pointsForNextLevel,
        pointsNeededForNext: levelInfo.pointsNeededForNext,
        unlockedBadges: unlockedLevelBadges.map((b) => b.id),
        weeklyBonusAwarded: weeklyBonus.awarded,
        weeklyInsightCard: insightCard.insightCard,
      });
    } catch (error) {
      console.error("Progress error:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  // Daily check-in endpoint
  app.post("/api/check-in", async (req, res) => {
    try {
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");

      const user = await ensureUserExists(userIdOrUsername);
      if (!user) {
        return res.status(500).json({ error: "Failed to create or find user" });
      }
      const userId = user.id;

      const streakResult = await storage.checkDailyStreak(userId);

      if (!streakResult.isNewStreak) {
        return res.json({
          streak: streakResult,
          ppEarned: 0,
          alreadyCheckedIn: true,
        });
      }

      const reward = calculateStreakReward(
        streakResult.current,
        streakResult.milestone,
      );

      let totalPPEarned = reward.dailyPP;
      const newBadges: string[] = [];

      if (reward.milestone) {
        totalPPEarned += reward.milestone.ppBonus;
        newBadges.push(reward.milestone.badge);
      }

      let wallet = await storage.getWallet(userId);
      if (!wallet) {
        wallet = await storage.createWallet(userId);
      }

      const newBalance = (wallet.balance || 0) + totalPPEarned;
      await storage.updateWallet(userId, newBalance);

      await storage.createLedger({
        userId,
        delta: totalPPEarned,
        reason: `Daily check-in (Day ${streakResult.current})${reward.milestone ? ` + ${reward.milestone.badge} milestone` : ""}`,
        refId: null,
      });

      if (newBadges.length > 0) {
        const progress = await storage.getUserProgress(userId);
        if (progress) {
          const updatedBadges = new Set([
            ...(progress.badges || []),
            ...newBadges,
          ]);
          await storage.updateUserProgress(userId, {
            badges: Array.from(updatedBadges),
          });
        }
      }

      res.json({
        streak: streakResult,
        ppEarned: totalPPEarned,
        milestone: reward.milestone
          ? {
              day: streakResult.milestone,
              badge: reward.milestone.badge,
              bonus: reward.milestone.ppBonus,
            }
          : null,
        newBadges,
        newBalance,
      });
    } catch (error: any) {
      console.error("Check-in error:", error);
      res
        .status(500)
        .json({ error: error.message || "Failed to process check-in" });
    }
  });

  app.post("/api/tts", async (req, res) => {
    try {
      const text = String(req.body?.text ?? "").trim();
      const voice = String(req.body?.voice ?? "nova");
      if (!text) return res.status(400).json({ error: "Text is required" });
      if (text.length > 1000)
        return res.status(400).json({ error: "Text too long (max 1000)" });
      if (!VOICE_WHITELIST.has(voice))
        return res.status(400).json({ error: "Invalid voice" });

      const audioBuffer = await generateSpeech(
        text,
        voice as "nova" | "alloy" | "echo" | "fable" | "onyx" | "shimmer",
      );
      res.set({
        "Content-Type": "audio/mpeg",
        "Content-Length": audioBuffer.length,
      });
      res.status(200).send(audioBuffer);
    } catch (e: any) {
      res.status(500).json({ error: e.message ?? "Failed to generate speech" });
    }
  });

  // Get daily challenge with date-based seeding
  app.get("/api/daily-challenge", async (req, res) => {
    try {
      const { questionBank } = await import("@shared/questionBank");

      // Get today's date in YYYY-MM-DD format (local timezone)
      const now = new Date();
      const dateString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      // Simple seeded random function
      const seedRandom = (seed: string) => {
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
          hash = (hash << 5) - hash + seed.charCodeAt(i);
          hash = hash & hash;
        }
        const x = Math.sin(Math.abs(hash)) * 10000;
        return x - Math.floor(x);
      };

      // Use date as seed to get consistent random for the day
      const randomValue = seedRandom(dateString);
      const questionIndex = Math.floor(randomValue * questionBank.length);

      // Map index to category
      const getCategory = (index: number): string => {
        // Question bank structure (125 total questions, indices 0-124):
        // Workplace: 0-24 (25), Relationships: 25-49 (25), Boundaries: 50-69 (20),
        // Empathy: 70-84 (15), Negotiation: 85-99 (15), Apologies: 100-109 (10),
        // Feedback: 110-117 (8), Needs: 118-124 (7)

        if (index < 25) return "workplace";
        if (index < 50) return "relationships";
        if (index < 70) return "boundaries";
        if (index < 85) return "empathy";
        if (index < 100) return "negotiation";
        if (index < 110) return "apologies";
        if (index < 118) return "feedback";
        if (index < 125) return "needs";

        throw new Error(
          `Invalid question index: ${index}. Question bank has 125 questions (indices 0-124).`,
        );
      };

      const category = getCategory(questionIndex);
      const prompt = questionBank[questionIndex];

      // Calculate next reset (midnight local time)
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      res.json({
        challenge: {
          id: questionIndex,
          type: "daily",
          prompt,
          category,
        },
        nextResetAt: tomorrow.toISOString(),
      });
    } catch (e: any) {
      res
        .status(500)
        .json({ error: e.message ?? "Failed to get daily challenge" });
    }
  });

  // Subscription endpoint
  app.get("/api/subscription", async (req, res) => {
    try {
      const { getTierInfo, canPerformAction } = await import(
        "./lib/subscriptionTiers"
      );
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");

      const user = await ensureUserExists(userIdOrUsername);
      if (!user) {
        return res.status(500).json({ error: "Failed to create or find user" });
      }

      const subscription = await storage.getSubscription(user.id);
      const currentTier = subscription?.tier || "free";
      const tierInfo = getTierInfo(currentTier);

      const progress = await storage.getUserProgress(user.id);

      const now = new Date();
      const lastPracticeReset = progress?.lastPracticeReset
        ? new Date(progress.lastPracticeReset)
        : null;
      const lastGiftReset = progress?.lastGiftReset
        ? new Date(progress.lastGiftReset)
        : null;

      const startOfToday = startOfDay(now);

      let dailyPracticeCount = progress?.dailyPracticeCount || 0;
      let dailyGiftsSent = progress?.dailyGiftsSent || 0;

      if (
        !lastPracticeReset ||
        lastPracticeReset.getTime() < startOfToday.getTime()
      ) {
        dailyPracticeCount = 0;
      }

      if (!lastGiftReset || lastGiftReset.getTime() < startOfToday.getTime()) {
        dailyGiftsSent = 0;
      }

      const practiceCheck = canPerformAction(
        currentTier,
        "practice",
        dailyPracticeCount,
      );
      const giftCheck = canPerformAction(
        currentTier,
        "send_gift",
        dailyGiftsSent,
      );

      res.json({
        tier: currentTier,
        tierName: tierInfo.name,
        price: tierInfo.price,
        dailyPracticeLimit: tierInfo.dailyPracticeLimit,
        dailyGiftLimit: tierInfo.dailyGiftLimit,
        ppMultiplier: tierInfo.ppMultiplier,
        features: tierInfo.features,
        usage: {
          practicesUsedToday: dailyPracticeCount,
          giftsUsedToday: dailyGiftsSent,
          remainingPractices: practiceCheck.remaining,
          remainingGifts: giftCheck.remaining,
        },
      });
    } catch (error: any) {
      console.error("Subscription endpoint error:", error);
      res
        .status(500)
        .json({ error: error.message || "Failed to get subscription info" });
    }
  });

  // Gift endpoints
  app.post("/api/gifts/send", async (req, res) => {
    try {
      const { GIFT_TYPES, isGiftTypeValid, applyGiftEffect } = await import(
        "./lib/giftEffects"
      );
      const { canPerformAction } = await import("./lib/subscriptionTiers");
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");

      const schema = z.object({
        receiverUsername: z.string().min(1),
        giftKind: z.string().min(1),
        message: z.string().optional(),
      });

      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({ error: "Invalid request", details: parsed.error.errors });
      }

      const { receiverUsername, giftKind, message } = parsed.data;

      if (!isGiftTypeValid(giftKind)) {
        return res.status(400).json({ error: "Invalid gift type" });
      }

      const giftType = GIFT_TYPES[giftKind as keyof typeof GIFT_TYPES];

      // Ensure sender exists
      const sender = await ensureUserExists(userIdOrUsername);

      // Get sender's subscription tier
      const subscription = await storage.getSubscription(sender.id);
      const currentTier = subscription?.tier || "free";

      // Get sender's progress to check daily gift limit
      const senderProgress = await storage.getUserProgress(sender.id);
      if (!senderProgress) {
        return res.status(500).json({ error: "Failed to get user progress" });
      }

      // Check if daily gift counter needs reset
      const now = new Date();
      const startOfToday = startOfDay(now);
      const lastGiftReset = senderProgress.lastGiftReset
        ? new Date(senderProgress.lastGiftReset)
        : null;

      let dailyGiftsSent = senderProgress.dailyGiftsSent || 0;

      if (!lastGiftReset || lastGiftReset.getTime() < startOfToday.getTime()) {
        dailyGiftsSent = 0;
      }

      // Check gift limit before processing
      const giftCheck = canPerformAction(
        currentTier,
        "send_gift",
        dailyGiftsSent,
      );

      if (!giftCheck.allowed) {
        return res.status(403).json({
          error: "Daily gift limit reached",
          limit: giftCheck.limit,
          currentTier,
          upgradeRequired: true,
        });
      }

      // Get receiver by username
      let receiver = await storage.getUserByUsername(receiverUsername);
      if (!receiver) {
        return res.status(404).json({ error: "Receiver not found" });
      }

      // Check if sender has enough PP
      let senderWallet = await storage.getWallet(sender.id);
      if (!senderWallet) {
        senderWallet = await storage.createWallet(sender.id);
      }

      if ((senderWallet.balance || 0) < giftType.costPP) {
        return res.status(400).json({
          error: "Insufficient PP",
          required: giftType.costPP,
          current: senderWallet.balance || 0,
        });
      }

      // Increment daily gift counter
      await storage.updateUserProgress(sender.id, {
        dailyGiftsSent: dailyGiftsSent + 1,
        lastGiftReset: startOfToday,
      });

      // Deduct PP from sender
      const newSenderBalance = (senderWallet.balance || 0) - giftType.costPP;
      await storage.updateWallet(sender.id, newSenderBalance);

      // Create ledger entry for sender
      await storage.createLedger({
        userId: sender.id,
        delta: -giftType.costPP,
        reason: `Gift Sent: ${giftType.name}`,
        refId: null,
      });

      // Apply gift effect to receiver
      const effect = await applyGiftEffect(
        giftKind as any,
        receiver.id,
        storage,
      );

      // Create gift record
      const gift = await storage.createGift({
        senderId: sender.id,
        receiverId: receiver.id,
        kind: giftKind,
        message: message || null,
        costPP: giftType.costPP,
        contextTag: null,
      });

      res.json({
        success: true,
        gift,
        effect,
        senderBalance: newSenderBalance,
      });
    } catch (error: any) {
      console.error("Gift send error:", error);
      res.status(500).json({ error: error.message || "Failed to send gift" });
    }
  });

  app.get("/api/gifts/received", async (req, res) => {
    try {
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");
      const user = await ensureUserExists(userIdOrUsername);

      const gifts = await storage.getGiftsReceived(user.id);
      res.json({ gifts });
    } catch (error: any) {
      console.error("Get gifts received error:", error);
      res.status(500).json({ error: error.message || "Failed to get gifts" });
    }
  });

  app.get("/api/gifts/sent", async (req, res) => {
    try {
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");
      const user = await ensureUserExists(userIdOrUsername);

      const gifts = await storage.getGiftsSent(user.id);
      res.json({ gifts });
    } catch (error: any) {
      console.error("Get gifts sent error:", error);
      res.status(500).json({ error: error.message || "Failed to get gifts" });
    }
  });

  app.get("/api/gifts/available", async (req, res) => {
    try {
      const allGifts = getAllGifts();
      const giftsByTier = getGiftsByTier();

      res.json({
        all: allGifts,
        byTier: giftsByTier,
      });
    } catch (error: any) {
      console.error("Get available gifts error:", error);
      res
        .status(500)
        .json({ error: error.message || "Failed to get available gifts" });
    }
  });

  // Daily reset endpoint (internal use - can be called by cron job)
  app.post("/api/reset-daily-limits", async (req, res) => {
    try {
      // This endpoint could be protected by an API key in production
      // For now, we'll allow it for testing purposes

      // Note: This implementation resets counters on-demand for all users
      // In production, you'd want to either:
      // 1. Call this from a cron job daily at midnight
      // 2. Or implement automatic reset check in the endpoints (which we already do)

      // Since we're already doing automatic resets in the endpoints,
      // this endpoint is mainly for manual testing or forced resets

      res.json({
        message:
          "Daily limits are reset automatically per user when they interact with the app. This endpoint is not necessary in the current implementation.",
        info: "Counters reset automatically when users make requests after midnight.",
      });
    } catch (error: any) {
      console.error("Reset daily limits error:", error);
      res
        .status(500)
        .json({ error: error.message || "Failed to reset limits" });
    }
  });

  // Peace Tokens (PT) API endpoints
  app.get("/api/pt/balance", async (req, res) => {
    try {
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");
      const user = await ensureUserExists(userIdOrUsername);

      const balance = await storage.getPTBalance(user.id);
      res.json({ peaceTokens: balance });
    } catch (error: any) {
      console.error("Get PT balance error:", error);
      res
        .status(500)
        .json({ error: error.message || "Failed to get PT balance" });
    }
  });

  app.get("/api/pt/packages", async (req, res) => {
    try {
      res.json(PT_PACKAGES);
    } catch (error: any) {
      console.error("Get PT packages error:", error);
      res
        .status(500)
        .json({ error: error.message || "Failed to get PT packages" });
    }
  });

  app.get("/api/pt/transactions", async (req, res) => {
    try {
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");
      const user = await ensureUserExists(userIdOrUsername);

      const limit = parseInt(req.query.limit as string) || 50;
      const transactions = await storage.getPTTransactions(user.id, limit);
      res.json({ transactions });
    } catch (error: any) {
      console.error("Get PT transactions error:", error);
      res
        .status(500)
        .json({ error: error.message || "Failed to get PT transactions" });
    }
  });

  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");
      const user = await ensureUserExists(userIdOrUsername);

      const { packageId } = req.body;

      if (!packageId || !(packageId in PT_PACKAGES)) {
        return res.status(400).json({ error: "Invalid package ID" });
      }

      const pkg = PT_PACKAGES[packageId as keyof typeof PT_PACKAGES];

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(pkg.price * 100),
        currency: "usd",
        metadata: {
          packageId,
          userId: user.id,
          username: user.username || "anonymous",
        },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Create payment intent error:", error);
      res
        .status(500)
        .json({ error: "Error creating payment intent: " + error.message });
    }
  });

  app.post("/api/pt/purchase", async (req, res) => {
    try {
      const userIdOrUsername = z
        .string()
        .min(1)
        .parse(req.header("x-user-id") ?? "anonymous");
      const user = await ensureUserExists(userIdOrUsername);

      const { paymentIntentId } = req.body;

      if (!paymentIntentId) {
        return res.status(400).json({ error: "Missing payment intent ID" });
      }

      const alreadyProcessed =
        await storage.checkPaymentIntentProcessed(paymentIntentId);
      if (alreadyProcessed) {
        return res.status(400).json({ error: "Payment already processed" });
      }

      const paymentIntent =
        await stripe.paymentIntents.retrieve(paymentIntentId);

      if (paymentIntent.status !== "succeeded") {
        return res.status(400).json({ error: "Payment not completed" });
      }

      const packageId = paymentIntent.metadata.packageId;
      const paymentUserId = paymentIntent.metadata.userId;

      if (paymentUserId !== user.id) {
        return res.status(403).json({ error: "Payment user mismatch" });
      }

      if (!packageId || !(packageId in PT_PACKAGES)) {
        return res.status(400).json({ error: "Invalid package in payment" });
      }

      const pkg = PT_PACKAGES[packageId as keyof typeof PT_PACKAGES];
      const totalPT = calculatePTBonus(pkg.pt, pkg.bonus);

      await storage.addPT(
        user.id,
        totalPT,
        `Purchased ${packageId}`,
        "purchase",
        paymentIntentId,
      );

      const newBalance = await storage.getPTBalance(user.id);

      res.json({
        success: true,
        ptAdded: totalPT,
        newBalance,
        package: {
          id: packageId,
          basePT: pkg.pt,
          bonusPT: totalPT - pkg.pt,
          totalPT,
        },
      });
    } catch (error: any) {
      console.error("PT purchase error:", error);
      res.status(500).json({ error: error.message || "Failed to purchase PT" });
    }
  });
}
