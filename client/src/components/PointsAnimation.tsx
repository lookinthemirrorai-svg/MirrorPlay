import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

interface PointsAnimationProps {
  newPoints: number;
  onComplete: () => void;
  targetRef: React.RefObject<HTMLDivElement>;
}

interface Position {
  x: number;
  y: number;
}

const getRandomStartPosition = (): Position => {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const positions = [
    { x: -100, y: -100 },
    { x: viewportWidth + 100, y: -100 },
    { x: -100, y: viewportHeight + 100 },
    { x: viewportWidth + 100, y: viewportHeight + 100 },
  ];
  return positions[Math.floor(Math.random() * positions.length)];
};

const getTargetPosition = (
  targetRef: React.RefObject<HTMLDivElement>,
): Position => {
  if (!targetRef.current) {
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }
  const rect = targetRef.current.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
};

export default function PointsAnimation({
  newPoints,
  onComplete,
  targetRef,
}: PointsAnimationProps) {
  const [startPos] = useState<Position>(getRandomStartPosition);
  const [targetPos, setTargetPos] = useState<Position>({ x: 0, y: 0 });
  const [showParticles, setShowParticles] = useState(false);

  useEffect(() => {
    setTargetPos(getTargetPosition(targetRef));
  }, [targetRef]);

  const midX = (startPos.x + targetPos.x) / 2;
  const midY = (startPos.y + targetPos.y) / 2;
  const curveOffset = 150;

  return (
    <AnimatePresence>
      <motion.div
        initial={{
          x: startPos.x,
          y: startPos.y,
          scale: 0.5,
          opacity: 0,
        }}
        animate={{
          x: [startPos.x, midX + curveOffset, targetPos.x],
          y: [startPos.y, midY - curveOffset, targetPos.y],
          scale: [0.5, 1.2, 0.3],
          opacity: [0, 1, 1],
        }}
        exit={{
          scale: 0,
          opacity: 0,
        }}
        transition={{
          duration: 0.6,
          ease: [0.34, 1.56, 0.64, 1],
          times: [0, 0.5, 1],
        }}
        onAnimationComplete={() => {
          setShowParticles(true);
          setTimeout(onComplete, 400);
        }}
        className="fixed pointer-events-none z-50"
        style={{
          transformOrigin: "center center",
        }}
      >
        <div className="relative">
          <motion.div
            animate={{
              rotate: [0, 10, -10, 5, -5, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 0.4,
              delay: 0.8,
            }}
            className="text-6xl font-bold text-yellow-500 drop-shadow-[0_0_20px_rgba(234,179,8,0.8)]"
            style={{
              textShadow: "0 0 30px rgba(234, 179, 8, 0.6)",
            }}
          >
            +{newPoints}
          </motion.div>

          {showParticles && (
            <div className="absolute inset-0">
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{
                    x: 0,
                    y: 0,
                    opacity: 1,
                    scale: 1,
                  }}
                  animate={{
                    x: Math.cos((i * Math.PI * 2) / 8) * 60,
                    y: Math.sin((i * Math.PI * 2) / 8) * 60,
                    opacity: 0,
                    scale: 0,
                  }}
                  transition={{
                    duration: 0.6,
                    ease: "easeOut",
                  }}
                  className="absolute top-1/2 left-1/2"
                >
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
