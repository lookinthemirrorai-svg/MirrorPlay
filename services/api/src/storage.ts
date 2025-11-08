import {
  type User,
  type InsertUser,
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
  users,
  wallets,
  ledgers,
  streaks,
  challenges,
  submissions,
  gifts,
} from "../../../shared/schema.js";
import { db } from "./db.js";
import { eq, desc, or } from "drizzle-orm";

export class Storage {
  // User methods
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

  async ensureUserExists(userIdOrUsername: string): Promise<User> {
    // First, try to find by ID
    let user = await this.getUser(userIdOrUsername);

    if (!user) {
      // If not found by ID, try by username
      user = await this.getUserByUsername(userIdOrUsername);
    }

    if (!user) {
      // Create user if not found
      user = await this.createUser({
        username: userIdOrUsername,
        email: null,
        password: null,
        handle: null,
      });
    }

    return user;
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
}

export const storage = new Storage();
