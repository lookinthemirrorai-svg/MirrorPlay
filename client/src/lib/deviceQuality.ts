interface DeviceMetadata {
  userAgent: string;
  deviceLabel: string;
  sampleRate: number;
  channelCount: number;
  echoCancellation?: boolean;
  noiseSuppression?: boolean;
  autoGainControl?: boolean;
}

export interface QualityAssessment {
  confidenceScore: number; // 0-1
  qualityLevel: "high" | "medium" | "low";
  factors: {
    sampleRate: number;
    echoCancellation: number;
    noiseSuppression: number;
    autoGainControl: number;
    deviceType: number;
  };
  recommendations: string[];
}

export function assessDeviceQuality(
  deviceInfoJson?: string,
): QualityAssessment {
  if (!deviceInfoJson) {
    return {
      confidenceScore: 0.5,
      qualityLevel: "medium",
      factors: {
        sampleRate: 0.5,
        echoCancellation: 0.5,
        noiseSuppression: 0.5,
        autoGainControl: 0.5,
        deviceType: 0.5,
      },
      recommendations: ["Device information not available"],
    };
  }

  try {
    const device: DeviceMetadata = JSON.parse(deviceInfoJson);
    const factors = {
      sampleRate: 0,
      echoCancellation: 0,
      noiseSuppression: 0,
      autoGainControl: 0,
      deviceType: 0,
    };
    const recommendations: string[] = [];

    // Sample rate scoring (0-1)
    if (device.sampleRate >= 48000) {
      factors.sampleRate = 1.0;
    } else if (device.sampleRate >= 44100) {
      factors.sampleRate = 0.9;
    } else if (device.sampleRate >= 24000) {
      factors.sampleRate = 0.7;
      recommendations.push(
        "Consider using a higher quality microphone for better accuracy",
      );
    } else {
      factors.sampleRate = 0.5;
      recommendations.push(
        "Low sample rate detected - vocal analysis may be less accurate",
      );
    }

    // Echo cancellation (0-1)
    if (device.echoCancellation === true) {
      factors.echoCancellation = 1.0;
    } else if (device.echoCancellation === false) {
      factors.echoCancellation = 0.6;
      recommendations.push(
        "Enable echo cancellation for clearer voice analysis",
      );
    } else {
      factors.echoCancellation = 0.7; // Unknown, assume moderate
    }

    // Noise suppression (0-1)
    if (device.noiseSuppression === true) {
      factors.noiseSuppression = 1.0;
    } else if (device.noiseSuppression === false) {
      factors.noiseSuppression = 0.6;
      recommendations.push(
        "Enable noise suppression for more accurate pitch detection",
      );
    } else {
      factors.noiseSuppression = 0.7; // Unknown
    }

    // Auto gain control (0-1)
    if (device.autoGainControl === true) {
      factors.autoGainControl = 0.9; // Good for consistent volume
    } else if (device.autoGainControl === false) {
      factors.autoGainControl = 0.7; // Manual control can be better for advanced users
    } else {
      factors.autoGainControl = 0.8; // Unknown
    }

    // Device type assessment based on label
    const label = device.deviceLabel.toLowerCase();
    if (
      label.includes("professional") ||
      label.includes("studio") ||
      label.includes("blue yeti")
    ) {
      factors.deviceType = 1.0;
    } else if (label.includes("headset") || label.includes("headphone")) {
      factors.deviceType = 0.85;
    } else if (
      label.includes("laptop") ||
      label.includes("macbook") ||
      label.includes("ipad")
    ) {
      factors.deviceType = 0.75;
    } else if (label.includes("default") || label.includes("built-in")) {
      factors.deviceType = 0.65;
      recommendations.push(
        "Consider using a dedicated microphone for better results",
      );
    } else if (label.includes("unknown")) {
      factors.deviceType = 0.6;
      recommendations.push("Unknown microphone - results may vary");
    } else {
      factors.deviceType = 0.7; // Generic device
    }

    // Calculate weighted confidence score
    const weights = {
      sampleRate: 0.25,
      echoCancellation: 0.2,
      noiseSuppression: 0.25,
      autoGainControl: 0.1,
      deviceType: 0.2,
    };

    const confidenceScore =
      factors.sampleRate * weights.sampleRate +
      factors.echoCancellation * weights.echoCancellation +
      factors.noiseSuppression * weights.noiseSuppression +
      factors.autoGainControl * weights.autoGainControl +
      factors.deviceType * weights.deviceType;

    // Determine quality level
    let qualityLevel: "high" | "medium" | "low";
    if (confidenceScore >= 0.85) {
      qualityLevel = "high";
    } else if (confidenceScore >= 0.65) {
      qualityLevel = "medium";
    } else {
      qualityLevel = "low";
    }

    return {
      confidenceScore: Math.round(confidenceScore * 100) / 100,
      qualityLevel,
      factors,
      recommendations,
    };
  } catch (error) {
    console.error("Failed to assess device quality:", error);
    return {
      confidenceScore: 0.5,
      qualityLevel: "medium",
      factors: {
        sampleRate: 0.5,
        echoCancellation: 0.5,
        noiseSuppression: 0.5,
        autoGainControl: 0.5,
        deviceType: 0.5,
      },
      recommendations: ["Unable to assess device quality"],
    };
  }
}
