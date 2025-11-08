import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flame, Trophy, Star, Check, Zap, Award } from "lucide-react";
import {
  motion,
  useSpring,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import PointsAnimation from "./PointsAnimation";
import { checkIn } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface StreakCounterProps {
  currentStreak: number;
  bestStreak?: number;
  totalPractices: number;
  totalPoints: number;
  onCheckIn?: (result: {
    ppEarned: number;
    milestone?: { day: number; badge: string; bonus: number };
  }) => void;
}

export default function StreakCounter({
  currentStreak,
  bestStreak = 0,
  totalPractices,
  totalPoints,
  onCheckIn,
}: StreakCounterProps) {
  const previousPoints = useRef<number>(totalPoints);
  const [showAnimation, setShowAnimation] = useState(false);
  const [pointsDifference, setPointsDifference] = useState(0);
  const [isCountingUp, setIsCountingUp] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [hasCheckedIn, setHasCheckedIn] = useState(false);
  const [showMilestone, setShowMilestone] = useState(false);
  const [milestoneData, setMilestoneData] = useState<{
    day: number;
    badge: string;
    bonus: number;
  } | null>(null);
  const pointsDisplayRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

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

  const handleCheckIn = async () => {
    if (hasCheckedIn || isCheckingIn) return;

    setIsCheckingIn(true);
    try {
      const result = await checkIn();

      if (result.alreadyCheckedIn) {
        toast({
          title: "Already Checked In Today!",
          description: "Come back tomorrow to continue your streak.",
        });
        setHasCheckedIn(true);
        return;
      }

      setHasCheckedIn(true);

      if (result.milestone) {
        setMilestoneData(result.milestone);
        setShowMilestone(true);

        setTimeout(() => {
          setShowMilestone(false);
        }, 4000);
      }

      toast({
        title: "🎉 Check-In Successful!",
        description: `You earned ${result.ppEarned} PP! ${result.milestone ? `🏆 Milestone: ${result.milestone.badge}!` : ""}`,
      });

      if (onCheckIn) {
        onCheckIn({
          ppEarned: result.ppEarned,
          milestone: result.milestone || undefined,
        });
      }
    } catch (error: any) {
      toast({
        title: "Check-In Failed",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsCheckingIn(false);
    }
  };

  const roundedPoints = useTransform(displayedPoints, (latest) =>
    Math.round(latest),
  );

  return (
    <>
      {showAnimation && (
        <PointsAnimation
          newPoints={pointsDifference}
          onComplete={handleAnimationComplete}
          targetRef={pointsDisplayRef}
        />
      )}

      <AnimatePresence>
        {showMilestone && milestoneData && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            data-testid="milestone-celebration"
          >
            <Card className="max-w-md w-full mx-4">
              <CardContent className="p-6 text-center">
                <motion.div
                  animate={{
                    rotate: [0, 10, -10, 10, 0],
                    scale: [1, 1.1, 1, 1.1, 1],
                  }}
                  transition={{
                    duration: 0.6,
                    repeat: 2,
                  }}
                  className="inline-block mb-4"
                >
                  <Award className="w-16 h-16 text-primary" />
                </motion.div>
                <h2 className="text-2xl font-bold mb-2">Milestone Achieved!</h2>
                <p className="text-lg mb-2">{milestoneData.day}-Day Streak</p>
                <p className="text-muted-foreground mb-4">
                  Earned: {milestoneData.badge}
                </p>
                <div className="text-3xl font-bold text-primary">
                  +{milestoneData.bonus} PP Bonus!
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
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
                  data-testid="text-current-streak"
                >
                  {currentStreak}
                </motion.div>
                <div className="text-xs text-muted-foreground mt-1">
                  Day Streak
                </div>
                {bestStreak > 0 && bestStreak > currentStreak && (
                  <div className="text-xs text-muted-foreground mt-1">
                    Best: {bestStreak}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardContent className="p-4">
              <div className="flex flex-col items-center text-center">
                <div className="p-2 rounded-full bg-primary/10 mb-2">
                  <Trophy className="w-5 h-5 text-primary" />
                </div>
                <div
                  className="text-2xl font-semibold"
                  data-testid="text-total-practices"
                >
                  {totalPractices}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Practices
                </div>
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
                  animate={
                    isCountingUp
                      ? {
                          scale: [1, 1.2, 1],
                          textShadow: [
                            "0 0 0px rgba(234, 179, 8, 0)",
                            "0 0 20px rgba(234, 179, 8, 0.8)",
                            "0 0 0px rgba(234, 179, 8, 0)",
                          ],
                        }
                      : {}
                  }
                  transition={{
                    duration: 0.6,
                    ease: "easeOut",
                  }}
                  className="text-2xl font-semibold"
                  data-testid="text-total-points"
                >
                  <motion.span>{roundedPoints}</motion.span>
                </motion.div>
                <div className="text-xs text-muted-foreground mt-1">Points</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Button
          onClick={handleCheckIn}
          disabled={hasCheckedIn || isCheckingIn}
          className="w-full"
          size="lg"
          variant={hasCheckedIn ? "outline" : "default"}
          data-testid="button-check-in"
        >
          {isCheckingIn ? (
            <>
              <Zap className="w-4 h-4 mr-2 animate-pulse" />
              Checking In...
            </>
          ) : hasCheckedIn ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Checked In Today
            </>
          ) : (
            <>
              <Flame className="w-4 h-4 mr-2" />
              Daily Check-In
            </>
          )}
        </Button>
      </div>
    </>
  );
}
