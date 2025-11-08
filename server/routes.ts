import type { Express } from "express";
import { z } from "zod";
import type { IStorage } from "./storage";
import { insertSessionSchema, insertVocalMetricsSchema } from "@shared/schema";
import { analyzeTone, generateSpeech } from "./lib/openai";

export function registerRoutes(app: Express, storage: IStorage) {
  // helpers
  const startOfDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

  const REQ_ANALYZE = z.object({
    text: z.string().trim().min(1).max(1000),
    prompt: z.string().trim().min(1).max(500),
    vocalMetrics: z.object({
      avgPitch: z.number().min(0).max(500).optional(),
      avgVolume: z.number().min(-60).max(0).optional(),
      speakingRate: z.number().min(0).max(300).optional(),
      pitchVariance: z.number().min(0).max(200).optional(),
      deviceInfo: z.string().optional(),
      confidenceScore: z.number().min(0).max(1).optional(),
    }).partial().optional(),
  });

  const VOICE_WHITELIST = new Set(["nova", "alloy", "echo", "fable", "onyx", "shimmer"]);

  app.post("/api/analyze", async (req, res) => {
    try {
      const userId = z.string().min(1).parse(req.header("x-user-id") ?? "anonymous");

      const parsed = REQ_ANALYZE.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
      }
      const text = parsed.data.text.trim();
      const prompt = parsed.data.prompt.trim();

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

      // Load progress
      const now = new Date();
      const progress = (await storage.getUserProgress(userId)) ??
        await storage.createUserProgress({
          userId, currentStreak: 0, totalPractices: 0, totalPoints: 0, badges: [], lastPracticeDate: null,
        });

      // Streak calc by days
      const last = progress.lastPracticeDate ? new Date(progress.lastPracticeDate) : null;
      const dayDiff = last ? Math.floor((+startOfDay(now) - +startOfDay(last)) / 86400000) : null;
      const newStreak = dayDiff === 1 ? (progress.currentStreak || 0) + 1
                       : dayDiff === 0 ? progress.currentStreak || 1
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

      const calmHigh = all.filter(s => s.tone.toLowerCase() === "calm" && s.score >= 90).length;
      if (calmHigh >= 5) badges.add("calm-master");

      const uniqueTones = new Set(all.map(s => s.tone.toLowerCase()));
      const required = ["calm", "curious", "neutral", "empathetic", "assertive"];
      if (required.every(t => uniqueTones.has(t))) badges.add("explorer");

      await storage.updateUserProgress(userId, {
        currentStreak: newStreak,
        totalPractices,
        totalPoints,
        badges: Array.from(badges),
        lastPracticeDate: now,
      });

      // Vocal metrics
      let savedVocalMetrics = null;
      if (parsed.data.vocalMetrics) {
        const v = insertVocalMetricsSchema.parse({ sessionId: session.id, ...parsed.data.vocalMetrics });
        savedVocalMetrics = await storage.createVocalMetrics(v);
      }

      res.status(201).json({
        session,
        result,
        newBadges: Array.from(badges).filter(b => !(progress.badges || []).includes(b)),
        vocalMetrics: savedVocalMetrics,
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message ?? "Failed to analyze tone" });
    }
  });

  app.get("/api/sessions", async (req, res) => {
    try {
      const userId = z.string().min(1).parse(req.header("x-user-id") ?? "anonymous");
      const limit = Math.min(parseInt(String(req.query.limit ?? "20"), 10) || 20, 100);
      const sessions = await storage.getSessions(userId, limit);
      res.json(sessions);
    } catch {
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

  app.post("/api/tts", async (req, res) => {
    try {
      const text = String(req.body?.text ?? "").trim();
      const voice = String(req.body?.voice ?? "nova");
      if (!text) return res.status(400).json({ error: "Text is required" });
      if (text.length > 1000) return res.status(400).json({ error: "Text too long (max 1000)" });
      if (!VOICE_WHITELIST.has(voice)) return res.status(400).json({ error: "Invalid voice" });

      const audioBuffer = await generateSpeech(text, voice as "nova" | "alloy" | "echo" | "fable" | "onyx" | "shimmer");
      res.set({ "Content-Type": "audio/mpeg", "Content-Length": audioBuffer.length });
      res.status(200).send(audioBuffer);
    } catch (e: any) {
      res.status(500).json({ error: e.message ?? "Failed to generate speech" });
    }
  });

  /**
   * FUTURE FEATURE - NOT YET ACTIVATED
   * 
   * Avatar generation endpoint
   * Generates custom avatar image from text description
   * 
   * SECURITY NOTES:
   * - This endpoint is for AI-generated avatars (safe to share)
   * - Photo-based avatars are stored locally only (client-side)
   * - Generated avatars can be cached and shared
   */
  app.post("/api/generate-avatar", async (req, res) => {
    // Feature not yet activated
    res.status(501).json({ 
      error: "Feature not yet available",
      message: "Avatar customization will be enabled in a future release"
    });

    /* FUTURE IMPLEMENTATION:
    
    try {
      const userId = z.string().min(1).parse(req.header("x-user-id") ?? "anonymous");
      const prompt = z.string().min(3).max(200).parse(req.body?.prompt);

      // Call image generation API (e.g., DALL-E, Stable Diffusion)
      // const imageUrl = await generateAvatarImage(prompt);

      // Optional: Store avatar metadata in database
      // await storage.saveAvatarPreference(userId, {
      //   type: "generated",
      //   prompt,
      //   imageUrl,
      //   createdAt: new Date()
      // });

      res.json({
        success: true,
        imageUrl: "...",
        prompt
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message ?? "Failed to generate avatar" });
    }
    */
  });
}
