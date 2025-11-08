import {
  type User,
  type InsertUser,
  type Session,
  type InsertSession,
  type UserProgress,
  type InsertUserProgress,
  type VocalMetrics,
  type InsertVocalMetrics,
  type Wallet,
  type InsertWallet,
  type Ledger,
  type InsertLedger,
  type Streak,
  type InsertStreak,
  type Challenge,
  type InsertChallenge,
  type Submission,
  type InsertSubmission,
  type Gift,
  type InsertGift,
  type Circle,
  type InsertCircle,
  type CircleMember,
  type InsertCircleMember,
  type Subscription,
  type InsertSubscription,
  type PTLedger,
  type InsertPTLedger,
  users,
  sessions,
  userProgress as userProgressTable,
  vocalMetrics as vocalMetricsTable,
  wallets,
  ledgers,
  streaks,
  challenges,
  submissions,
  gifts,
  circles,
  circleMembers,
  subscriptions,
  ptLedger,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc, or, and } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Session methods
  createSession(session: InsertSession): Promise<Session>;
  getSessions(userId?: string, limit?: number): Promise<Session[]>;
  getSessionById(id: string): Promise<Session | undefined>;
  getBestSessions(userId: string, limit?: number): Promise<Session[]>;
  getFavoriteSessions(userId: string, limit?: number): Promise<Session[]>;
  toggleFavorite(sessionId: string): Promise<Session>;
  getSessionsByTone(
    userId: string,
    tone: string,
    limit?: number,
  ): Promise<Session[]>;

  // User progress methods
  getUserProgress(userId: string): Promise<UserProgress | undefined>;
  updateUserProgress(
    userId: string,
    progress: Partial<UserProgress>,
  ): Promise<UserProgress>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;

  // Vocal metrics methods
  createVocalMetrics(metrics: InsertVocalMetrics): Promise<VocalMetrics>;
  getVocalMetricsBySession(
    sessionId: string,
  ): Promise<VocalMetrics | undefined>;

  // Wallet methods
  getWallet(userId: string): Promise<Wallet | undefined>;
  createWallet(userId: string): Promise<Wallet>;
  updateWallet(userId: string, balance: number): Promise<Wallet>;

  // Ledger methods
  createLedger(entry: InsertLedger): Promise<Ledger>;
  getLedgerHistory(userId: string, limit?: number): Promise<Ledger[]>;

  // Streak methods
  getStreak(userId: string): Promise<Streak | undefined>;
  updateStreak(userId: string, updates: Partial<InsertStreak>): Promise<Streak>;
  createStreak(userId: string): Promise<Streak>;
  checkDailyStreak(userId: string): Promise<{
    current: number;
    best: number;
    isNewStreak: boolean;
    milestone: number | null;
  }>;

  // Challenge methods
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  getChallenge(id: string): Promise<Challenge | undefined>;
  getChallenges(limit?: number): Promise<Challenge[]>;

  // Submission methods
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  getSubmissions(userId: string, limit?: number): Promise<Submission[]>;

  // Gift methods
  createGift(gift: InsertGift): Promise<Gift>;
  getGiftsSent(userId: string): Promise<Gift[]>;
  getGiftsReceived(userId: string): Promise<Gift[]>;

  // Circle methods
  createCircle(circle: InsertCircle): Promise<Circle>;
  getCircle(id: string): Promise<Circle | undefined>;
  getUserCircles(userId: string): Promise<Circle[]>;

  // CircleMember methods
  addCircleMember(circleId: string, userId: string): Promise<CircleMember>;
  getCircleMembers(circleId: string): Promise<CircleMember[]>;

  // Subscription methods
  getSubscription(userId: string): Promise<Subscription | undefined>;
  updateSubscription(
    userId: string,
    updates: Partial<InsertSubscription>,
  ): Promise<Subscription>;

  // PT wallet management
  getPTBalance(userId: string): Promise<number>;
  addPT(
    userId: string,
    amount: number,
    reason: string,
    transactionType: string,
    paymentIntentId?: string,
  ): Promise<void>;
  spendPT(userId: string, amount: number, reason: string): Promise<boolean>;
  getPTTransactions(userId: string, limit?: number): Promise<PTLedger[]>;
  checkPaymentIntentProcessed(paymentIntentId: string): Promise<boolean>;
}

