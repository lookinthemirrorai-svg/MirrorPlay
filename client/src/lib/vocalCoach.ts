// Vocal coaching system that analyzes vocal metrics and generates specific, actionable feedback

export interface VocalMetrics {
  avgPitch: number;
  avgVolume: number;
  speakingRate: number;
  pitchVariance?: number;
  minPitch?: number;
  maxPitch?: number;
  minVolume?: number;
  maxVolume?: number;
  confidenceScore?: number;
}

export interface IdealVocalTargets {
  pitchRange: string;
  volumeRange: string;
  speakingRate: string;
  pitchVariance: string;
}

export interface VocalCoachingResult {
  vocalFeedback: string[];
  confidenceAssessment: 'high' | 'moderate' | 'low';
  idealTargets: IdealVocalTargets;
  overallAssessment: string;
}

// Ideal vocal characteristics for different tones
const TONE_TARGETS: Record<string, {
  pitch: { min: number; max: number; description: string };
  volume: { min: number; max: number; description: string };
  rate: { min: number; max: number; description: string };
  variance: { min: number; max: number; description: string };
}> = {
  calm: {
    pitch: { min: 160, max: 200, description: 'lower, soothing pitch' },
    volume: { min: -18, max: -12, description: 'moderate, steady volume' },
    rate: { min: 110, max: 140, description: 'slower, deliberate pace' },
    variance: { min: 10, max: 25, description: 'low variance for steadiness' },
  },
  assertive: {
    pitch: { min: 170, max: 210, description: 'confident, moderate-low pitch' },
    volume: { min: -15, max: -8, description: 'strong, steady volume' },
    rate: { min: 130, max: 160, description: 'clear, measured pace' },
    variance: { min: 15, max: 30, description: 'controlled variance' },
  },
  empathetic: {
    pitch: { min: 180, max: 230, description: 'warm, moderate pitch with variation' },
    volume: { min: -20, max: -12, description: 'soft to moderate volume' },
    rate: { min: 120, max: 150, description: 'gentle, understanding pace' },
    variance: { min: 25, max: 45, description: 'expressive variance' },
  },
  confident: {
    pitch: { min: 165, max: 205, description: 'steady, authoritative pitch' },
    volume: { min: -14, max: -7, description: 'strong, clear volume' },
    rate: { min: 130, max: 155, description: 'clear, confident pace' },
    variance: { min: 12, max: 28, description: 'controlled variance' },
  },
  curious: {
    pitch: { min: 190, max: 240, description: 'engaged, slightly elevated pitch' },
    volume: { min: -16, max: -10, description: 'energetic volume' },
    rate: { min: 140, max: 170, description: 'interested, lively pace' },
    variance: { min: 20, max: 40, description: 'expressive variance' },
  },
  neutral: {
    pitch: { min: 170, max: 220, description: 'balanced pitch' },
    volume: { min: -18, max: -10, description: 'moderate volume' },
    rate: { min: 120, max: 150, description: 'steady pace' },
    variance: { min: 15, max: 35, description: 'moderate variance' },
  },
  defensive: {
    // These are characteristics to AVOID
    pitch: { min: 220, max: 300, description: 'elevated pitch (to avoid)' },
    volume: { min: -10, max: 0, description: 'loud volume (to avoid)' },
    rate: { min: 160, max: 200, description: 'fast pace (to avoid)' },
    variance: { min: 30, max: 60, description: 'high variance (to avoid)' },
  },
  tense: {
    // These are characteristics to AVOID
    pitch: { min: 210, max: 280, description: 'tense, high pitch (to avoid)' },
    volume: { min: -12, max: 0, description: 'strained volume (to avoid)' },
    rate: { min: 150, max: 190, description: 'rushed pace (to avoid)' },
    variance: { min: 25, max: 50, description: 'erratic variance (to avoid)' },
  },
};

// Default targets for general communication
const DEFAULT_TARGETS = {
  pitch: { min: 170, max: 210, description: 'clear, natural pitch' },
  volume: { min: -16, max: -10, description: 'comfortable volume' },
  rate: { min: 120, max: 150, description: 'natural pace' },
  variance: { min: 15, max: 35, description: 'natural variance' },
};

