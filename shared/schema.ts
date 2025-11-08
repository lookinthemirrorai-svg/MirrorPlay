import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  integer,
  timestamp,
  real,
  index,
  json,
  unique,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Unified Users table - supports both web and mobile auth
export const users = pgTable("users", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  username: text("username").unique(),
  password: text("password"),
  email: text("email").unique(),
  handle: text("handle").unique(),
  role: text("role").notNull().default("free"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const profiles = pgTable("profiles", {
  userId: varchar("user_id")
    .primaryKey()
    .notNull()
    .references(() => users.id),
  avatar: text("avatar"),
  timezone: text("timezone"),
});

export const wallets = pgTable("wallets", {
  userId: varchar("user_id")
    .primaryKey()
    .notNull()
    .references(() => users.id),
  balance: integer("balance").notNull().default(0),
});

export const ledgers = pgTable("ledgers", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id),
  delta: integer("delta").notNull(),
  reason: text("reason").notNull(),
  refId: text("ref_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const streaks = pgTable("streaks", {
  userId: varchar("user_id")
    .primaryKey()
    .notNull()
    .references(() => users.id),
  current: integer("current").notNull().default(0),
  best: integer("best").notNull().default(0),
  lastCheckin: timestamp("last_checkin"),
});

export const challenges = pgTable("challenges", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  prompt: text("prompt").notNull(),
  rubricId: text("rubric_id"),
  seasonId: text("season_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const submissions = pgTable("submissions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id),
  challengeId: varchar("challenge_id")
    .notNull()
    .references(() => challenges.id),
  mode: text("mode").notNull(),
  calm: integer("calm").notNull().default(0),
  empathy: integer("empathy").notNull().default(0),
  deltaCalm: integer("delta_calm").notNull().default(0),
  deltaEmpathy: integer("delta_empathy").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const gifts = pgTable("gifts", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id")
    .notNull()
    .references(() => users.id),
  receiverId: varchar("receiver_id")
    .notNull()
    .references(() => users.id),
  kind: text("kind").notNull(),
  message: text("message"),
  costPP: integer("cost_pp").notNull(),
  contextTag: text("context_tag"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const circles = pgTable("circles", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  ownerId: varchar("owner_id")
    .notNull()
    .references(() => users.id),
});

export const circleMembers = pgTable(
  "circle_members",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    circleId: varchar("circle_id")
      .notNull()
      .references(() => circles.id),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id),
  },
  (table) => ({
    uniqueCircleUser: unique().on(table.circleId, table.userId),
  }),
);

export const leaderboards = pgTable("leaderboards", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  weekStart: timestamp("week_start").notNull(),
  metric: text("metric").notNull(),
  rankData: json("rank_data").notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id),
  stripeSubId: text("stripe_sub_id"),
  tier: text("tier").notNull().default("free"),
  status: text("status").notNull().default("inactive"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Voice coaching tables (existing)
export const sessions = pgTable("sessions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id),
  prompt: text("prompt"),
  text: text("text").notNull(),
  tone: text("tone").notNull(),
  score: integer("score").notNull(),
  tips: text("tips").array(),
  exampleResponses: text("example_responses").array().default([]),
  isFavorite: boolean("is_favorite").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userProgress = pgTable("user_progress", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id),
  totalPractices: integer("total_practices").default(0).notNull(),
  totalPoints: integer("total_points").default(0).notNull(),
  badges: text("badges").array().default([]).notNull(),
  lastPracticeDate: timestamp("last_practice_date"),
  activeBoosts: json("active_boosts").default({
    growthBoost: { active: false, sessionsRemaining: 0 },
    reflectionGem: { active: false, expiresAt: null },
  }),
  dailyPracticeCount: integer("daily_practice_count").default(0).notNull(),
  lastPracticeReset: timestamp("last_practice_reset"),
  dailyGiftsSent: integer("daily_gifts_sent").default(0).notNull(),
  lastGiftReset: timestamp("last_gift_reset"),
  peaceTokens: integer("peace_tokens").default(0).notNull(),
  lastWeeklyBonusDate: timestamp("last_weekly_bonus_date"),
  weeklyInsightCard: json("weekly_insight_card"),
  lastInsightCardDate: timestamp("last_insight_card_date"),
});

export const vocalMetrics = pgTable(
  "vocal_metrics",
  {
    id: varchar("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    sessionId: varchar("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    avgPitch: real("avg_pitch").notNull(),
    minPitch: real("min_pitch"),
    maxPitch: real("max_pitch"),
    pitchVariance: real("pitch_variance"),
    avgVolume: real("avg_volume").notNull(),
    minVolume: real("min_volume"),
    maxVolume: real("max_volume"),
    speakingRate: real("speaking_rate").notNull(),
    deviceInfo: text("device_info"),
    confidenceScore: real("confidence_score"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    sessionIdIdx: index("vocal_metrics_session_id_idx").on(table.sessionId),
  }),
);

export const ptLedger = pgTable("pt_ledger", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: varchar("user_id")
    .notNull()
    .references(() => users.id),
  amount: integer("amount").notNull(),
  reason: text("reason").notNull(),
  transactionType: text("transaction_type").notNull(),
  paymentIntentId: text("payment_intent_id").unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertProfileSchema = createInsertSchema(profiles);

export const insertWalletSchema = createInsertSchema(wallets);

export const insertLedgerSchema = createInsertSchema(ledgers).omit({
  id: true,
  createdAt: true,
});

export const insertStreakSchema = createInsertSchema(streaks);

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
  createdAt: true,
});

export const insertSubmissionSchema = createInsertSchema(submissions).omit({
  id: true,
  createdAt: true,
});

export const insertGiftSchema = createInsertSchema(gifts).omit({
  id: true,
  createdAt: true,
});

export const insertCircleSchema = createInsertSchema(circles).omit({
  id: true,
});

export const insertCircleMemberSchema = createInsertSchema(circleMembers).omit({
  id: true,
});

export const insertLeaderboardSchema = createInsertSchema(leaderboards).omit({
  id: true,
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  updatedAt: true,
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
});

export const insertVocalMetricsSchema = createInsertSchema(vocalMetrics).omit({
  id: true,
  createdAt: true,
});

export const insertPTLedgerSchema = createInsertSchema(ptLedger).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type Wallet = typeof wallets.$inferSelect;
export type InsertWallet = z.infer<typeof insertWalletSchema>;

export type Ledger = typeof ledgers.$inferSelect;
export type InsertLedger = z.infer<typeof insertLedgerSchema>;

export type Streak = typeof streaks.$inferSelect;
export type InsertStreak = z.infer<typeof insertStreakSchema>;

export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;

export type Submission = typeof submissions.$inferSelect;
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;

export type Gift = typeof gifts.$inferSelect;
export type InsertGift = z.infer<typeof insertGiftSchema>;

export type Circle = typeof circles.$inferSelect;
export type InsertCircle = z.infer<typeof insertCircleSchema>;

export type CircleMember = typeof circleMembers.$inferSelect;
export type InsertCircleMember = z.infer<typeof insertCircleMemberSchema>;

export type Leaderboard = typeof leaderboards.$inferSelect;
export type InsertLeaderboard = z.infer<typeof insertLeaderboardSchema>;

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;

export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;

export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;

export type VocalMetrics = typeof vocalMetrics.$inferSelect;
export type InsertVocalMetrics = z.infer<typeof insertVocalMetricsSchema>;

export type PTLedger = typeof ptLedger.$inferSelect;
export type InsertPTLedger = z.infer<typeof insertPTLedgerSchema>;