// Database storage implementation using PostgreSQL
export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db
      .insert(sessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async getSessions(userId?: string, limit: number = 20): Promise<Session[]> {
    if (userId) {
      return await db
        .select()
        .from(sessions)
        .where(eq(sessions.userId, userId))
        .orderBy(desc(sessions.createdAt))
        .limit(limit);
    }

    return await db
      .select()
      .from(sessions)
      .orderBy(desc(sessions.createdAt))
      .limit(limit);
  }

  async getSessionById(id: string): Promise<Session | undefined> {
    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, id));
    return session || undefined;
  }

  async getBestSessions(userId: string, limit: number = 5): Promise<Session[]> {
    return await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(desc(sessions.score))
      .limit(limit);
  }

  async getFavoriteSessions(
    userId: string,
    limit: number = 20,
  ): Promise<Session[]> {
    return await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.userId, userId), eq(sessions.isFavorite, true)))
      .orderBy(desc(sessions.createdAt))
      .limit(limit);
  }

  async toggleFavorite(sessionId: string): Promise<Session> {
    const session = await this.getSessionById(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    const [updated] = await db
      .update(sessions)
      .set({ isFavorite: !session.isFavorite })
      .where(eq(sessions.id, sessionId))
      .returning();

    return updated;
  }

  async getSessionsByTone(
    userId: string,
    tone: string,
    limit: number = 10,
  ): Promise<Session[]> {
    return await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.userId, userId), eq(sessions.tone, tone)))
      .orderBy(desc(sessions.createdAt))
      .limit(limit);
  }

  async getUserProgress(userId: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgressTable)
      .where(eq(userProgressTable.userId, userId));
    return progress || undefined;
  }

  async createUserProgress(
    insertProgress: InsertUserProgress,
  ): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgressTable)
      .values(insertProgress)
      .returning();
    return progress;
  }

  async updateUserProgress(
    userId: string,
    updates: Partial<UserProgress>,
  ): Promise<UserProgress> {
    let progress = await this.getUserProgress(userId);

    if (!progress) {
      progress = await this.createUserProgress({
        userId,
        totalPractices: 0,
        totalPoints: 0,
        badges: [],
        lastPracticeDate: null,
      });
    }

    const [updated] = await db
      .update(userProgressTable)
      .set(updates)
      .where(eq(userProgressTable.userId, userId))
      .returning();

    return updated;
  }

  async createVocalMetrics(metrics: InsertVocalMetrics): Promise<VocalMetrics> {
    const [vocalMetric] = await db
      .insert(vocalMetricsTable)
      .values(metrics)
      .returning();
    return vocalMetric;
  }

  async getVocalMetricsBySession(
    sessionId: string,
  ): Promise<VocalMetrics | undefined> {
    const [metrics] = await db
      .select()
      .from(vocalMetricsTable)
      .where(eq(vocalMetricsTable.sessionId, sessionId));
    return metrics || undefined;
  }

  // Wallet methods
  async getWallet(userId: string): Promise<Wallet | undefined> {
    const [wallet] = await db
      .select()
      .from(wallets)
      .where(eq(wallets.userId, userId));
    return wallet || undefined;
  }

  async createWallet(userId: string): Promise<Wallet> {
    const [wallet] = await db
      .insert(wallets)
      .values({ userId, balance: 0 })
      .returning();
    return wallet;
  }

  async updateWallet(userId: string, balance: number): Promise<Wallet> {
    let wallet = await this.getWallet(userId);

    if (!wallet) {
      wallet = await this.createWallet(userId);
    }

    const [updated] = await db
      .update(wallets)
      .set({ balance })
      .where(eq(wallets.userId, userId))
      .returning();

    return updated;
  }

  // Ledger methods
  async createLedger(entry: InsertLedger): Promise<Ledger> {
    const [ledger] = await db.insert(ledgers).values(entry).returning();
    return ledger;
  }

  async getLedgerHistory(
    userId: string,
    limit: number = 50,
  ): Promise<Ledger[]> {
    return await db
      .select()
      .from(ledgers)
      .where(eq(ledgers.userId, userId))
      .orderBy(desc(ledgers.createdAt))
      .limit(limit);
  }

  // Streak methods
  async getStreak(userId: string): Promise<Streak | undefined> {
    const [streak] = await db
      .select()
      .from(streaks)
      .where(eq(streaks.userId, userId));
    return streak || undefined;
  }

  async createStreak(userId: string): Promise<Streak> {
    const [streak] = await db
      .insert(streaks)
      .values({
        userId,
        current: 0,
        best: 0,
        lastCheckin: null,
      })
      .returning();
    return streak;
  }

  async updateStreak(
    userId: string,
    updates: Partial<InsertStreak>,
  ): Promise<Streak> {
    let streak = await this.getStreak(userId);

    if (!streak) {
      streak = await this.createStreak(userId);
    }

    const [updated] = await db
      .update(streaks)
      .set(updates)
      .where(eq(streaks.userId, userId))
      .returning();

    return updated;
  }

  async checkDailyStreak(userId: string): Promise<{
    current: number;
    best: number;
    isNewStreak: boolean;
    milestone: number | null;
  }> {
    let streak = await this.getStreak(userId);

    if (!streak) {
      streak = await this.createStreak(userId);
    }

    const now = new Date();
    const startOfToday = (d: Date) =>
      new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const today = startOfToday(now);

    const lastCheckin = streak.lastCheckin
      ? startOfToday(new Date(streak.lastCheckin))
      : null;

    let newCurrent: number;
    let isNewStreak = false;
    let milestone: number | null = null;

    if (!lastCheckin) {
      newCurrent = 1;
      isNewStreak = true;
    } else {
      const daysDiff = Math.floor(
        (today.getTime() - lastCheckin.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysDiff === 0) {
        newCurrent = streak.current || 1;
      } else if (daysDiff === 1) {
        newCurrent = (streak.current || 0) + 1;
        isNewStreak = true;
      } else {
        newCurrent = 1;
        isNewStreak = true;
      }
    }

    const newBest = Math.max(newCurrent, streak.best || 0);

    const milestones = [3, 7, 30, 100];
    if (isNewStreak) {
      for (const m of milestones) {
        if (newCurrent === m) {
          milestone = m;
          break;
        }
      }
    }

    await db
      .update(streaks)
      .set({
        current: newCurrent,
        best: newBest,
        lastCheckin: now,
      })
      .where(eq(streaks.userId, userId));

    return {
      current: newCurrent,
      best: newBest,
      isNewStreak,
      milestone,
    };
  }

  // Challenge methods
  async createChallenge(challenge: InsertChallenge): Promise<Challenge> {
    const [created] = await db.insert(challenges).values(challenge).returning();
    return created;
  }

  async getChallenge(id: string): Promise<Challenge | undefined> {
    const [challenge] = await db
      .select()
      .from(challenges)
      .where(eq(challenges.id, id));
    return challenge || undefined;
  }

  async getChallenges(limit: number = 20): Promise<Challenge[]> {
    return await db
      .select()
      .from(challenges)
      .orderBy(desc(challenges.createdAt))
      .limit(limit);
  }

  // Submission methods
  async createSubmission(submission: InsertSubmission): Promise<Submission> {
    const [created] = await db
      .insert(submissions)
      .values(submission)
      .returning();
    return created;
  }

  async getSubmissions(
    userId: string,
    limit: number = 20,
  ): Promise<Submission[]> {
    return await db
      .select()
      .from(submissions)
      .where(eq(submissions.userId, userId))
      .orderBy(desc(submissions.createdAt))
      .limit(limit);
  }

  // Gift methods
  async createGift(gift: InsertGift): Promise<Gift> {
    const [created] = await db.insert(gifts).values(gift).returning();
    return created;
  }

  async getGiftsSent(userId: string): Promise<Gift[]> {
    return await db
      .select()
      .from(gifts)
      .where(eq(gifts.senderId, userId))
      .orderBy(desc(gifts.createdAt));
  }

  async getGiftsReceived(userId: string): Promise<Gift[]> {
    return await db
      .select()
      .from(gifts)
      .where(eq(gifts.receiverId, userId))
      .orderBy(desc(gifts.createdAt));
  }

  // Circle methods
  async createCircle(circle: InsertCircle): Promise<Circle> {
    const [created] = await db.insert(circles).values(circle).returning();
    return created;
  }

  async getCircle(id: string): Promise<Circle | undefined> {
    const [circle] = await db.select().from(circles).where(eq(circles.id, id));
    return circle || undefined;
  }

  async getUserCircles(userId: string): Promise<Circle[]> {
    const memberCircles = await db
      .select({ circle: circles })
      .from(circleMembers)
      .where(eq(circleMembers.userId, userId))
      .innerJoin(circles, eq(circleMembers.circleId, circles.id));

    return memberCircles.map((mc) => mc.circle);
  }

  // CircleMember methods
  async addCircleMember(
    circleId: string,
    userId: string,
  ): Promise<CircleMember> {
    const [member] = await db
      .insert(circleMembers)
      .values({ circleId, userId })
      .returning();
    return member;
  }

  async getCircleMembers(circleId: string): Promise<CircleMember[]> {
    return await db
      .select()
      .from(circleMembers)
      .where(eq(circleMembers.circleId, circleId));
  }

  // Subscription methods
  async getSubscription(userId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));
    return subscription || undefined;
  }

  async updateSubscription(
    userId: string,
    updates: Partial<InsertSubscription>,
  ): Promise<Subscription> {
    const existing = await this.getSubscription(userId);

    if (!existing) {
      const [created] = await db
        .insert(subscriptions)
        .values({
          userId,
          tier: updates.tier || "free",
          status: updates.status || "inactive",
          stripeSubId: updates.stripeSubId || null,
        })
        .returning();
      return created;
    }

    const [updated] = await db
      .update(subscriptions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(subscriptions.userId, userId))
      .returning();

    return updated;
  }

  // PT wallet management methods
  async getPTBalance(userId: string): Promise<number> {
    const progress = await this.getUserProgress(userId);
    if (!progress) {
      return 0;
    }
    return progress.peaceTokens || 0;
  }

  async addPT(
    userId: string,
    amount: number,
    reason: string,
    transactionType: string,
    paymentIntentId?: string,
  ): Promise<void> {
    await db.transaction(async (tx) => {
      const [progress] = await tx
        .select()
        .from(userProgressTable)
        .where(eq(userProgressTable.userId, userId))
        .for("update");

      if (!progress) {
        await tx.insert(userProgressTable).values({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
          peaceTokens: amount,
        });
      } else {
        const currentBalance = progress.peaceTokens || 0;

        await tx
          .update(userProgressTable)
          .set({ peaceTokens: currentBalance + amount })
          .where(eq(userProgressTable.userId, userId));
      }

      await tx.insert(ptLedger).values({
        userId,
        amount,
        reason,
        transactionType,
        paymentIntentId: paymentIntentId || null,
      });
    });
  }

  async spendPT(
    userId: string,
    amount: number,
    reason: string,
  ): Promise<boolean> {
    return await db.transaction(async (tx) => {
      const [progress] = await tx
        .select()
        .from(userProgressTable)
        .where(eq(userProgressTable.userId, userId))
        .for("update");

      const currentBalance = progress?.peaceTokens || 0;

      if (currentBalance < amount) {
        return false;
      }

      await tx
        .update(userProgressTable)
        .set({ peaceTokens: currentBalance - amount })
        .where(eq(userProgressTable.userId, userId));

      await tx.insert(ptLedger).values({
        userId,
        amount: -amount,
        reason,
        transactionType: "spend",
      });

      return true;
    });
  }

  async getPTTransactions(
    userId: string,
    limit: number = 50,
  ): Promise<PTLedger[]> {
    return await db
      .select()
      .from(ptLedger)
      .where(eq(ptLedger.userId, userId))
      .orderBy(desc(ptLedger.createdAt))
      .limit(limit);
  }

  async checkPaymentIntentProcessed(
    paymentIntentId: string,
  ): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(ptLedger)
      .where(eq(ptLedger.paymentIntentId, paymentIntentId))
      .limit(1);
    return !!existing;
  }
}

export const storage = new DatabaseStorage();