export function analyzeVocalMetrics(
  metrics: VocalMetrics,
  detectedTone?: string
): VocalCoachingResult {
  const feedback: string[] = [];
  
  // Determine confidence assessment
  const confidenceAssessment = assessConfidence(metrics);
  
  // Get ideal targets for the detected tone
  const toneKey = detectedTone?.toLowerCase() || 'neutral';
  const targets = TONE_TARGETS[toneKey] || DEFAULT_TARGETS;
  
  // Analyze each vocal dimension
  const pitchFeedback = analyzePitch(metrics, targets, detectedTone);
  const volumeFeedback = analyzeVolume(metrics, targets, detectedTone);
  const rateFeedback = analyzeSpeakingRate(metrics, targets, detectedTone);
  const varianceFeedback = analyzeVariance(metrics, targets, detectedTone);
  
  // Add feedback in priority order
  if (pitchFeedback) feedback.push(pitchFeedback);
  if (volumeFeedback) feedback.push(volumeFeedback);
  if (rateFeedback) feedback.push(rateFeedback);
  if (varianceFeedback) feedback.push(varianceFeedback);
  
  // Generate overall assessment
  const overallAssessment = generateOverallAssessment(metrics, targets, detectedTone);
  
  return {
    vocalFeedback: feedback.slice(0, 5), // Limit to 5 tips
    confidenceAssessment,
    idealTargets: {
      pitchRange: `${targets.pitch.min}-${targets.pitch.max} Hz`,
      volumeRange: `${targets.volume.min} to ${targets.volume.max} dB`,
      speakingRate: `${targets.rate.min}-${targets.rate.max} WPM`,
      pitchVariance: `${targets.variance.min}-${targets.variance.max} Hz`,
    },
    overallAssessment,
  };
}

function assessConfidence(metrics: VocalMetrics): 'high' | 'moderate' | 'low' {
  if (metrics.confidenceScore !== undefined) {
    if (metrics.confidenceScore >= 0.8) return 'high';
    if (metrics.confidenceScore >= 0.6) return 'moderate';
    return 'low';
  }
  
  // Fallback: assess based on metric reasonableness
  const hasReasonableMetrics = 
    metrics.avgPitch > 80 && 
    metrics.avgPitch < 400 &&
    metrics.avgVolume > -40 &&
    metrics.speakingRate > 50 &&
    metrics.speakingRate < 250;
  
  return hasReasonableMetrics ? 'moderate' : 'low';
}

function analyzePitch(
  metrics: VocalMetrics,
  targets: typeof DEFAULT_TARGETS,
  tone?: string
): string | null {
  const { avgPitch } = metrics;
  const { min, max, description } = targets.pitch;
  
  if (avgPitch === 0 || avgPitch < 80 || avgPitch > 400) {
    return null; // Invalid data
  }
  
  const isDefensiveOrTense = tone === 'defensive' || tone === 'tense';
  
  if (avgPitch > max) {
    const diff = Math.round(avgPitch - max);
    if (isDefensiveOrTense) {
      return `Your pitch averaged ${Math.round(avgPitch)}Hz, which is elevated. For ${tone} situations, try lowering to ${min}-${max}Hz to sound more composed and grounded.`;
    }
    return `Your pitch averaged ${Math.round(avgPitch)}Hz. Try lowering to ${min}-${max}Hz for ${description}.`;
  }
  
  if (avgPitch < min) {
    const diff = Math.round(min - avgPitch);
    return `Your pitch averaged ${Math.round(avgPitch)}Hz. Consider raising it slightly to ${min}-${max}Hz for better clarity and engagement.`;
  }
  
  // Within range
  return `Excellent pitch control at ${Math.round(avgPitch)}Hz - right in the ideal ${min}-${max}Hz range for ${tone || 'clear communication'}.`;
}

function analyzeVolume(
  metrics: VocalMetrics,
  targets: typeof DEFAULT_TARGETS,
  tone?: string
): string | null {
  const { avgVolume, minVolume, maxVolume } = metrics;
  const { min, max, description } = targets.volume;
  
  if (avgVolume <= -60) {
    return null; // No valid audio detected
  }
  
  const isDefensiveOrTense = tone === 'defensive' || tone === 'tense';
  
  // Check for volume fluctuations
  if (minVolume !== undefined && maxVolume !== undefined) {
    const range = maxVolume - minVolume;
    if (range > 15) {
      if (isDefensiveOrTense) {
        return `Your volume varied significantly (${Math.round(minVolume)}dB to ${Math.round(maxVolume)}dB, range of ${Math.round(range)}dB). Maintain steadier volume around ${min} to ${max}dB to project calmness and control.`;
      }
      return `Your volume fluctuated widely (${Math.round(minVolume)}dB to ${Math.round(maxVolume)}dB). Try maintaining more consistent volume around ${min} to ${max}dB for composure.`;
    }
  }
  
  if (avgVolume > max) {
    if (isDefensiveOrTense) {
      return `Your volume averaged ${Math.round(avgVolume)}dB, which is quite loud. Lower it to ${min} to ${max}dB to avoid sounding confrontational or stressed.`;
    }
    return `Speaking loudly at ${Math.round(avgVolume)}dB. Reduce to ${min} to ${max}dB for ${description}.`;
  }
  
  if (avgVolume < min) {
    return `Your volume averaged ${Math.round(avgVolume)}dB, which is soft. Speak up to ${min} to ${max}dB for better presence and impact.`;
  }
  
  // Within range
  return `Great volume control at ${Math.round(avgVolume)}dB - maintain this ${description}.`;
}

