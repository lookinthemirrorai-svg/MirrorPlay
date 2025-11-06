import { 
  type User, 
  type InsertUser,
  type Session,
  type InsertSession,
  type UserProgress,
  type InsertUserProgress
} from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private sessions: Map<string, Session>;
  private userProgress: Map<string, UserProgress>;

  constructor() {
    this.users = new Map();
    this.sessions = new Map();
    this.userProgress = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = {
      id,
      userId: insertSession.userId ?? null,
      text: insertSession.text,
      tone: insertSession.tone,
      score: insertSession.score,
      tips: insertSession.tips ?? null,
      createdAt: new Date(),
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSessions(userId?: string, limit: number = 20): Promise<Session[]> {
    let sessions = Array.from(this.sessions.values());
    
    if (userId) {
      sessions = sessions.filter(s => s.userId === userId);
    }
    
    return sessions
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getSessionById(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async getUserProgress(userId: string): Promise<UserProgress | undefined> {
    return this.userProgress.get(userId);
  }

  async createUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const id = randomUUID();
    const progress: UserProgress = {
      id,
      userId: insertProgress.userId ?? null,
      currentStreak: insertProgress.currentStreak ?? 0,
      totalPractices: insertProgress.totalPractices ?? 0,
      totalPoints: insertProgress.totalPoints ?? 0,
      badges: insertProgress.badges ?? [],
      lastPracticeDate: insertProgress.lastPracticeDate ?? null,
    };
    
    const userId = insertProgress.userId ?? null;
    if (userId) {
      this.userProgress.set(userId, progress);
    }
    
    return progress;
  }

  async updateUserProgress(userId: string, updates: Partial<UserProgress>): Promise<UserProgress> {
    let progress = this.userProgress.get(userId);
    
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
    
    const updated: UserProgress = {
      ...progress,
      ...updates,
    };
    
    this.userProgress.set(userId, updated);
    return updated;
  }
}

export const storage = new MemStorage();
