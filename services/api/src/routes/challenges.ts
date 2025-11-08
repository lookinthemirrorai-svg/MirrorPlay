import { Router } from "express";
import { storage } from "../storage.js";

const r = Router();

const prompts = [
  "You want to leave work early weekly for a class. How do you ask your boss?",
  "Your co-parent is late again. Respond with calm clarity.",
  "Friend cancels last minute. Reply with boundaries and warmth.",
];

r.post("/assign", async (req, res) => {
  try {
    const prompt = prompts[Math.floor(Math.random() * prompts.length)];

    const challenge = await storage.createChallenge({
      type: "daily",
      prompt,
      rubricId: "calm+empathy",
      seasonId: null,
    });

    res.json({
      challengeId: challenge.id,
      prompt: challenge.prompt,
      rubric: challenge.rubricId,
    });
  } catch (error) {
    console.error("Error creating challenge:", error);
    res.status(500).json({ error: "Failed to create challenge" });
  }
});

r.post("/submit", async (req, res) => {
  try {
    const userIdOrUsername = (req.headers["x-user"] as string) || "demo";
    const user = await storage.ensureUserExists(userIdOrUsername);
    const userId = user.id;

    const { challengeId, text = "", mode = "practice" } = req.body || {};

    if (!challengeId) {
      return res.status(400).json({ error: "challengeId required" });
    }

    // Dummy scoring (same as before)
    const calm = 60 + Math.min(40, Math.floor(text.length / 10));
    const empathy =
      55 +
      Math.min(
        45,
        Math.floor((text.match(/you|understand|feel/gi) || []).length * 10),
      );
    const deltaCalm = Math.floor(Math.random() * 6);
    const deltaEmpathy = Math.floor(Math.random() * 6);

    const submission = await storage.createSubmission({
      userId,
      challengeId,
      mode,
      calm,
      empathy,
      deltaCalm,
      deltaEmpathy,
    });

    res.json({
      scores: { calm: submission.calm, empathy: submission.empathy },
      delta: { calm: submission.deltaCalm, empathy: submission.deltaEmpathy },
      xp: 10,
      pp: 5,
    });
  } catch (error) {
    console.error("Error submitting challenge:", error);
    res.status(500).json({ error: "Failed to submit challenge" });
  }
});

export default r;
