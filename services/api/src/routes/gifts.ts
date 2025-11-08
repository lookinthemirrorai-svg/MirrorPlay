import { Router } from 'express';
const r = Router();

r.post('/send', (req, res) => {
  const { receiverId, kind, message, contextTag } = req.body || {};
  if (!receiverId || !kind) return res.status(400).json({ error: 'invalid' });
  if (contextTag === 'grief' && kind === 'cheer') {
    return res.status(400).json({ error: 'tone_mismatch' });
  }
  res.json({ ok: true, delivered: true });
});

export default r;
