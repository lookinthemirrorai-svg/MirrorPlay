import { Router } from "express";
const r = Router();

let tiers: Record<string, { tier: string; expiresAt: null | string }> = {};

r.get("/", (req, res) => {
  const user = (req.headers["x-user"] as string) || "demo";
  res.json(tiers[user] || { tier: "free", expiresAt: null });
});

r.post("/upgrade", (req, res) => {
  const user = (req.headers["x-user"] as string) || "demo";
  const { tier = "peace_plus" } = req.body || {};
  tiers[user] = { tier, expiresAt: null };
  res.json({ ok: true, tier });
});

export default r;
