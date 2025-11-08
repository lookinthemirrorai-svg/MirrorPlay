import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Zap, Gem, Clock, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

interface ActiveBoost {
  growthBoost?: {
    active: boolean;
    sessionsRemaining: number;
  };
  reflectionGem?: {
    active: boolean;
    expiresAt: string | null;
  };
}

interface ActiveBoostsProps {
  activeBoosts?: ActiveBoost;
}

export default function ActiveBoosts({ activeBoosts }: ActiveBoostsProps) {
  if (!activeBoosts) return null;

  const hasGrowthBoost =
    activeBoosts.growthBoost?.active &&
    activeBoosts.growthBoost.sessionsRemaining > 0;
  const hasReflectionGem =
    activeBoosts.reflectionGem?.active && activeBoosts.reflectionGem.expiresAt;

  if (!hasGrowthBoost && !hasReflectionGem) return null;

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();

    if (diff <= 0) return "Expired";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      data-testid="card-active-boosts"
    >
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Active Boosts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {hasGrowthBoost && (
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="flex items-center justify-between p-3 rounded-md bg-card border border-primary/20"
              data-testid="boost-growth-boost"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10">
                  <Zap className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-sm">Growth Boost</div>
                  <div className="text-xs text-muted-foreground">
                    2x PP multiplier active
                  </div>
                </div>
              </div>
              <Badge
                variant="secondary"
                data-testid="text-growth-boost-sessions"
              >
                {activeBoosts.growthBoost!.sessionsRemaining} sessions left
              </Badge>
            </motion.div>
          )}

          {hasReflectionGem && (
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="flex items-center justify-between p-3 rounded-md bg-card border border-primary/20"
              data-testid="boost-reflection-gem"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10">
                  <Gem className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-sm">Reflection Gem</div>
                  <div className="text-xs text-muted-foreground">
                    Premium prompts unlocked
                  </div>
                </div>
              </div>
              <Badge
                variant="secondary"
                className="flex items-center gap-1"
                data-testid="text-reflection-gem-time"
              >
                <Clock className="w-3 h-3" />
                {getTimeRemaining(activeBoosts.reflectionGem!.expiresAt!)}
              </Badge>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
