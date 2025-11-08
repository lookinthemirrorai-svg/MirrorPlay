import { Router } from 'express';
const r = Router();

// In-memory demo. Replace with Prisma queries.
let balances: Record<string, number> = {};

r.get('/', (req, res) => {
  const user = req.headers['x-user'] as string || 'demo';
  const balance = balances[user] ?? 0;
  res.json({ balance, lastEarned: null, lastSpent: null });
});

r.post('/earn', (req, res) => {
  const user = req.headers['x-user'] as string || 'demo';
  const { amount = 5, reason = 'challenge' } = req.body || {};
  balances[user] = (balances[user] ?? 0) + amount;
  res.json({ ok: true, balance: balances[user], reason });
});

r.post('/spend', (req, res) => {
  const user = req.headers['x-user'] as string || 'demo';
  const { amount = 5, reason = 'gift' } = req.body || {};
  const bal = (balances[user] ?? 0) - amount;
  if (bal < 0) return res.status(400).json({ error: 'insufficient_funds' });
  balances[user] = bal;
  res.json({ ok: true, balance: balances[user], reason });
});

export default r;
