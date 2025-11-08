import { motion, useSpring, useTransform } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";

interface ImprovementDeltaProps {
  scoreDelta: number;
  isPR: boolean;
  tone: string;
  currentScore: number;
  averageScore: number;
  previousScore: number;
}

export default function ImprovementDelta({
  scoreDelta,
  isPR,
  tone,
  currentScore,
  averageScore,
  previousScore,
}: ImprovementDeltaProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  const springValue = useSpring(0, {
    stiffness: 100,
    damping: 15,
  });

  const displayValue = useTransform(springValue, (latest) =>
    Math.round(latest),
  );

  useEffect(() => {
    springValue.set(scoreDelta);
    if (isPR) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    }
  }, [scoreDelta, isPR, springValue]);

  const getArrowIcon = () => {
    if (scoreDelta > 0) return TrendingUp;
    if (scoreDelta < 0) return TrendingDown;
    return Minus;
  };

  const getColor = () => {
    if (scoreDelta > 0) return "text-green-500";
    if (scoreDelta < 0) return "text-red-500";
    return "text-muted-foreground";
  };

  const getBgColor = () => {
    if (scoreDelta > 0) return "bg-green-500/10 border-green-500/20";
    if (scoreDelta < 0) return "bg-red-500/10 border-red-500/20";
    return "bg-muted/30 border-border";
  };

  const getContextMessage = () => {
    if (isPR) {
      return `Your best ${tone.toLowerCase()} score yet!`;
    }
    if (scoreDelta > 0) {
      return `${scoreDelta} points better than last time`;
    }
    if (scoreDelta < 0) {
      return `${Math.abs(scoreDelta)} points lower than last time`;
    }
    return `Same as your last ${tone.toLowerCase()} session`;
  };

  const ArrowIcon = getArrowIcon();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 20,
        duration: 0.6,
      }}
      className="relative"
    >
      <div
        className={`p-4 rounded-lg border ${getBgColor()} relative overflow-hidden`}
        data-testid="improvement-delta"
      >
        {showConfetti && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 2, times: [0, 0.1, 0.9, 1] }}
            className="absolute inset-0 pointer-events-none"
          >
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  x: "50%",
                  y: "50%",
                  scale: 0,
                  opacity: 1,
                }}
                animate={{
                  x: `${50 + (Math.random() - 0.5) * 100}%`,
                  y: `${50 + (Math.random() - 0.5) * 100}%`,
                  scale: [0, 1, 0],
                  opacity: [1, 1, 0],
                  rotate: Math.random() * 360,
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.05,
                  ease: "easeOut",
                }}
                className="absolute w-2 h-2 bg-yellow-400 rounded-full"
              />
            ))}
          </motion.div>
        )}

        <div className="flex items-center gap-3">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 15,
              delay: 0.2,
            }}
            className={`p-2 rounded-full ${getBgColor()}`}
          >
            <ArrowIcon className={`w-5 h-5 ${getColor()}`} />
          </motion.div>

          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <motion.span
                className={`text-2xl font-bold ${getColor()}`}
                data-testid="score-delta"
              >
                {scoreDelta > 0 && "+"}
                <motion.span>{displayValue}</motion.span>
              </motion.span>
              <span className="text-sm text-muted-foreground">points</span>
              {isPR && (
                <motion.div
                  initial={{ scale: 0, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 10,
                    delay: 0.3,
                  }}
                >
                  <Badge
                    variant="default"
                    className="gap-1 bg-gradient-to-r from-yellow-500 to-orange-500"
                    data-testid="badge-pr"
                  >
                    <Sparkles className="w-3 h-3" />
                    Personal Record
                  </Badge>
                </motion.div>
              )}
            </div>

            <motion.p
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="text-sm text-muted-foreground mt-1"
              data-testid="context-message"
            >
              {getContextMessage()}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="flex items-center gap-4 mt-2 text-xs text-muted-foreground"
            >
              <span data-testid="previous-score">
                Previous:{" "}
                <strong className="text-foreground">{previousScore}</strong>
              </span>
              <span data-testid="average-score">
                Average:{" "}
                <strong className="text-foreground">{averageScore}</strong>
              </span>
              <span data-testid="current-score">
                Current:{" "}
                <strong
                  className={
                    scoreDelta >= 0 ? "text-green-500" : "text-foreground"
                  }
                >
                  {currentScore}
                </strong>
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
