import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface AvatarProps {
  state: "idle" | "speaking" | "listening";
  className?: string;
}

// Future feature: Avatar customization (inactive)
// interface AvatarCustomization {
//   skinTone: "light" | "medium" | "tan" | "brown" | "dark";
//   hairColor: "blonde" | "brown" | "black" | "red" | "gray";
//   hairStyle: "short" | "medium" | "long" | "bald";
//   eyeColor: "blue" | "brown" | "green" | "hazel";
//   customPrompt?: string; // AI-generated avatar based on description
//   selfieData?: string; // Base64 image data (stored locally only, never shared)
// }

export default function Avatar({ state, className = "" }: AvatarProps) {
  const [mouthShape, setMouthShape] = useState(0);
  const [blinkState, setBlinkState] = useState(false);

  // Lip-sync animation - cycle through mouth shapes when speaking
  useEffect(() => {
    if (state === "speaking") {
      const interval = setInterval(() => {
        setMouthShape((prev) => (prev + 1) % 4);
      }, 150);
      return () => clearInterval(interval);
    } else {
      setMouthShape(0);
    }
  }, [state]);

  // Blinking animation for idle state
  useEffect(() => {
    if (state === "idle") {
      const blinkInterval = setInterval(() => {
        setBlinkState(true);
        setTimeout(() => setBlinkState(false), 150);
      }, 3000);
      return () => clearInterval(blinkInterval);
    }
  }, [state]);

  // Mouth SVG paths for realistic lip-sync
  const mouthPaths = {
    neutral: "M 85 140 Q 100 143 115 140", // Gentle smile
    open1: "M 85 140 Q 100 148 115 140", // Slightly open
    open2: "M 82 138 Q 100 155 118 138", // More open
    open3: "M 80 135 Q 100 160 120 135", // Wide open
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
    if (state === "listening") return 18;
    return 16;
  };

  // Realistic skin tone (warm, approachable)
  const skinTone = "#F4C6A8";
  const skinShadow = "#D9A88A";
  const skinHighlight = "#FFDFC9";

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
          className="drop-shadow-2xl"
          data-testid={`avatar-${state}`}
        >
          <defs>
            {/* Gradient for face depth */}
            <radialGradient id="faceGradient" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor={skinHighlight} />
              <stop offset="70%" stopColor={skinTone} />
              <stop offset="100%" stopColor={skinShadow} />
            </radialGradient>

            {/* Gradient for neck shadow */}
            <linearGradient id="neckGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={skinShadow} />
              <stop offset="100%" stopColor={skinTone} />
            </linearGradient>

            {/* Soft glow effect */}
            <radialGradient id="avatarGlow" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor="hsl(var(--mirror-glow))"
                stopOpacity="0.3"
              />
              <stop
                offset="100%"
                stopColor="hsl(var(--mirror-glow-secondary))"
                stopOpacity="0.1"
              />
            </radialGradient>
          </defs>

          {/* Glowing aura */}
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

          {/* Neck */}
          <path
            d="M 75 160 Q 80 180 100 185 Q 120 180 125 160 L 125 145 L 75 145 Z"
            fill="url(#neckGradient)"
          />

          {/* Shoulders */}
          <ellipse cx="100" cy="190" rx="60" ry="25" fill={skinShadow} />

          {/* Hair (back layer) */}
          <ellipse cx="100" cy="55" rx="68" ry="60" fill="#5A3E2B" />

          {/* Face - main shape */}
          <ellipse
            cx="100"
            cy="100"
            rx="60"
            ry="70"
            fill="url(#faceGradient)"
          />

          {/* Forehead highlight */}
          <ellipse
            cx="100"
            cy="70"
            rx="35"
            ry="25"
            fill={skinHighlight}
            opacity="0.4"
          />

          {/* Cheekbones (subtle shading) */}
          <ellipse
            cx="65"
            cy="110"
            rx="15"
            ry="20"
            fill={skinShadow}
            opacity="0.2"
          />
          <ellipse
            cx="135"
            cy="110"
            rx="15"
            ry="20"
            fill={skinShadow}
            opacity="0.2"
          />

          {/* Nose */}
          <path
            d="M 100 90 L 98 115 Q 100 118 102 115 Z"
            fill={skinShadow}
            opacity="0.3"
          />
          <ellipse
            cx="95"
            cy="115"
            rx="4"
            ry="5"
            fill={skinShadow}
            opacity="0.4"
          />
          <ellipse
            cx="105"
            cy="115"
            rx="4"
            ry="5"
            fill={skinShadow}
            opacity="0.4"
          />

          {/* Eyebrows */}
          <motion.path
            d="M 60 75 Q 70 73 80 75"
            fill="none"
            stroke="#4A3528"
            strokeWidth="3"
            strokeLinecap="round"
            animate={{
              d:
                state === "listening"
                  ? "M 60 73 Q 70 71 80 73"
                  : "M 60 75 Q 70 73 80 75",
            }}
            transition={{ duration: 0.2 }}
          />
          <motion.path
            d="M 120 75 Q 130 73 140 75"
            fill="none"
            stroke="#4A3528"
            strokeWidth="3"
            strokeLinecap="round"
            animate={{
              d:
                state === "listening"
                  ? "M 120 73 Q 130 71 140 73"
                  : "M 120 75 Q 130 73 140 75",
            }}
            transition={{ duration: 0.2 }}
          />

          {/* Eyes - white of the eye */}
          <motion.ellipse
            cx="70"
            cy="92"
            rx="12"
            ry={getEyeHeight()}
            fill="white"
            animate={{ ry: getEyeHeight() }}
            transition={{ duration: 0.15 }}
          />
          <motion.ellipse
            cx="130"
            cy="92"
            rx="12"
            ry={getEyeHeight()}
            fill="white"
            animate={{ ry: getEyeHeight() }}
            transition={{ duration: 0.15 }}
          />

          {/* Iris - warm brown */}
          <motion.circle
            cx="70"
            cy="92"
            r={blinkState ? 0 : 7}
            fill="#6B4423"
            animate={{ r: blinkState ? 0 : 7 }}
            transition={{ duration: 0.15 }}
          />
          <motion.circle
            cx="130"
            cy="92"
            r={blinkState ? 0 : 7}
            fill="#6B4423"
            animate={{ r: blinkState ? 0 : 7 }}
            transition={{ duration: 0.15 }}
          />

          {/* Pupils */}
          <motion.circle
            cx="70"
            cy="92"
            r={blinkState ? 0 : 4}
            fill="#1A1A1A"
            animate={{ r: blinkState ? 0 : 4 }}
            transition={{ duration: 0.15 }}
          />
          <motion.circle
            cx="130"
            cy="92"
            r={blinkState ? 0 : 4}
            fill="#1A1A1A"
            animate={{ r: blinkState ? 0 : 4 }}
            transition={{ duration: 0.15 }}
          />

          {/* Eye highlights for life and warmth */}
          <motion.circle
            cx="72"
            cy="89"
            r={blinkState ? 0 : 2.5}
            fill="white"
            opacity="0.9"
            animate={{ r: blinkState ? 0 : 2.5 }}
            transition={{ duration: 0.15 }}
          />
          <motion.circle
            cx="132"
            cy="89"
            r={blinkState ? 0 : 2.5}
            fill="white"
            opacity="0.9"
            animate={{ r: blinkState ? 0 : 2.5 }}
            transition={{ duration: 0.15 }}
          />

          {/* Upper eyelids */}
          <motion.path
            d="M 58 92 Q 70 88 82 92"
            fill="none"
            stroke={skinShadow}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.6"
          />
          <motion.path
            d="M 118 92 Q 130 88 142 92"
            fill="none"
            stroke={skinShadow}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.6"
          />

          {/* Mouth with more detail */}
          <motion.path
            d={getMouthPath()}
            fill="none"
            stroke="#A65E4E"
            strokeWidth="2.5"
            strokeLinecap="round"
            animate={{ d: getMouthPath() }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 25,
            }}
          />

          {/* Chin shadow for definition */}
          <ellipse
            cx="100"
            cy="155"
            rx="25"
            ry="12"
            fill={skinShadow}
            opacity="0.15"
          />

          {/* Hair (front layer - bangs) */}
          <path
            d="M 40 75 Q 50 45 70 40 Q 85 38 100 40 Q 115 38 130 40 Q 150 45 160 75 L 155 70 Q 145 50 130 48 Q 115 47 100 48 Q 85 47 70 48 Q 55 50 45 70 Z"
            fill="#5A3E2B"
          />

          {/* Hair texture highlights */}
          <path
            d="M 75 45 Q 80 42 85 45"
            fill="none"
            stroke="#6B4E3D"
            strokeWidth="2"
            opacity="0.5"
          />
          <path
            d="M 115 45 Q 120 42 125 45"
            fill="none"
            stroke="#6B4E3D"
            strokeWidth="2"
            opacity="0.5"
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
                  animate={{ scale: 1.15, opacity: 0 }}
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
                  animate={{ scale: 1.15, opacity: 0 }}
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
