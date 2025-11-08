import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

// Future feature: Avatar customization
// SECURITY NOTE: Avatar images based on real people must:
// 1. Be stored locally only (localStorage/IndexedDB)
// 2. Never be transmitted to servers
// 3. Never be shareable with other users
// 4. Include user consent verification before capture
interface AvatarCustomization {
  enabled: boolean;
  type?: "default" | "generated" | "photo";
  prompt?: string; // For AI-generated avatars (future)
  imageData?: string; // For photo-based avatars (future, local-only)
  skinTone?: "light" | "medium" | "tan" | "dark";
  hairColor?: "blonde" | "brown" | "black" | "red" | "gray";
  hairStyle?: "short" | "medium" | "long";
}

interface AvatarProps {
  state: "idle" | "speaking" | "listening";
  className?: string;
  customization?: AvatarCustomization;
}

export default function Avatar({ 
  state, 
  className = "",
  customization = { enabled: false } 
}: AvatarProps) {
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

  // Skin tone colors
  const skinTones = {
    light: "hsl(30, 60%, 90%)",
    medium: "hsl(25, 50%, 75%)",
    tan: "hsl(20, 45%, 60%)",
    dark: "hsl(20, 40%, 45%)",
  };

  const skinTone = skinTones[customization.skinTone || "medium"];

  // Mouth SVG paths for different shapes (lip-sync)
  const mouthPaths = {
    neutral: "M 70 115 Q 100 120 130 115", // Gentle smile
    open1: "M 70 115 Q 100 125 130 115", // Slightly open
    open2: "M 70 115 Q 100 135 130 115", // More open
    open3: "M 70 110 Q 100 130 130 110", // Wide open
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
    if (state === "listening") return 16; // Slightly wider, attentive
    return 14; // Default
  };

  // Eyebrow position based on state
  const getEyebrowY = () => {
    if (state === "listening") return 52; // Raised slightly when listening
    return 55; // Default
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
          {/* Gradients and filters */}
          <defs>
            <radialGradient id="avatarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="hsl(var(--mirror-glow))" stopOpacity="0.4" />
              <stop offset="50%" stopColor="hsl(var(--mirror-glow-secondary))" stopOpacity="0.3" />
              <stop offset="100%" stopColor="hsl(var(--mirror-glow-secondary))" stopOpacity="0.1" />
            </radialGradient>
            <radialGradient id="faceGradient" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor={skinTone} stopOpacity="1" />
              <stop offset="100%" stopColor={skinTone} stopOpacity="0.9" />
            </radialGradient>
            <linearGradient id="hairGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="hsl(25, 20%, 30%)" />
              <stop offset="100%" stopColor="hsl(25, 20%, 20%)" />
            </linearGradient>
            <filter id="softShadow">
              <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
              <feOffset dx="0" dy="1" result="offsetblur"/>
              <feComponentTransfer>
                <feFuncA type="linear" slope="0.2"/>
              </feComponentTransfer>
              <feMerge>
                <feMergeNode/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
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

          {/* Hair (back layer) */}
          <ellipse
            cx="100"
            cy="65"
            rx="65"
            ry="55"
            fill="url(#hairGradient)"
            filter="url(#softShadow)"
          />

          {/* Main face - oval shape for more human appearance */}
          <ellipse
            cx="100"
            cy="105"
            rx="60"
            ry="70"
            fill="url(#faceGradient)"
            stroke="hsl(var(--border))"
            strokeWidth="1"
            opacity="0.95"
          />

          {/* Neck */}
          <rect
            x="85"
            y="165"
            width="30"
            height="20"
            fill={skinTone}
            opacity="0.9"
          />

          {/* Cheek blush - adds warmth and friendliness */}
          <ellipse
            cx="65"
            cy="110"
            rx="15"
            ry="10"
            fill="hsl(0, 60%, 70%)"
            opacity="0.15"
          />
          <ellipse
            cx="135"
            cy="110"
            rx="15"
            ry="10"
            fill="hsl(0, 60%, 70%)"
            opacity="0.15"
          />

          {/* Eyebrows - add expression and humanity */}
          <motion.path
            d={`M 60 ${getEyebrowY()} Q 75 ${getEyebrowY() - 3} 90 ${getEyebrowY()}`}
            fill="none"
            stroke="hsl(25, 20%, 25%)"
            strokeWidth="3"
            strokeLinecap="round"
            animate={{ d: `M 60 ${getEyebrowY()} Q 75 ${getEyebrowY() - 3} 90 ${getEyebrowY()}` }}
            transition={{ duration: 0.2 }}
          />
          <motion.path
            d={`M 110 ${getEyebrowY()} Q 125 ${getEyebrowY() - 3} 140 ${getEyebrowY()}`}
            fill="none"
            stroke="hsl(25, 20%, 25%)"
            strokeWidth="3"
            strokeLinecap="round"
            animate={{ d: `M 110 ${getEyebrowY()} Q 125 ${getEyebrowY() - 3} 140 ${getEyebrowY()}` }}
            transition={{ duration: 0.2 }}
          />

          {/* Eyes - larger and more expressive */}
          <g filter="url(#softShadow)">
            {/* Left eye white */}
            <ellipse
              cx="75"
              cy="85"
              rx="12"
              ry="14"
              fill="white"
            />
            {/* Left eye iris */}
            <motion.ellipse
              cx="75"
              cy="85"
              rx="8"
              ry={getEyeHeight()}
              fill="hsl(200, 50%, 40%)"
              animate={{ ry: getEyeHeight() }}
              transition={{ duration: 0.15 }}
            />
            {/* Left eye pupil */}
            <motion.ellipse
              cx="75"
              cy="85"
              rx="4"
              ry={getEyeHeight() * 0.5}
              fill="hsl(0, 0%, 10%)"
              animate={{ ry: getEyeHeight() * 0.5 }}
              transition={{ duration: 0.15 }}
            />

            {/* Right eye white */}
            <ellipse
              cx="125"
              cy="85"
              rx="12"
              ry="14"
              fill="white"
            />
            {/* Right eye iris */}
            <motion.ellipse
              cx="125"
              cy="85"
              rx="8"
              ry={getEyeHeight()}
              fill="hsl(200, 50%, 40%)"
              animate={{ ry: getEyeHeight() }}
              transition={{ duration: 0.15 }}
            />
            {/* Right eye pupil */}
            <motion.ellipse
              cx="125"
              cy="85"
              rx="4"
              ry={getEyeHeight() * 0.5}
              fill="hsl(0, 0%, 10%)"
              animate={{ ry: getEyeHeight() * 0.5 }}
              transition={{ duration: 0.15 }}
            />
          </g>

          {/* Eye highlights for life and friendliness */}
          <circle cx="77" cy="82" r="3" fill="white" opacity="0.9" />
          <circle cx="127" cy="82" r="3" fill="white" opacity="0.9" />
          <circle cx="73" cy="86" r="1.5" fill="white" opacity="0.7" />
          <circle cx="123" cy="86" r="1.5" fill="white" opacity="0.7" />

          {/* Nose - simple and friendly */}
          <path
            d="M 100 95 L 95 105 L 100 107 L 105 105 Z"
            fill={skinTone}
            opacity="0.6"
            filter="url(#softShadow)"
          />
          <ellipse
            cx="95"
            cy="105"
            rx="2"
            ry="3"
            fill="hsl(0, 20%, 40%)"
            opacity="0.2"
          />
          <ellipse
            cx="105"
            cy="105"
            rx="2"
            ry="3"
            fill="hsl(0, 20%, 40%)"
            opacity="0.2"
          />

          {/* Mouth - warm smile with depth */}
          <motion.path
            d={getMouthPath()}
            fill="none"
            stroke="hsl(0, 40%, 50%)"
            strokeWidth="3"
            strokeLinecap="round"
            animate={{ d: getMouthPath() }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 25,
            }}
          />
          {/* Mouth depth/shadow */}
          <motion.path
            d={state === "speaking" && mouthShape > 1 
              ? "M 85 120 Q 100 128 115 120" 
              : "M 85 120 Q 100 122 115 120"
            }
            fill="hsl(0, 30%, 30%)"
            opacity="0.15"
            animate={{ 
              d: state === "speaking" && mouthShape > 1 
                ? "M 85 120 Q 100 128 115 120" 
                : "M 85 120 Q 100 122 115 120"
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

/*
 * FUTURE FEATURE: Custom Avatar System
 * 
 * Planned features (to be activated in future release):
 * 
 * 1. Text-to-Image Avatar Generation:
 *    - User describes desired avatar appearance
 *    - Use image generation API to create custom avatar
 *    - Store in IndexedDB (local only)
 * 
 * 2. Photo-Based Avatars:
 *    - Camera capture or file upload
 *    - Privacy-first: images stored in IndexedDB only
 *    - Never transmitted to servers
 *    - Cannot be shared with other users
 * 
 * 3. Avatar Library:
 *    - Pre-designed diverse avatars
 *    - Different ages, ethnicities, styles
 *    - All stored locally
 * 
 * SECURITY & PRIVACY SAFEGUARDS:
 * 
 * A. Photo-Based Avatars:
 *    - Explicit user consent before camera/upload access
 *    - Warning: "Your photo stays on this device only"
 *    - IndexedDB storage (never localStorage for size reasons)
 *    - Automatic deletion on logout/clear data
 *    - No server upload capability
 *    - No sharing buttons/features
 *    - Watermark: "Private - Device Only"
 * 
 * B. Generated Avatars:
 *    - Generation happens server-side (can be shared safely)
 *    - Cached locally for performance
 *    - User owns generated images
 * 
 * C. Implementation Notes:
 *    - Check for IndexedDB support
 *    - Implement quota management
 *    - Add data export (for user backup)
 *    - Clear data on uninstall
 * 
 * Example IndexedDB Schema:
 * {
 *   storeName: "avatarImages",
 *   keyPath: "id",
 *   indexes: [
 *     { name: "userId", keyPath: "userId", unique: false },
 *     { name: "type", keyPath: "type", unique: false }
 *   ]
 * }
 * 
 * Object structure:
 * {
 *   id: string,
 *   userId: string,
 *   type: "photo" | "generated",
 *   imageData: Blob,
 *   createdAt: timestamp,
 *   isPrivate: boolean,
 *   consentGiven: boolean,
 *   metadata: {
 *     prompt?: string,
 *     source?: "camera" | "upload"
 *   }
 * }
 */
