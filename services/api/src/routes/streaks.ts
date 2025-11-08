import { Router } from 'express';
const r = Router();

let streaks: Record<string, {current:number,best:number,lastCheckin?:number}> = {};

r.get('/me', (req, res) => {
  const user = req.headers['x-user'] as string || 'demo';
  const s = streaks[user] ?? { current: 0, best: 0 };
  res.json({ ...s, lastCheckin: s.lastCheckin ?? null });
});

r.post('/checkin', (req, res) => {
  const user = req.headers['x-user'] as string || 'demo';
  const now = Date.now();
  const s = streaks[user] ?? { current: 0, best: 0 };
  const within = s.lastCheckin && (now - s.lastCheckin) <= 27*60*60*1000;
  const consecutive = s.lastCheckin && (now - s.lastCheckin) <= 36*60*60*1000;
  const next = { ...s };
  if (!s.lastCheckin || consecutive) next.current += 1;
  else next.current = 1;
  if (next.current > (s.best||0)) next.best = next.current;
  next.lastCheckin = now;
  streaks[user] = next;
  res.json(next);
});

export default r;
