import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, real, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  prompt: text("prompt"),
  text: text("text").notNull(),
  tone: text("tone").notNull(),
  score: integer("score").notNull(),
  tips: text("tips").array(),
  exampleResponses: text("example_responses").array().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  currentStreak: integer("current_streak").default(0).notNull(),
  totalPractices: integer("total_practices").default(0).notNull(),
  totalPoints: integer("total_points").default(0).notNull(),
  badges: text("badges").array().default([]).notNull(),
  lastPracticeDate: timestamp("last_practice_date"),
});

export const vocalMetrics = pgTable("vocal_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
  avgPitch: real("avg_pitch").notNull(), // Hz
  minPitch: real("min_pitch"),
  maxPitch: real("max_pitch"),
  pitchVariance: real("pitch_variance"),
  avgVolume: real("avg_volume").notNull(), // dB
  minVolume: real("min_volume"),
  maxVolume: real("max_volume"),
  speakingRate: real("speaking_rate").notNull(), // WPM
  deviceInfo: text("device_info"), // JSON string with browser/mic metadata
  confidenceScore: real("confidence_score"), // 0-1 score based on device quality
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  sessionIdIdx: index("vocal_metrics_session_id_idx").on(table.sessionId),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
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

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type VocalMetrics = typeof vocalMetrics.$inferSelect;
export type InsertVocalMetrics = z.infer<typeof insertVocalMetricsSchema>;