function analyzeSpeakingRate(
  metrics: VocalMetrics,
  targets: typeof DEFAULT_TARGETS,
  tone?: string
): string | null {
  const { speakingRate } = metrics;
  const { min, max, description } = targets.rate;
  
  if (speakingRate === 0 || speakingRate > 300) {
    return null; // Invalid data
  }
  
  const isDefensiveOrTense = tone === 'defensive' || tone === 'tense';
  
  if (speakingRate > max) {
    const diff = Math.round(speakingRate - max);
    if (isDefensiveOrTense) {
      return `Speaking at ${Math.round(speakingRate)} WPM is quite fast and may signal nervousness. Slow down to ${min}-${max} WPM to sound more measured and in control.`;
    }
    return `Speaking at ${Math.round(speakingRate)} WPM is faster than ideal. Slow to ${min}-${max} WPM for ${description}.`;
  }
  
  if (speakingRate < min) {
    const diff = Math.round(min - speakingRate);
    if (speakingRate < 100) {
      return `Speaking at ${Math.round(speakingRate)} WPM is quite slow, which may suggest hesitation. Speed up to ${min}-${max} WPM for more confident delivery.`;
    }
    return `Speaking at ${Math.round(speakingRate)} WPM. Consider increasing to ${min}-${max} WPM for better energy.`;
  }
  
  // Within range
  return `Perfect speaking pace at ${Math.round(speakingRate)} WPM - ideal ${description}.`;
}

function analyzeVariance(
  metrics: VocalMetrics,
  targets: typeof DEFAULT_TARGETS,
  tone?: string
): string | null {
  const { pitchVariance } = metrics;
  
  if (pitchVariance === undefined || pitchVariance === 0) {
    return null;
  }
  
  const { min, max, description } = targets.variance;
  const roundedVariance = Math.round(pitchVariance);
  
  if (pitchVariance < min) {
    return `Low pitch variance (${roundedVariance}Hz) suggests monotone delivery. Add more vocal variety (${min}-${max}Hz variance) to sound more engaging.`;
  }
  
  if (pitchVariance > max) {
    const isDefensiveOrTense = tone === 'defensive' || tone === 'tense';
    if (isDefensiveOrTense) {
      return `High pitch variance (${roundedVariance}Hz) may signal emotional volatility. Aim for ${min}-${max}Hz variance for more controlled, composed delivery.`;
    }
    return `Very expressive pitch variance (${roundedVariance}Hz). While expressiveness is good, aim for ${min}-${max}Hz for ${description}.`;
  }
  
  // Within range
  return `Excellent pitch variance (${roundedVariance}Hz) - shows ${description}.`;
}

function generateOverallAssessment(
  metrics: VocalMetrics,
  targets: typeof DEFAULT_TARGETS,
  tone?: string
): string {
  const scores = {
    pitch: isInRange(metrics.avgPitch, targets.pitch.min, targets.pitch.max) ? 1 : 0,
    volume: isInRange(metrics.avgVolume, targets.volume.min, targets.volume.max) ? 1 : 0,
    rate: isInRange(metrics.speakingRate, targets.rate.min, targets.rate.max) ? 1 : 0,
    variance: metrics.pitchVariance 
      ? isInRange(metrics.pitchVariance, targets.variance.min, targets.variance.max) ? 1 : 0 
      : 0,
  };
  
  const totalScore = scores.pitch + scores.volume + scores.rate + scores.variance;
  const maxScore = metrics.pitchVariance !== undefined ? 4 : 3;
  
  if (totalScore === maxScore) {
    return `Outstanding vocal delivery! All metrics are in the ideal range for ${tone || 'effective communication'}.`;
  }
  
  if (totalScore >= maxScore * 0.7) {
    return `Strong vocal delivery with ${totalScore} out of ${maxScore} metrics in the ideal range. Small adjustments will perfect your ${tone || 'communication'} tone.`;
  }
  
  if (totalScore >= maxScore * 0.4) {
    return `Moderate vocal delivery. Focus on the specific metrics above to better align with ${tone || 'effective communication'}.`;
  }
  
  return `Your vocal delivery could use refinement. Follow the specific tips above to improve your ${tone || 'communication'} tone.`;
}

function isInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

// Helper function to get tone-specific coaching for display
export function getToneCoachingGuidance(tone: string): string {
  const toneKey = tone.toLowerCase();
  const targets = TONE_TARGETS[toneKey] || DEFAULT_TARGETS;
  
  const guidance: string[] = [
    `For ${tone} communication:`,
    `• Pitch: ${targets.pitch.description} (${targets.pitch.min}-${targets.pitch.max} Hz)`,
    `• Volume: ${targets.volume.description} (${targets.volume.min} to ${targets.volume.max} dB)`,
    `• Pace: ${targets.rate.description} (${targets.rate.min}-${targets.rate.max} WPM)`,
    `• Variance: ${targets.variance.description} (${targets.variance.min}-${targets.variance.max} Hz)`,
  ];
  
  return guidance.join('\n');
}
