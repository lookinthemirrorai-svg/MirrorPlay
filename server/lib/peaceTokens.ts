export const PT_PACKAGES = {
  starter_100: { pt: 100, price: 0.99, bonus: 0 },
  popular_500: { pt: 500, price: 3.99, bonus: 25 },
  value_1200: { pt: 1200, price: 7.99, bonus: 50, bestValue: true },
  premium_2500: { pt: 2500, price: 14.99, bonus: 67 },
  mega_6000: { pt: 6000, price: 29.99, bonus: 100 },
  ultra_15000: { pt: 15000, price: 59.99, bonus: 150 },
  whale_30000: { pt: 30000, price: 99.99, bonus: 200, ultimate: true },
};

export function calculatePTBonus(
  baseAmount: number,
  bonusPercent: number,
): number {
  return Math.floor(baseAmount * (1 + bonusPercent / 100));
}
