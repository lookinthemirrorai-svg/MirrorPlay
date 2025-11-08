import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface AvatarProps {
  state: "idle" | "speaking" | "listening";
  className?: string;
}

export default function Avatar({ state, className = "" }: AvatarProps) {
  const [mouthShape, setMouthShape] = useState(0);
  const [blinkState, setBlinkState] = useState(false);

  // Lip-sync animation - cycle through mouth shapes when speaking
  useEffect(() => {
    if (state === "speaking") {
      const interval = setInterval(() => {
        setMouthShape((prev) => (prev + 1) % 4);
      }, 150); // Change mouth shape every 150ms for natural speech rhythm
      return () => clearInterval(interval);
    } else {
      setMouthShape(0); // Reset to neutral
    }
  }, [state]);

  // Blinking animation for idle state
  useEffect(() => {
    if (state === "idle") {
      const blinkInterval = setInterval(() => {
        setBlinkState(true);
        setTimeout(() => setBlinkState(false), 150);
      }, 3000); // Blink every 3 seconds
      return () => clearInterval(blinkInterval);
    }
  }, [state]);

  // Mouth SVG paths for different shapes (lip-sync)
  const mouthPaths = {
    neutral: "M 70 105 Q 100 105 130 105", // Straight line
    open1: "M 70 105 Q 100 115 130 105", // Slightly open
    open2: "M 70 105 Q 100 125 130 105", // More open
    open3: "M 70 100 Q 100 120 130 100", // Wide open
  };

  const getMouthPath = () => {
    if (state === "speaking") {
      const shapes = ["neutral", "open1", "open2", "open3"] as const;
      return mouthPaths[shapes[mouthShape]];
    }
    return mouthPaths.neutral;
  };

  // Eye heights based on state
  const getEyeHeight = () => {
    if (blinkState) return 2;
    if (state === "listening") return 16; // Slightly wider
    return 14; // Default
  };

  return (
    <div 
      className={`flex items-center justify-center ${className}`}
      data-testid="avatar-container"
    >
      <motion.div
        className="relative"
        initial={{ scale: 1 }}
        animate={{
          scale: state === "idle" ? [1, 1.02, 1] : 1,
          rotate: state === "listening" ? 3 : 0,
        }}
        transition={
          state === "idle"
            ? {
                scale: {
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              }
            : {
                type: "spring",
                stiffness: 300,
                damping: 20,
              }
        }
      >
        <svg
          width="200"
          height="200"
          viewBox="0 0 200 200"
          className="drop-shadow-lg"
          data-testid={`avatar-${state}`}
        >
          {/* Outer glow */}
          <defs>
            <radialGradient id="avatarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="hsl(var(--mirror-glow))" stopOpacity="0.4" />
              <stop offset="50%" stopColor="hsl(var(--mirror-glow-secondary))" stopOpacity="0.3" />
              <stop offset="100%" stopColor="hsl(var(--mirror-glow-secondary))" stopOpacity="0.1" />
            </radialGradient>
            <radialGradient id="faceGradient" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="hsl(var(--mirror-glow))" stopOpacity="0.15" />
              <stop offset="100%" stopColor="hsl(var(--mirror-glow-secondary))" stopOpacity="0.25" />
            </radialGradient>
          </defs>

          {/* Glowing background circle */}
          <motion.circle
            cx="100"
            cy="100"
            r="95"
            fill="url(#avatarGlow)"
            animate={{
              scale: state === "speaking" ? [1, 1.05, 1] : 1,
            }}
            transition={{
              duration: 0.3,
              repeat: state === "speaking" ? Infinity : 0,
            }}
          />

          {/* Main face background */}
          <circle
            cx="100"
            cy="100"
            r="85"
            fill="url(#faceGradient)"
            className="dark:opacity-90"
          />

          {/* Face border */}
          <circle
            cx="100"
            cy="100"
            r="85"
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="2"
            opacity="0.3"
          />

          {/* Left eye */}
          <motion.ellipse
            cx="70"
            cy="80"
            rx="8"
            ry={getEyeHeight()}
            fill="hsl(var(--foreground))"
            animate={{ ry: getEyeHeight() }}
            transition={{ duration: 0.15 }}
          />

          {/* Right eye */}
          <motion.ellipse
            cx="130"
            cy="80"
            rx="8"
            ry={getEyeHeight()}
            fill="hsl(var(--foreground))"
            animate={{ ry: getEyeHeight() }}
            transition={{ duration: 0.15 }}
          />

          {/* Eye highlights for friendliness */}
          <circle cx="73" cy="77" r="3" fill="hsl(var(--background))" opacity="0.8" />
          <circle cx="133" cy="77" r="3" fill="hsl(var(--background))" opacity="0.8" />

          {/* Mouth - animated path */}
          <motion.path
            d={getMouthPath()}
            fill="none"
            stroke="hsl(var(--foreground))"
            strokeWidth="3"
            strokeLinecap="round"
            animate={{ d: getMouthPath() }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 25,
            }}
          />

          {/* Speaking state - sound waves */}
          <AnimatePresence>
            {state === "speaking" && (
              <>
                <motion.circle
                  cx="100"
                  cy="100"
                  r="100"
                  fill="none"
                  stroke="hsl(var(--mirror-glow))"
                  strokeWidth="2"
                  initial={{ scale: 0.85, opacity: 0.6 }}
                  animate={{ scale: 1.1, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
                <motion.circle
                  cx="100"
                  cy="100"
                  r="100"
                  fill="none"
                  stroke="hsl(var(--mirror-glow-secondary))"
                  strokeWidth="2"
                  initial={{ scale: 0.85, opacity: 0.6 }}
                  animate={{ scale: 1.1, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: 0.5,
                  }}
                />
              </>
            )}
          </AnimatePresence>

          {/* Listening state - attention indicator */}
          <AnimatePresence>
            {state === "listening" && (
              <motion.circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="hsl(var(--accent))"
                strokeWidth="2"
                strokeDasharray="4 4"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            )}
          </AnimatePresence>
        </svg>
      </motion.div>
    </div>
  );
}
