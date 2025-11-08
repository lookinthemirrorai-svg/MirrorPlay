import { 
  type User, 
  type InsertUser,
  type Session,
  type InsertSession,
  type UserProgress,
  type InsertUserProgress,
  type VocalMetrics,
  type InsertVocalMetrics,
  users,
  sessions,
  userProgress as userProgressTable,
  vocalMetrics as vocalMetricsTable,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Session methods
  createSession(session: InsertSession): Promise<Session>;
  getSessions(userId?: string, limit?: number): Promise<Session[]>;
  getSessionById(id: string): Promise<Session | undefined>;
  
  // User progress methods
  getUserProgress(userId: string): Promise<UserProgress | undefined>;
  updateUserProgress(userId: string, progress: Partial<UserProgress>): Promise<UserProgress>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  
  // Vocal metrics methods
  createVocalMetrics(metrics: InsertVocalMetrics): Promise<VocalMetrics>;
  getVocalMetricsBySession(sessionId: string): Promise<VocalMetrics | undefined>;
}

// Database storage implementation using PostgreSQL
export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db.insert(sessions).values(insertSession).returning();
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
    const [session] = await db.select().from(sessions).where(eq(sessions.id, id));
    return session || undefined;
  }

  async getUserProgress(userId: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgressTable)
      .where(eq(userProgressTable.userId, userId));
    return progress || undefined;
  }

  async createUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgressTable)
      .values(insertProgress)
      .returning();
    return progress;
  }

  async updateUserProgress(userId: string, updates: Partial<UserProgress>): Promise<UserProgress> {
    let progress = await this.getUserProgress(userId);
    
    if (!progress) {
      progress = await this.createUserProgress({ 
        userId,
        currentStreak: 0,
        totalPractices: 0,
        totalPoints: 0,
        badges: [],
        lastPracticeDate: null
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

  async getVocalMetricsBySession(sessionId: string): Promise<VocalMetrics | undefined> {
    const [metrics] = await db
      .select()
      .from(vocalMetricsTable)
      .where(eq(vocalMetricsTable.sessionId, sessionId));
    return metrics || undefined;
  }
}

export const storage = new DatabaseStorage();
