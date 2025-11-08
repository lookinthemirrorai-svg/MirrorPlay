const API_BASE = import.meta.env.VITE_API_URL || "";

export interface ToneAnalysisResponse {
  session: {
    id: string;
    userId: string | null;
    text: string;
    tone: string;
    score: number;
    tips: string[] | null;
    createdAt: string;
  };
  result: {
    tone: string;
    score: number;
    tips: string[];
    explanation: string;
  };
  newBadges: string[];
  vocalMetrics?: {
    id: string;
    sessionId: string;
    avgPitch: number;
    minPitch: number | null;
    maxPitch: number | null;
    pitchVariance: number | null;
    avgVolume: number;
    minVolume: number | null;
    maxVolume: number | null;
    speakingRate: number;
    deviceInfo: string | null;
    confidenceScore: number | null;
    createdAt: string;
  } | null;
  improvement?: {
    scoreDelta: number;
    isPR: boolean;
    averageScore: number;
    previousScore: number;
    previousSession: {
      id: string;
      score: number;
      tips: string[] | null;
      createdAt: string;
    };
  } | null;
}

export interface Session {
  id: string;
  userId: string | null;
  text: string;
  tone: string;
  score: number;
  tips: string[] | null;
  createdAt: string;
}

export interface UserProgress {
  id: string;
  userId: string | null;
  currentStreak: number;
  bestStreak?: number;
  totalPractices: number;
  totalPoints: number;
  badges: string[];
  lastPracticeDate: string | null;
  level?: number;
  levelProgress?: number;
  nextLevelAt?: number;
  pointsNeededForNext?: number;
  unlockedBadges?: string[];
}

export interface VocalMetricsPayload {
  avgPitch: number;
  minPitch?: number;
  maxPitch?: number;
  pitchVariance?: number;
  avgVolume: number;
  minVolume?: number;
  maxVolume?: number;
  speakingRate: number;
  deviceInfo?: string;
  confidenceScore?: number;
}

export async function analyzeText(
  text: string,
  prompt: string,
  vocalMetrics?: VocalMetricsPayload,
): Promise<ToneAnalysisResponse> {
  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text, prompt, vocalMetrics }),
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Failed to analyze" }));
    const errorMsg = error.error || "Failed to analyze tone";
    const fullError = error.upgradeRequired 
      ? `${errorMsg} currentTier: ${error.currentTier}` 
      : errorMsg;
    throw new Error(fullError);
  }

  return response.json();
}

export async function getSessions(limit: number = 20): Promise<Session[]> {
  const response = await fetch(`${API_BASE}/api/sessions?limit=${limit}`);

  if (!response.ok) {
    throw new Error("Failed to fetch sessions");
  }

  return response.json();
}

export async function getUserProgress(): Promise<UserProgress> {
  const response = await fetch(`${API_BASE}/api/progress`);

  if (!response.ok) {
    throw new Error("Failed to fetch progress");
  }

  return response.json();
}

export async function generateSpeech(
  text: string,
  voice: string = "nova",
): Promise<Blob> {
  const response = await fetch(`${API_BASE}/api/tts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text, voice }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate speech");
  }

  return response.blob();
}

export interface DailyChallenge {
  challenge: {
    id: number;
    type: string;
    prompt: string;
    category: string;
  };
  nextResetAt: string;
}

export async function getDailyChallenge(): Promise<DailyChallenge> {
  const response = await fetch(`${API_BASE}/api/daily-challenge`);

  if (!response.ok) {
    throw new Error("Failed to fetch daily challenge");
  }

  return response.json();
}

export interface CheckInResponse {
  streak: {
    current: number;
    best: number;
    isNewStreak: boolean;
    milestone: number | null;
  };
  ppEarned: number;
  milestone?: {
    day: number;
    badge: string;
    bonus: number;
  } | null;
  newBadges: string[];
  newBalance: number;
  alreadyCheckedIn?: boolean;
}

export async function checkIn(): Promise<CheckInResponse> {
  const response = await fetch(`${API_BASE}/api/check-in`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Failed to check in" }));
    throw new Error(error.error || "Failed to check in");
  }

  return response.json();
}

export async function getBestSessions(limit: number = 5): Promise<Session[]> {
  const response = await fetch(`${API_BASE}/api/sessions/best?limit=${limit}`);

  if (!response.ok) {
    throw new Error("Failed to fetch best sessions");
  }

  return response.json();
}

export async function getFavoriteSessions(
  limit: number = 20,
): Promise<Session[]> {
  const response = await fetch(
    `${API_BASE}/api/sessions/favorites?limit=${limit}`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch favorite sessions");
  }

  return response.json();
}

export async function toggleFavorite(sessionId: string): Promise<Session> {
  const response = await fetch(
    `${API_BASE}/api/sessions/${sessionId}/favorite`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Failed to toggle favorite" }));
    throw new Error(error.error || "Failed to toggle favorite");
  }

  return response.json();
}
