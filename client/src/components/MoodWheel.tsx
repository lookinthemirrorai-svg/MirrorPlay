import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Heart,
  Shield,
  Handshake,
  Target,
  MessageSquare,
  Ear,
  Lightbulb,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Category {
  id: string;
  name: string;
  icon: LucideIcon;
  color: string;
  textColor: string;
}

const categories: Category[] = [
  {
    id: "workplace",
    name: "Workplace",
    icon: Briefcase,
    color: "hsl(210, 100%, 60%)",
    textColor: "hsl(210, 100%, 20%)",
  },
  {
    id: "relationships",
    name: "Relationships",
    icon: Heart,
    color: "hsl(330, 100%, 70%)",
    textColor: "hsl(330, 100%, 25%)",
  },
  {
    id: "boundaries",
    name: "Boundaries",
    icon: Shield,
    color: "hsl(270, 70%, 65%)",
    textColor: "hsl(270, 70%, 25%)",
  },
  {
    id: "empathy",
    name: "Empathy",
    icon: Handshake,
    color: "hsl(180, 60%, 55%)",
    textColor: "hsl(180, 60%, 20%)",
  },
  {
    id: "negotiation",
    name: "Negotiation",
    icon: Target,
    color: "hsl(30, 100%, 60%)",
    textColor: "hsl(30, 100%, 20%)",
  },
  {
    id: "apologies",
    name: "Apologies",
    icon: MessageSquare,
    color: "hsl(0, 85%, 65%)",
    textColor: "hsl(0, 85%, 25%)",
  },
  {
    id: "feedback",
    name: "Feedback",
    icon: Ear,
    color: "hsl(50, 100%, 60%)",
    textColor: "hsl(50, 100%, 20%)",
  },
  {
    id: "needs",
    name: "Needs",
    icon: Lightbulb,
    color: "hsl(120, 60%, 55%)",
    textColor: "hsl(120, 60%, 20%)",
  },
];

interface MoodWheelProps {
  selectedCategory: string;
  onAnimationComplete?: () => void;
}

export default function MoodWheel({
  selectedCategory,
  onAnimationComplete,
}: MoodWheelProps) {
  const [isAnimating, setIsAnimating] = useState(true);
  const segmentAngle = 360 / categories.length;

  // Find the index of the selected category
  const selectedIndex = categories.findIndex(
    (cat) => cat.id === selectedCategory,
  );

  // Calculate rotation needed to land on selected category
  // We want the selected segment to be at the top (12 o'clock position)
  // Rotate so that the center of the selected segment is at 270 degrees (top)
  const targetRotation = -selectedIndex * segmentAngle - segmentAngle / 2 + 90;

  // Add extra spins for the animation
  const totalRotation = targetRotation + 720; // 2 full rotations + landing position

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAnimating(false);
      onAnimationComplete?.();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onAnimationComplete]);

  const createSegmentPath = (index: number) => {
    const startAngle = index * segmentAngle;
    const endAngle = startAngle + segmentAngle;
    const radius = 100;
    const innerRadius = 0;

    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (endAngle - 90) * (Math.PI / 180);

    const x1 = 150 + radius * Math.cos(startRad);
    const y1 = 150 + radius * Math.sin(startRad);
    const x2 = 150 + radius * Math.cos(endRad);
    const y2 = 150 + radius * Math.sin(endRad);

    const largeArc = segmentAngle > 180 ? 1 : 0;

    return `M 150 150 L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  const getIconPosition = (index: number) => {
    const angle = index * segmentAngle + segmentAngle / 2 - 90;
    const rad = angle * (Math.PI / 180);
    const radius = 70;
    const x = 150 + radius * Math.cos(rad);
    const y = 150 + radius * Math.sin(rad);
    return { x, y, angle: angle + 90 };
  };

  return (
    <div
      className="flex justify-center items-center py-8"
      data-testid="container-mood-wheel"
    >
      <motion.div
        className="relative w-full max-w-[300px] md:max-w-[400px] aspect-square"
        initial={{ rotate: 0 }}
        animate={{ rotate: totalRotation }}
        transition={{
          duration: 2.5,
          ease: [0.43, 0.13, 0.23, 0.96],
        }}
        data-testid="wheel-rotating"
      >
        <svg
          viewBox="0 0 300 300"
          className="w-full h-full drop-shadow-lg"
          style={{ filter: "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))" }}
        >
          {categories.map((category, index) => {
            const isSelected = category.id === selectedCategory;
            return (
              <g key={category.id}>
                <path
                  d={createSegmentPath(index)}
                  fill={category.color}
                  stroke="white"
                  strokeWidth="2"
                  opacity={isAnimating ? 1 : isSelected ? 1 : 0.6}
                  data-testid={`segment-${category.id}`}
                />
              </g>
            );
          })}

          {categories.map((category, index) => {
            const { x, y, angle } = getIconPosition(index);
            const Icon = category.icon;
            const isSelected = category.id === selectedCategory;

            return (
              <g key={`icon-${category.id}`}>
                <foreignObject
                  x={x - 20}
                  y={y - 20}
                  width="40"
                  height="40"
                  style={{ overflow: "visible" }}
                >
                  <div
                    className="flex items-center justify-center w-full h-full"
                    style={{
                      transform: `rotate(${-totalRotation}deg)`,
                      transition:
                        "transform 2.5s cubic-bezier(0.43, 0.13, 0.23, 0.96)",
                    }}
                  >
                    <Icon
                      className="w-6 h-6 md:w-8 md:h-8"
                      style={{
                        color: category.textColor,
                        opacity: isAnimating ? 1 : isSelected ? 1 : 0.7,
                      }}
                      strokeWidth={2.5}
                    />
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>

        {/* Center circle with selected category name */}
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-background rounded-full w-20 h-20 md:w-24 md:h-24 flex items-center justify-center border-4 border-white shadow-lg"
          style={{
            transform: `translate(-50%, -50%) rotate(${-totalRotation}deg)`,
            transition: "transform 2.5s cubic-bezier(0.43, 0.13, 0.23, 0.96)",
          }}
          data-testid="wheel-center"
        >
          <div className="text-center">
            <div className="text-xs md:text-sm font-semibold text-foreground">
              {!isAnimating &&
                categories.find((c) => c.id === selectedCategory)?.name}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
