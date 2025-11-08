import type { IStorage } from "../storage";

export const GIFT_TYPES = {
  encouragement: {
    costPP: 50,
    ppBonus: 25,
    name: "Encouragement",
    message: "You're making great progress!",
    icon: "heart",
  },
  affirmation: {
    costPP: 100,
    badge: "affirmed",
    name: "Affirmation",
    message: "Your growth is inspiring!",
    icon: "award",
  },
  growth_boost: {
    costPP: 200,
    multiplier: 2,
    sessions: 3,
    name: "Growth Boost",
    message: "Keep leveling up!",
    icon: "zap",
  },
  reflection_gem: {
    costPP: 150,
    duration: 24 * 60 * 60 * 1000,
    name: "Reflection Gem",
    message: "Unlock deeper insights!",
    icon: "gem",
  },
};

export type GiftKind = keyof typeof GIFT_TYPES;

export async function applyGiftEffect(
  giftKind: GiftKind,
  userId: string,
  storage: IStorage,
): Promise<{
  effectApplied: string;
  details: any;
}> {
  const giftType = GIFT_TYPES[giftKind];

  if (!giftType) {
    throw new Error(`Unknown gift type: ${giftKind}`);
  }

  switch (giftKind) {
    case "encouragement": {
      // Give receiver +25 PP bonus
      const encouragementGift = GIFT_TYPES.encouragement;
      const wallet =
        (await storage.getWallet(userId)) ||
        (await storage.createWallet(userId));
      const newBalance = (wallet.balance || 0) + encouragementGift.ppBonus;
      await storage.updateWallet(userId, newBalance);

      // Create ledger entry
      await storage.createLedger({
        userId,
        delta: encouragementGift.ppBonus,
        reason: "Gift: Encouragement",
        refId: null,
      });

      return {
        effectApplied: "PP Bonus",
        details: {
          ppAwarded: encouragementGift.ppBonus,
          newBalance,
        },
      };
    }

    case "affirmation": {
      // Unlock special "Affirmed" badge
      const progress =
        (await storage.getUserProgress(userId)) ||
        (await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        }));

      const badges = new Set(progress.badges || []);
      const hadBadge = badges.has("affirmed");
      badges.add("affirmed");

      await storage.updateUserProgress(userId, {
        badges: Array.from(badges),
      });

      return {
        effectApplied: "Badge Unlocked",
        details: {
          badge: "affirmed",
          wasNew: !hadBadge,
        },
      };
    }

    case "growth_boost": {
      // 2x PP multiplier for next 3 practice sessions
      const boostGift = GIFT_TYPES.growth_boost;
      const progress =
        (await storage.getUserProgress(userId)) ||
        (await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        }));

      const activeBoosts = (progress.activeBoosts as any) || {
        growthBoost: { active: false, sessionsRemaining: 0 },
        reflectionGem: { active: false, expiresAt: null },
      };

      // Activate or refresh growth boost
      activeBoosts.growthBoost = {
        active: true,
        sessionsRemaining: boostGift.sessions,
      };

      await storage.updateUserProgress(userId, {
        activeBoosts: activeBoosts as any,
      });

      return {
        effectApplied: "Growth Boost Activated",
        details: {
          multiplier: boostGift.multiplier,
          sessionsRemaining: boostGift.sessions,
        },
      };
    }

    case "reflection_gem": {
      // Unlock premium prompt category for 24 hours
      const gemGift = GIFT_TYPES.reflection_gem;
      const progress =
        (await storage.getUserProgress(userId)) ||
        (await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        }));

      const activeBoosts = (progress.activeBoosts as any) || {
        growthBoost: { active: false, sessionsRemaining: 0 },
        reflectionGem: { active: false, expiresAt: null },
      };

      const expiresAt = new Date(Date.now() + gemGift.duration);

      activeBoosts.reflectionGem = {
        active: true,
        expiresAt: expiresAt.toISOString(),
      };

      await storage.updateUserProgress(userId, {
        activeBoosts: activeBoosts as any,
      });

      return {
        effectApplied: "Reflection Gem Activated",
        details: {
          duration: "24 hours",
          expiresAt: expiresAt.toISOString(),
        },
      };
    }

    default:
      throw new Error(`Unhandled gift type: ${giftKind}`);
  }
}

export function isGiftTypeValid(kind: string): kind is GiftKind {
  return kind in GIFT_TYPES;
}
