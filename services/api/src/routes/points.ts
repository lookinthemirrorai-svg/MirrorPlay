import { Router } from 'express';
import { storage } from '../storage.js';

const r = Router();

r.get('/', async (req, res) => {
  try {
    const userIdOrUsername = req.headers['x-user'] as string || 'demo';
    const user = await storage.ensureUserExists(userIdOrUsername);
    const userId = user.id;
    
    const wallet = await storage.getWallet(userId);
    const balance = wallet?.balance ?? 0;
    res.json({ balance, lastEarned: null, lastSpent: null });
  } catch (error) {
    console.error('Error fetching wallet:', error);
    res.status(500).json({ error: 'Failed to fetch wallet' });
  }
});

r.post('/earn', async (req, res) => {
  try {
    const userIdOrUsername = req.headers['x-user'] as string || 'demo';
    const user = await storage.ensureUserExists(userIdOrUsername);
    const userId = user.id;
    
    const { amount = 5, reason = 'challenge', refId = null } = req.body || {};
    
    const wallet = await storage.getWallet(userId);
    const currentBalance = wallet?.balance ?? 0;
    const newBalance = currentBalance + amount;
    
    await storage.updateWallet(userId, newBalance);
    await storage.createLedger({
      userId,
      delta: amount,
      reason,
      refId
    });
    
    res.json({ ok: true, balance: newBalance, reason });
  } catch (error) {
    console.error('Error earning points:', error);
    res.status(500).json({ error: 'Failed to earn points' });
  }
});

r.post('/spend', async (req, res) => {
  try {
    const userIdOrUsername = req.headers['x-user'] as string || 'demo';
    const user = await storage.ensureUserExists(userIdOrUsername);
    const userId = user.id;
    
    const { amount = 5, reason = 'gift', refId = null } = req.body || {};
    
    const wallet = await storage.getWallet(userId);
    const currentBalance = wallet?.balance ?? 0;
    const newBalance = currentBalance - amount;
    
    if (newBalance < 0) {
      return res.status(400).json({ error: 'insufficient_funds' });
    }
    
    await storage.updateWallet(userId, newBalance);
    await storage.createLedger({
      userId,
      delta: -amount,
      reason,
      refId
    });
    
    res.json({ ok: true, balance: newBalance, reason });
  } catch (error) {
    console.error('Error spending points:', error);
    res.status(500).json({ error: 'Failed to spend points' });
  }
});

export default r;
