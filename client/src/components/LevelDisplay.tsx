import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trophy, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

interface LevelDisplayProps {
  level: number;
  currentPoints: number;
  nextLevelAt: number;
  levelProgress: number;
  pointsNeededForNext: number;
}

export default function LevelDisplay({
  level,
  currentPoints,
  nextLevelAt,
  levelProgress,
  pointsNeededForNext,
}: LevelDisplayProps) {
  const progressPercentage = Math.round(levelProgress * 100);

  return (
    <Card className="border-card-border bg-gradient-to-br from-card to-card/80">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <Trophy className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Current Level
              </h3>
              <div className="flex items-baseline gap-2">
                <span
                  className="text-3xl font-bold"
                  data-testid="text-current-level"
                >
                  {level}
                </span>
                <Badge
                  variant="secondary"
                  className="text-xs"
                  data-testid="badge-level-status"
                >
                  Level {level}
                </Badge>
              </div>
            </div>
          </div>

          <div className="text-right">
            <h3 className="text-sm font-medium text-muted-foreground">
              Peace Points
            </h3>
            <p
              className="text-2xl font-semibold"
              data-testid="text-current-points"
            >
              {currentPoints.toLocaleString()}
              <span className="text-sm text-muted-foreground ml-1">PP</span>
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <TrendingUp className="w-4 h-4" />
              <span>Progress to Level {level + 1}</span>
            </div>
            <span
              className="font-medium"
              data-testid="text-progress-percentage"
            >
              {progressPercentage}%
            </span>
          </div>

          <div className="relative">
            <Progress
              value={progressPercentage}
              className="h-3"
              data-testid="progress-level"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span data-testid="text-points-needed">
              {pointsNeededForNext > 0
                ? `${pointsNeededForNext.toLocaleString()} PP needed`
                : "Max level reached!"}
            </span>
            <span data-testid="text-next-level-at">
              Next: {nextLevelAt.toLocaleString()} PP
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
