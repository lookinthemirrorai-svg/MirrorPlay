import { Card, CardContent } from "@/components/ui/card";
import { Flame, Trophy, Star } from "lucide-react";
import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import PointsAnimation from "./PointsAnimation";

interface StreakCounterProps {
  currentStreak: number;
  totalPractices: number;
  totalPoints: number;
}

export default function StreakCounter({ currentStreak, totalPractices, totalPoints }: StreakCounterProps) {
  const previousPoints = useRef<number>(totalPoints);
  const [showAnimation, setShowAnimation] = useState(false);
  const [pointsDifference, setPointsDifference] = useState(0);
  const [isCountingUp, setIsCountingUp] = useState(false);
  const pointsDisplayRef = useRef<HTMLDivElement>(null);
  
  const displayedPoints = useSpring(totalPoints, {
    stiffness: 100,
    damping: 30,
    mass: 0.5,
  });

  useEffect(() => {
    if (totalPoints > previousPoints.current) {
      const diff = totalPoints - previousPoints.current;
      setPointsDifference(diff);
      setShowAnimation(true);
    }
    previousPoints.current = totalPoints;
  }, [totalPoints]);

  const handleAnimationComplete = () => {
    setShowAnimation(false);
    setIsCountingUp(true);
    
    displayedPoints.set(totalPoints);
    
    setTimeout(() => {
      setIsCountingUp(false);
    }, 1000);
  };

  const roundedPoints = useTransform(displayedPoints, (latest) => Math.round(latest));

  return (
    <>
      {showAnimation && (
        <PointsAnimation
          newPoints={pointsDifference}
          onComplete={handleAnimationComplete}
          targetRef={pointsDisplayRef}
        />
      )}
      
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
              <motion.div
                ref={pointsDisplayRef}
                animate={isCountingUp ? {
                  scale: [1, 1.2, 1],
                  textShadow: [
                    "0 0 0px rgba(234, 179, 8, 0)",
                    "0 0 20px rgba(234, 179, 8, 0.8)",
                    "0 0 0px rgba(234, 179, 8, 0)",
                  ],
                } : {}}
                transition={{
                  duration: 0.6,
                  ease: "easeOut",
                }}
                className="text-2xl font-semibold"
                data-testid="text-total-points"
              >
                <motion.span>
                  {roundedPoints}
                </motion.span>
              </motion.div>
              <div className="text-xs text-muted-foreground mt-1">Points</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
