import { motion } from "framer-motion";

interface ProgressMeterProps {
  score: number;
  label: string;
  className?: string;
}

export default function ProgressMeter({
  score,
  label,
  className = "",
}: ProgressMeterProps) {
  const percentage = Math.max(0, Math.min(100, score));

  const getToneColor = (tone: string) => {
    const toneColors: Record<string, string> = {
      calm: "bg-emerald-400",
      curious: "bg-amber-400",
      neutral: "bg-accent",
      defensive: "bg-rose-400",
      tense: "bg-red-400",
    };
    return toneColors[tone.toLowerCase()] || "bg-primary";
  };

  return (
    <div className={`w-full ${className}`}>
      <div className="bg-secondary rounded-xl p-1">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={`h-3 rounded-lg ${getToneColor(label)}`}
        />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm font-medium capitalize">{label}</span>
        <span className="text-sm text-muted-foreground">{percentage}/100</span>
      </div>
    </div>
  );
}
