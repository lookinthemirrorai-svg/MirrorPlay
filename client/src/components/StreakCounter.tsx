import { Card, CardContent } from "@/components/ui/card";
import { Flame, Trophy, Star } from "lucide-react";
import { motion } from "framer-motion";

interface StreakCounterProps {
  currentStreak: number;
  totalPractices: number;
  totalPoints: number;
}

export default function StreakCounter({ currentStreak, totalPractices, totalPoints }: StreakCounterProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <Card className="border-card-border">
        <CardContent className="p-4">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full bg-orange-500/10 mb-2">
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="text-2xl font-semibold"
            >
              {currentStreak}
            </motion.div>
            <div className="text-xs text-muted-foreground mt-1">Day Streak</div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-card-border">
        <CardContent className="p-4">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full bg-primary/10 mb-2">
              <Trophy className="w-5 h-5 text-primary" />
            </div>
            <div className="text-2xl font-semibold">{totalPractices}</div>
            <div className="text-xs text-muted-foreground mt-1">Practices</div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-card-border">
        <CardContent className="p-4">
          <div className="flex flex-col items-center text-center">
            <div className="p-2 rounded-full bg-accent/10 mb-2">
              <Star className="w-5 h-5 text-accent-foreground" />
            </div>
            <div className="text-2xl font-semibold">{totalPoints}</div>
            <div className="text-xs text-muted-foreground mt-1">Points</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
