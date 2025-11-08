import { Router } from 'express';
import { storage } from '../storage.js';

const r = Router();

const GIFT_COSTS: Record<string, number> = {
  'cheer': 5,
  'comfort': 10,
  'appreciation': 15,
  'celebration': 20,
};

r.post('/send', async (req, res) => {
  try {
    const senderIdOrUsername = req.headers['x-user'] as string || 'demo';
    const sender = await storage.ensureUserExists(senderIdOrUsername);
    const senderId = sender.id;
    
    const { receiverId, kind, message, contextTag } = req.body || {};
    
    if (!receiverId || !kind) {
      return res.status(400).json({ error: 'invalid' });
    }
    
    if (contextTag === 'grief' && kind === 'cheer') {
      return res.status(400).json({ error: 'tone_mismatch' });
    }
    
    // Ensure receiver exists
    const receiver = await storage.ensureUserExists(receiverId);
    
    const costPP = GIFT_COSTS[kind] || 5;
    
    const gift = await storage.createGift({
      senderId,
      receiverId: receiver.id,
      kind,
      message: message || null,
      costPP,
      contextTag: contextTag || null
    });
    
    res.json({ ok: true, delivered: true, giftId: gift.id });
  } catch (error) {
    console.error('Error sending gift:', error);
    res.status(500).json({ error: 'Failed to send gift' });
  }
});

r.get('/sent', async (req, res) => {
  try {
    const userIdOrUsername = req.headers['x-user'] as string || 'demo';
    const user = await storage.ensureUserExists(userIdOrUsername);
    const userId = user.id;
    
    const gifts = await storage.getGiftsSent(userId);
    res.json({ gifts });
  } catch (error) {
    console.error('Error fetching sent gifts:', error);
    res.status(500).json({ error: 'Failed to fetch sent gifts' });
  }
});

r.get('/received', async (req, res) => {
  try {
    const userIdOrUsername = req.headers['x-user'] as string || 'demo';
    const user = await storage.ensureUserExists(userIdOrUsername);
    const userId = user.id;
    
    const gifts = await storage.getGiftsReceived(userId);
    res.json({ gifts });
  } catch (error) {
    console.error('Error fetching received gifts:', error);
    res.status(500).json({ error: 'Failed to fetch received gifts' });
  }
});

export default r;
