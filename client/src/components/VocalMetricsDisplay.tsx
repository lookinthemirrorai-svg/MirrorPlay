import { motion } from "framer-motion";
import { Activity, Volume2, Gauge } from "lucide-react";

interface VocalMetricsDisplayProps {
  pitch: number; // Hz
  volume: number; // dB
  speakingRate: number; // WPM
  isActive: boolean;
}

export default function VocalMetricsDisplay({
  pitch,
  volume,
  speakingRate,
  isActive,
}: VocalMetricsDisplayProps) {
  // Target ranges for good communication
  const pitchTarget = { min: 180, max: 220, ideal: 200 };
  const volumeTarget = { min: -12, max: -6, ideal: -8 };
  const rateTarget = { min: 120, max: 160, ideal: 140 };

  const getPitchStatus = () => {
    if (!isActive || pitch === 0) return "inactive";
    if (pitch >= pitchTarget.min && pitch <= pitchTarget.max) return "good";
    if (pitch < 150) return "too-low";
    return "too-high";
  };

  const getVolumeStatus = () => {
    if (!isActive) return "inactive";
    if (volume >= volumeTarget.min && volume <= volumeTarget.max) return "good";
    if (volume < -20) return "too-low";
    return "too-high";
  };

  const getRateStatus = () => {
    if (!isActive || speakingRate === 0) return "inactive";
    if (speakingRate >= rateTarget.min && speakingRate <= rateTarget.max)
      return "good";
    if (speakingRate < rateTarget.min) return "too-slow";
    return "too-fast";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "good":
        return "text-green-500";
      case "too-low":
      case "too-high":
      case "too-slow":
      case "too-fast":
        return "text-yellow-500";
      default:
        return "text-muted-foreground";
    }
  };

  const pitchStatus = getPitchStatus();
  const volumeStatus = getVolumeStatus();
  const rateStatus = getRateStatus();

  return (
    <div className="grid grid-cols-3 gap-3">
      {/* Pitch */}
      <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-accent/10">
        <div className="flex items-center gap-2">
          <Activity className={`w-4 h-4 ${getStatusColor(pitchStatus)}`} />
          <span className="text-xs font-medium text-muted-foreground">
            Pitch
          </span>
        </div>
        <motion.div
          className={`text-2xl font-semibold ${getStatusColor(pitchStatus)}`}
          key={pitch}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
        >
          {isActive && pitch > 0 ? `${pitch}Hz` : "---"}
        </motion.div>
        <div className="text-xs text-center text-muted-foreground">
          Target: {pitchTarget.min}-{pitchTarget.max}Hz
        </div>
      </div>

      {/* Volume */}
      <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-accent/10">
        <div className="flex items-center gap-2">
          <Volume2 className={`w-4 h-4 ${getStatusColor(volumeStatus)}`} />
          <span className="text-xs font-medium text-muted-foreground">
            Volume
          </span>
        </div>
        <motion.div
          className={`text-2xl font-semibold ${getStatusColor(volumeStatus)}`}
          key={volume}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
        >
          {isActive ? `${Math.round(volume)}dB` : "---"}
        </motion.div>
        <div className="text-xs text-center text-muted-foreground">
          Target: {volumeTarget.min} to {volumeTarget.max}dB
        </div>
      </div>

      {/* Speaking Rate */}
      <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-accent/10">
        <div className="flex items-center gap-2">
          <Gauge className={`w-4 h-4 ${getStatusColor(rateStatus)}`} />
          <span className="text-xs font-medium text-muted-foreground">
            Pace
          </span>
        </div>
        <motion.div
          className={`text-2xl font-semibold ${getStatusColor(rateStatus)}`}
          key={speakingRate}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
        >
          {speakingRate > 0 ? `${speakingRate}` : "---"}
        </motion.div>
        <div className="text-xs text-center text-muted-foreground">
          Target: {rateTarget.min}-{rateTarget.max} WPM
        </div>
      </div>
    </div>
  );
}
