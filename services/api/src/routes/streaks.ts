import { Router } from "express";
import { storage } from "../storage.js";

const r = Router();

r.get("/me", async (req, res) => {
  try {
    const userIdOrUsername = (req.headers["x-user"] as string) || "demo";
    const user = await storage.ensureUserExists(userIdOrUsername);
    const userId = user.id;

    const streak = await storage.getStreak(userId);

    if (!streak) {
      return res.json({ current: 0, best: 0, lastCheckin: null });
    }

    res.json({
      current: streak.current,
      best: streak.best,
      lastCheckin: streak.lastCheckin
        ? new Date(streak.lastCheckin).getTime()
        : null,
    });
  } catch (error) {
    console.error("Error fetching streak:", error);
    res.status(500).json({ error: "Failed to fetch streak" });
  }
});

r.post("/checkin", async (req, res) => {
  try {
    const userIdOrUsername = (req.headers["x-user"] as string) || "demo";
    const user = await storage.ensureUserExists(userIdOrUsername);
    const userId = user.id;

    const now = new Date();
    const nowMs = now.getTime();

    const streak = await storage.getStreak(userId);
    const lastCheckinMs = streak?.lastCheckin
      ? new Date(streak.lastCheckin).getTime()
      : null;

    const currentStreak = streak?.current ?? 0;
    const bestStreak = streak?.best ?? 0;

    const consecutive =
      lastCheckinMs && nowMs - lastCheckinMs <= 36 * 60 * 60 * 1000;

    let newCurrent: number;
    if (!lastCheckinMs || consecutive) {
      newCurrent = currentStreak + 1;
    } else {
      newCurrent = 1;
    }

    const newBest = Math.max(newCurrent, bestStreak);

    const updated = await storage.updateStreak(userId, {
      current: newCurrent,
      best: newBest,
      lastCheckin: now,
    });

    res.json({
      current: updated.current,
      best: updated.best,
      lastCheckin: updated.lastCheckin
        ? new Date(updated.lastCheckin).getTime()
        : null,
    });
  } catch (error) {
    console.error("Error checking in streak:", error);
    res.status(500).json({ error: "Failed to check in" });
  }
});

export default r;
