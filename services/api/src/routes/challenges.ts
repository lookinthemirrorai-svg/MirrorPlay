import { Router } from 'express';
const r = Router();

const prompts = [
  'You want to leave work early weekly for a class. How do you ask your boss?',
  'Your co-parent is late again. Respond with calm clarity.',
  'Friend cancels last minute. Reply with boundaries and warmth.'
];

r.post('/assign', (_req, res) => {
  const prompt = prompts[Math.floor(Math.random()*prompts.length)];
  res.json({ challengeId: Date.now().toString(), prompt, rubric: 'calm+empathy' });
});

r.post('/submit', (req, res) => {
  const { text = '' } = req.body || {};
  // Dummy scoring
  const calm = 60 + Math.min(40, Math.floor(text.length/10));
  const empathy = 55 + Math.min(45, Math.floor((text.match(/you|understand|feel/gi)||[]).length*10));
  const delta = { calm: Math.floor(Math.random()*6), empathy: Math.floor(Math.random()*6) };
  res.json({ scores: { calm, empathy }, delta, xp: 10, pp: 5 });
});

export default r;
