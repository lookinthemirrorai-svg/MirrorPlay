import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeTone, generateSpeech } from "./lib/openai";
import { insertSessionSchema, insertVocalMetricsSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Analyze tone endpoint with optional vocal metrics
  app.post("/api/analyze", async (req, res) => {
    try {
      // Validate request body using Zod schema
      const validation = insertSessionSchema.safeParse({
        ...req.body,
        userId: "anonymous",
        tone: "neutral",
        score: 0,
        tips: [],
      });

      if (!validation.success) {
        return res.status(400).json({ 
          error: "Invalid request",
          details: validation.error.errors 
        });
      }

      const { text, vocalMetrics } = req.body;
      
      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ error: "Text is required" });
      }
      
      if (text.length > 1000) {
        return res.status(400).json({ error: "Text too long (max 1000 characters)" });
      }

      const result = await analyzeTone(text);
      
      // Use consistent userId for both sessions and progress
      const userId = "anonymous";
      
      // Create session record
      const session = await storage.createSession({
        userId,
        text: text.trim(),
        tone: result.tone,
        score: result.score,
        tips: result.tips,
      });
      const currentProgress = await storage.getUserProgress(userId);
      
      const now = new Date();
      const lastPractice = currentProgress?.lastPracticeDate;
      const isConsecutiveDay = lastPractice 
        ? (now.getTime() - new Date(lastPractice).getTime()) < 86400000 * 2 // within 2 days
        : false;
      
      const newStreak = isConsecutiveDay 
        ? (currentProgress?.currentStreak || 0) + 1 
        : 1;
      
      const totalPractices = (currentProgress?.totalPractices || 0) + 1;
      const totalPoints = (currentProgress?.totalPoints || 0) + result.score;
      
      // Get all user sessions for badge calculations
      const userSessions = await storage.getSessions(userId, 100);
      
      // Check for new badges
      const badges = currentProgress?.badges || [];
      const newBadges = [...badges];
      
      if (totalPractices === 1 && !badges.includes("first-steps")) {
        newBadges.push("first-steps");
      }
      if (newStreak >= 3 && !badges.includes("3-day-streak")) {
        newBadges.push("3-day-streak");
      }
      if (newStreak >= 7 && !badges.includes("week-warrior")) {
        newBadges.push("week-warrior");
      }
      if (result.score >= 95 && !badges.includes("perfect-score")) {
        newBadges.push("perfect-score");
      }
      
      // Check calm-master badge: 5+ practices with calm tone scoring 90+
      if (!badges.includes("calm-master")) {
        const calmHighScores = userSessions.filter(
          s => s.tone.toLowerCase() === "calm" && s.score >= 90
        );
        if (calmHighScores.length >= 5) {
          newBadges.push("calm-master");
        }
      }
      
      // Check explorer badge: tried all tone categories
      if (!badges.includes("explorer")) {
        const uniqueTones = new Set(userSessions.map(s => s.tone.toLowerCase()));
        const allTones = ["calm", "curious", "neutral", "defensive", "tense", "empathetic", "assertive"];
        if (allTones.every(tone => uniqueTones.has(tone))) {
          newBadges.push("explorer");
        }
      }

      await storage.updateUserProgress(userId, {
        currentStreak: newStreak,
        totalPractices,
        totalPoints,
        badges: newBadges,
        lastPracticeDate: now,
      });

      // Save vocal metrics if provided
      let savedVocalMetrics = null;
      if (vocalMetrics) {
        console.log('[API] Received vocal metrics:', vocalMetrics);
        const vocalValidation = insertVocalMetricsSchema.safeParse({
          sessionId: session.id,
          ...vocalMetrics,
        });
        
        if (!vocalValidation.success) {
          console.error("[API] Vocal metrics validation failed:", vocalValidation.error);
          return res.status(400).json({ 
            error: "Invalid vocal metrics",
            details: vocalValidation.error.errors 
          });
        }
        
        console.log('[API] Saving vocal metrics to database...');
        savedVocalMetrics = await storage.createVocalMetrics(vocalValidation.data);
        console.log('[API] Saved vocal metrics:', savedVocalMetrics.id);
      } else {
        console.log('[API] No vocal metrics provided in request');
      }

      res.json({
        session,
        result,
        newBadges: newBadges.filter(b => !badges.includes(b)),
        vocalMetrics: savedVocalMetrics,
      });
    } catch (error: any) {
      console.error("Analysis error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze tone" });
    }
  });

  // Get recent sessions
  app.get("/api/sessions", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const sessions = await storage.getSessions(undefined, limit);
      res.json(sessions);
    } catch (error) {
      console.error("Sessions error:", error);
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  // Get user progress
  app.get("/api/progress", async (req, res) => {
    try {
      // Disable caching to avoid 304 issues
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      
      const userId = "anonymous";
      let progress = await storage.getUserProgress(userId);
      
      if (!progress) {
        progress = await storage.createUserProgress({
          userId,
          currentStreak: 0,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        });
      }
      
      res.json(progress);
    } catch (error) {
      console.error("Progress error:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  // Text-to-speech endpoint
  app.post("/api/tts", async (req, res) => {
    try {
      const { text, voice } = req.body;
      
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Text is required" });
      }

      const audioBuffer = await generateSpeech(text, voice || "nova");
      
      res.set({
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length,
      });
      
      res.send(audioBuffer);
    } catch (error: any) {
      console.error("TTS error:", error);
      res.status(500).json({ error: error.message || "Failed to generate speech" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
