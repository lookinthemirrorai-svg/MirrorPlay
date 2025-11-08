import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import ChallengeCard from "@/components/ChallengeCard";
import EnhancedVoiceRecorder, {
  type RecordingResult,
} from "@/components/EnhancedVoiceRecorder";
import ResultsCard from "@/components/ResultsCard";
import StreakCounter from "@/components/StreakCounter";
import MirrorBackground from "@/components/MirrorBackground";
import MoodWheel from "@/components/MoodWheel";
import ActiveBoosts from "@/components/ActiveBoosts";
import UpgradePrompt from "@/components/UpgradePrompt";
import { Sparkles, BookOpen, MessageCircle, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  analyzeText,
  getUserProgress,
  getDailyChallenge,
  type UserProgress,
  type DailyChallenge,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

type PracticeState = "idle" | "responding" | "analyzing" | "results";
type ModeType = "text" | "avatar";

export default function Home() {
  const [practiceState, setPracticeState] = useState<PracticeState>("idle");
  const [recordingResult, setRecordingResult] =
    useState<RecordingResult | null>(null);
  const [results, setResults] = useState<{
    tone: string;
    score: number;
    tips: string[];
    explanation: string;
    exampleResponses?: string[];
    vocalMetrics?: {
      avgPitch: number;
      avgVolume: number;
      speakingRate: number;
      pitchVariance?: number;
    };
    ppEarned?: number;
    ppBreakdown?: string[];
  } | null>(null);
  const [sessionData, setSessionData] = useState<{
    id: string;
    createdAt: string;
    isFavorite?: boolean;
  } | null>(null);
  const [improvement, setImprovement] = useState<{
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
  } | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(
    null,
  );
  const [currentPrompt, setCurrentPrompt] = useState<string>("");
  const [timeUntilReset, setTimeUntilReset] = useState<string>("");
  const [wheelAnimationComplete, setWheelAnimationComplete] = useState(false);
  const [mode, setMode] = useState<ModeType>(() => {
    const saved = localStorage.getItem("mirrorPlayMode");
    return saved === "avatar" || saved === "text" ? saved : "text";
  });
  const [isRecording, setIsRecording] = useState(false);
  const [boostActive, setBoostActive] = useState(false);
  const [boostInfo, setBoostInfo] = useState<{
    multiplier: number;
    sessionsRemaining: number;
  } | null>(null);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [limitReachedTier, setLimitReachedTier] = useState<string>("free");
  const { toast } = useToast();

  const { data: subscriptionData } = useQuery({
    queryKey: ["/api/subscription"],
  });

  useEffect(() => {
    loadProgress();
    loadDailyChallenge();
  }, []);

  useEffect(() => {
    localStorage.setItem("mirrorPlayMode", mode);
  }, [mode]);

  useEffect(() => {
    if (!dailyChallenge) return;

    const updateCountdown = () => {
      const now = new Date();
      const resetTime = new Date(dailyChallenge.nextResetAt);
      const diff = resetTime.getTime() - now.getTime();

      if (diff <= 0) {
        loadDailyChallenge();
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeUntilReset(`${hours}h ${minutes}m`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000);

    return () => clearInterval(interval);
  }, [dailyChallenge]);

  const loadDailyChallenge = async () => {
    try {
      const challenge = await getDailyChallenge();
      setDailyChallenge(challenge);
      setCurrentPrompt(challenge.challenge.prompt);
    } catch (error) {
      console.error("Failed to load daily challenge:", error);
      toast({
        title: "Error",
        description: "Could not load today's challenge. Please try again.",
        variant: "destructive",
      });
    }
  };

  const loadProgress = async () => {
    try {
      const data = await getUserProgress();
      setProgress(data);
    } catch (error) {
      console.error("Failed to load progress:", error);
      toast({
        title: "Warning",
        description:
          "Could not load your progress stats. They will update after your next practice.",
        variant: "default",
      });
    }
  };

  const handleStartPractice = () => {
    setPracticeState("responding");
    setRecordingResult(null);
    setResults(null);
    setNewBadges([]);
  };

  const handleRecordingComplete = async (result: RecordingResult) => {
    if (!result.transcript.trim()) {
      toast({
        title: "No Speech Detected",
        description: "Please record your response and try again.",
        variant: "destructive",
      });
      return;
    }

    console.log("[Home] Recording complete:", {
      transcript: result.transcript.substring(0, 50),
      vocalMetrics: result.vocalMetrics,
    });

    setRecordingResult(result);
    setPracticeState("analyzing");

    try {
      // Send vocal metrics to backend for persistence
      console.log("[Home] Sending to backend:", {
        vocalMetrics: result.vocalMetrics,
        prompt: currentPrompt,
      });
      const response = await analyzeText(
        result.transcript.trim(),
        currentPrompt,
        result.vocalMetrics,
      );
      console.log("[Home] Backend response:", {
        vocalMetrics: response.vocalMetrics,
      });

      // Combine text analysis with vocal metrics and PP data
      const enhancedResults = {
        ...response.result,
        vocalMetrics: result.vocalMetrics,
        ppEarned: response.ppEarned,
        ppBreakdown: response.ppBreakdown,
      };

      setResults(enhancedResults as any);
      setSessionData({
        id: response.session.id,
        createdAt: response.session.createdAt,
        isFavorite: false,
      });
      setImprovement(response.improvement || null);
      setNewBadges(response.newBadges);
      setBoostActive(response.boostActive || false);
      setBoostInfo(response.boostInfo || null);
      setPracticeState("results");

      // Reload progress to get updated stats
      await loadProgress();

      // Show toast for new badges
      if (response.newBadges.length > 0) {
        toast({
          title: "🎉 New Achievement!",
          description: `You earned: ${response.newBadges.join(", ")}`,
        });
      }
    } catch (error: any) {
      console.error("Analysis error:", error);

      // Check if it's a practice limit error
      if (error.message && error.message.includes("limit reached")) {
        const tierMatch = error.message.match(/currentTier:\s*(\w+)/);
        const currentTier = tierMatch ? tierMatch[1] : "free";
        setLimitReachedTier(currentTier);
        setShowUpgradePrompt(true);
        setPracticeState("idle");
      } else {
        toast({
          title: "Error",
          description:
            error.message ||
            "Failed to analyze your response. Please try again.",
          variant: "destructive",
        });
        setPracticeState("responding");
      }
    }
  };

  const handleRetry = () => {
    setPracticeState("responding");
    setRecordingResult(null);
    setResults(null);
  };

  const handleContinue = () => {
    setPracticeState("idle");
    setRecordingResult(null);
    setResults(null);
  };

  const handleModeToggle = (checked: boolean) => {
    setMode(checked ? "avatar" : "text");
  };

  const handleCheckIn = async (result: {
    ppEarned: number;
    milestone?: { day: number; badge: string; bonus: number };
  }) => {
    await loadProgress();

    if (result.milestone) {
      toast({
        title: "🎉 Milestone Achievement!",
        description: `${result.milestone.day}-day streak! Earned ${result.milestone.badge} badge and ${result.milestone.bonus} bonus PP!`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      <MirrorBackground />
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <h1 className="text-4xl font-semibold tracking-tight">Mirror Play</h1>
          <p className="text-muted-foreground">
            Build self-awareness through daily tone challenges
          </p>
        </motion.div>

        {progress && (
          <StreakCounter
            currentStreak={progress.currentStreak}
            bestStreak={progress.bestStreak}
            totalPractices={progress.totalPractices}
            totalPoints={progress.totalPoints}
            onCheckIn={handleCheckIn}
          />
        )}

        {progress?.activeBoosts && (
          <ActiveBoosts activeBoosts={progress.activeBoosts as any} />
        )}

        {dailyChallenge && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <MoodWheel
              selectedCategory={dailyChallenge.challenge.category}
              onAnimationComplete={() => setWheelAnimationComplete(true)}
            />

            <Card className="mt-4" data-testid="card-daily-challenge-info">
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="text-center md:text-left">
                    <h3
                      className="text-lg font-semibold capitalize"
                      data-testid="text-current-category"
                    >
                      Today's Focus: {dailyChallenge.challenge.category}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Daily challenge resets at midnight
                    </p>
                  </div>
                  {timeUntilReset && (
                    <div
                      className="flex items-center gap-2 bg-muted px-4 py-2 rounded-md"
                      data-testid="container-countdown"
                    >
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span
                        className="text-sm font-medium"
                        data-testid="text-time-until-reset"
                      >
                        New challenge in {timeUntilReset}
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <Card data-testid="card-mode-toggle">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-muted-foreground" />
                  <Label
                    htmlFor="mode-toggle"
                    className="text-base font-medium cursor-pointer"
                  >
                    Text Mode
                  </Label>
                </div>
              </div>
              <Switch
                id="mode-toggle"
                checked={mode === "avatar"}
                onCheckedChange={handleModeToggle}
                data-testid="switch-mode-toggle"
              />
              <div className="flex items-center gap-3 flex-1 justify-end">
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor="mode-toggle"
                    className="text-base font-medium cursor-pointer"
                  >
                    Avatar Mode
                  </Label>
                  <MessageCircle className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-3 text-center">
              {mode === "text"
                ? "Read the prompt silently at your own pace"
                : "Prompt will be spoken aloud automatically"}
            </p>
          </CardContent>
        </Card>

        <AnimatePresence mode="wait">
          {practiceState === "idle" && dailyChallenge && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <ChallengeCard
                prompt={currentPrompt}
                scenario="Communication Challenge"
                enableVoice={true}
                autoPlayVoice={mode === "avatar"}
                enableAvatar={mode === "avatar"}
              />

              {subscriptionData && (
                <div
                  className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
                  data-testid="text-practice-limit"
                >
                  <span>
                    {subscriptionData.dailyPracticeLimit === -1
                      ? `Unlimited practice (${subscriptionData.tierName})`
                      : `${subscriptionData.usage.remainingPractices}/${subscriptionData.dailyPracticeLimit} sessions remaining today (${subscriptionData.tierName})`}
                  </span>
                </div>
              )}

              <Button
                onClick={handleStartPractice}
                className="w-full"
                size="lg"
                data-testid="button-start-practice"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Start Practice
              </Button>
            </motion.div>
          )}

          {practiceState === "responding" && (
            <motion.div
              key="responding"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <ChallengeCard
                prompt={currentPrompt}
                scenario="Communication Challenge"
                enableVoice={true}
                autoPlayVoice={true}
                enableAvatar={mode === "avatar"}
                isListening={isRecording}
              />
              <EnhancedVoiceRecorder
                onRecordingComplete={handleRecordingComplete}
                onRecordingStart={() => setIsRecording(true)}
                onRecordingStop={() => setIsRecording(false)}
              />
            </motion.div>
          )}

          {practiceState === "analyzing" && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full"
              />
              <p className="mt-4 text-muted-foreground">
                Analyzing your tone...
              </p>
            </motion.div>
          )}

          {practiceState === "results" && results && sessionData && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ResultsCard
                sessionId={sessionData.id}
                tone={results.tone}
                score={results.score}
                tips={results.tips}
                exampleResponses={results.exampleResponses}
                vocalMetrics={results.vocalMetrics}
                improvement={improvement}
                isFavorite={sessionData.isFavorite}
                createdAt={sessionData.createdAt}
                ppEarned={results.ppEarned}
                ppBreakdown={results.ppBreakdown}
                boostActive={boostActive}
                boostInfo={boostInfo}
                onRetry={handleRetry}
                onContinue={handleContinue}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <UpgradePrompt
        open={showUpgradePrompt}
        onOpenChange={setShowUpgradePrompt}
        limitType="practice"
        currentTier={limitReachedTier}
        limit={subscriptionData?.dailyPracticeLimit || 3}
      />
    </div>
  );
}
