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
  avatar_glow: {
    costPP: 30,
    cosmetic: "avatar_glow",
    name: "Avatar Glow",
    message: "Shine bright!",
    icon: "sparkles",
  },
  reflection_quote: {
    costPP: 40,
    quotePackUnlock: true,
    name: "Reflection Quote",
    message: "Words of wisdom for you!",
    icon: "message-circle",
  },
  sound_badge: {
    costPP: 35,
    cosmetic: "sound_badge",
    name: "Sound Badge",
    message: "Celebrate with sound!",
    icon: "volume-2",
  },
  theme_unlock: {
    costPP: 100,
    cosmetic: "theme",
    name: "Theme Unlock",
    message: "Transform your space!",
    icon: "palette",
  },
  mirror_decoration: {
    costPP: 250,
    cosmetic: "mirror_decoration",
    name: "Mirror Decoration",
    message: "Decorate your mirror!",
    icon: "star",
  },
  insight_card: {
    costPP: 300,
    personalizedInsight: true,
    name: "Insight Card",
    message: "A personalized reflection!",
    icon: "lightbulb",
  },
  achievement_gem: {
    costPP: 400,
    badge: "achievement_master",
    ppBonus: 100,
    name: "Achievement Gem",
    message: "The ultimate recognition!",
    icon: "trophy",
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

    case "avatar_glow": {
      // Unlock avatar glow cosmetic
      const progress =
        (await storage.getUserProgress(userId)) ||
        (await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        }));

      const activeBoosts = (progress.activeBoosts as any) || {};
      const unlockedCosmetics = activeBoosts.unlockedCosmetics || [];
      const wasNew = !unlockedCosmetics.includes("avatar_glow");

      if (wasNew) {
        unlockedCosmetics.push("avatar_glow");
        activeBoosts.unlockedCosmetics = unlockedCosmetics;

        await storage.updateUserProgress(userId, {
          activeBoosts: activeBoosts as any,
        });
      }

      return {
        effectApplied: "Cosmetic Unlocked",
        details: {
          cosmetic: "avatar_glow",
          wasNew,
        },
      };
    }

    case "reflection_quote": {
      // Unlock quote pack
      const progress =
        (await storage.getUserProgress(userId)) ||
        (await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        }));

      const activeBoosts = (progress.activeBoosts as any) || {};
      const unlockedQuotePacks = activeBoosts.unlockedQuotePacks || [];
      const wasNew = !unlockedQuotePacks.includes("reflection");

      if (wasNew) {
        unlockedQuotePacks.push("reflection");
        activeBoosts.unlockedQuotePacks = unlockedQuotePacks;

        await storage.updateUserProgress(userId, {
          activeBoosts: activeBoosts as any,
        });
      }

      return {
        effectApplied: "Quote Pack Unlocked",
        details: {
          pack: "reflection",
          wasNew,
        },
      };
    }

    case "sound_badge": {
      // Unlock sound badge cosmetic - deterministic selection from catalogue
      const progress =
        (await storage.getUserProgress(userId)) ||
        (await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        }));

      const activeBoosts = (progress.activeBoosts as any) || {};
      const unlockedSounds = activeBoosts.unlockedSounds || [];
      const soundCatalogue = [
        "rain",
        "ocean",
        "forest",
        "chimes",
        "piano",
        "harp",
        "crystal",
        "bamboo",
        "bowl",
        "flute",
      ];

      // Find first locked sound
      const availableSound = soundCatalogue.find(
        (s) => !unlockedSounds.includes(s),
      );

      if (!availableSound) {
        // All sounds already unlocked
        return {
          effectApplied: "Sound Badge Unlocked",
          details: {
            sound: soundCatalogue[0],
            wasNew: false,
            allUnlocked: true,
          },
        };
      }

      unlockedSounds.push(availableSound);
      activeBoosts.unlockedSounds = unlockedSounds;

      await storage.updateUserProgress(userId, {
        activeBoosts: activeBoosts as any,
      });

      return {
        effectApplied: "Sound Badge Unlocked",
        details: {
          sound: availableSound,
          wasNew: true,
        },
      };
    }

    case "theme_unlock": {
      // Unlock theme cosmetic - deterministic selection
      const progress =
        (await storage.getUserProgress(userId)) ||
        (await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        }));

      const activeBoosts = (progress.activeBoosts as any) || {};
      const unlockedThemes = activeBoosts.unlockedThemes || [];
      const themes = [
        "galaxy",
        "ocean",
        "forest",
        "desert",
        "aurora",
        "cherry_blossom",
        "mountain",
      ];

      // Find first locked theme
      const availableTheme = themes.find((t) => !unlockedThemes.includes(t));

      if (!availableTheme) {
        // All themes already unlocked
        return {
          effectApplied: "Theme Unlocked",
          details: {
            theme: themes[0],
            wasNew: false,
            allUnlocked: true,
          },
        };
      }

      unlockedThemes.push(availableTheme);
      activeBoosts.unlockedThemes = unlockedThemes;

      await storage.updateUserProgress(userId, {
        activeBoosts: activeBoosts as any,
      });

      return {
        effectApplied: "Theme Unlocked",
        details: {
          theme: availableTheme,
          wasNew: true,
        },
      };
    }

    case "mirror_decoration": {
      // Unlock mirror decoration cosmetic - deterministic selection
      const progress =
        (await storage.getUserProgress(userId)) ||
        (await storage.createUserProgress({
          userId,
          totalPractices: 0,
          totalPoints: 0,
          badges: [],
          lastPracticeDate: null,
        }));

      const activeBoosts = (progress.activeBoosts as any) || {};
      const unlockedDecorations = activeBoosts.unlockedDecorations || [];
      const decorations = [
        "star",
        "crown",
        "gem",
        "wings",
        "phoenix",
        "dragon",
      ];

      // Find first locked decoration
      const availableDecoration = decorations.find(
        (d) => !unlockedDecorations.includes(d),
      );

      if (!availableDecoration) {
        // All decorations already unlocked
        return {
          effectApplied: "Mirror Decoration Unlocked",
          details: {
            decoration: decorations[0],
            wasNew: false,
            allUnlocked: true,
          },
        };
      }

      unlockedDecorations.push(availableDecoration);
      activeBoosts.unlockedDecorations = unlockedDecorations;

      await storage.updateUserProgress(userId, {
        activeBoosts: activeBoosts as any,
      });

      return {
        effectApplied: "Mirror Decoration Unlocked",
        details: {
          decoration: availableDecoration,
          wasNew: true,
        },
      };
    }

    case "insight_card": {
      // Generate personalized insight based on recent sessions
      const sessions = await storage.getSessions(userId, 10);

      if (sessions.length === 0) {
        return {
          effectApplied: "Insight Card Generated",
          details: {
            insight:
              "Your communication journey is just beginning. Each practice session reveals new strengths.",
            sessions: 0,
          },
        };
      }

      const avgScore =
        sessions.reduce((sum, s) => sum + s.score, 0) / sessions.length;
      const topTone = sessions.reduce(
        (acc, s) => {
          const tone = s.tone.toLowerCase();
          acc[tone] = (acc[tone] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      const dominantTone = Object.entries(topTone).sort(
        (a, b) => b[1] - a[1],
      )[0][0];

      const insights = [
        `Your natural communication style leans toward ${dominantTone}, with an average score of ${Math.round(avgScore)}.`,
        `In your last ${sessions.length} sessions, you've shown consistent ${dominantTone} energy.`,
        `You're averaging ${Math.round(avgScore)} - ${avgScore >= 80 ? "excellent mastery" : avgScore >= 70 ? "strong progress" : "building your foundation"}.`,
      ];

      const randomInsight =
        insights[Math.floor(Math.random() * insights.length)];

      return {
        effectApplied: "Insight Card Generated",
        details: {
          insight: randomInsight,
          avgScore: Math.round(avgScore),
          dominantTone,
          sessions: sessions.length,
        },
      };
    }

    case "achievement_gem": {
      // Award special badge AND PP bonus (ultimate gift)
      const achievementGift = GIFT_TYPES.achievement_gem;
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
      const hadBadge = badges.has("achievement_master");
      badges.add("achievement_master");

      const wallet =
        (await storage.getWallet(userId)) ||
        (await storage.createWallet(userId));
      const newBalance = (wallet.balance || 0) + achievementGift.ppBonus;

      await storage.updateUserProgress(userId, {
        badges: Array.from(badges),
      });

      await storage.updateWallet(userId, newBalance);

      await storage.createLedger({
        userId,
        delta: achievementGift.ppBonus,
        reason: "Gift: Achievement Gem",
        refId: null,
      });

      return {
        effectApplied: "Achievement Master",
        details: {
          badge: "achievement_master",
          wasNew: !hadBadge,
          ppAwarded: achievementGift.ppBonus,
          newBalance,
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

export function getAllGifts() {
  return Object.entries(GIFT_TYPES).map(([id, gift]) => ({
    id,
    ...gift,
  }));
}

export function getGiftsByTier() {
  const gifts = getAllGifts();

  return {
    starter: gifts.filter((g) => g.costPP <= 50),
    standard: gifts.filter((g) => g.costPP > 50 && g.costPP <= 150),
    premium: gifts.filter((g) => g.costPP > 150 && g.costPP <= 300),
    ultimate: gifts.filter((g) => g.costPP > 300),
  };
}

export function getGiftInfo(kind: GiftKind) {
  return GIFT_TYPES[kind];
}
