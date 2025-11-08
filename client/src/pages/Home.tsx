import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import ChallengeCard from "@/components/ChallengeCard";
import EnhancedVoiceRecorder, { type RecordingResult } from "@/components/EnhancedVoiceRecorder";
import ResultsCard from "@/components/ResultsCard";
import StreakCounter from "@/components/StreakCounter";
import MirrorBackground from "@/components/MirrorBackground";
import { Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { analyzeText, getUserProgress, type UserProgress } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const DAILY_PROMPTS = [
  {
    prompt: "Describe how you feel when someone interrupts you during an important conversation.",
    scenario: "Workplace Communication"
  },
  {
    prompt: "How do you respond when you receive constructive criticism from a colleague?",
    scenario: "Professional Growth"
  },
  {
    prompt: "Express what goes through your mind when someone disagrees with your idea.",
    scenario: "Collaborative Discussion"
  }
];

type PracticeState = "idle" | "responding" | "analyzing" | "results";

export default function Home() {
  const [practiceState, setPracticeState] = useState<PracticeState>("idle");
  const [recordingResult, setRecordingResult] = useState<RecordingResult | null>(null);
  const [results, setResults] = useState<{ 
    tone: string; 
    score: number; 
    tips: string[]; 
    explanation: string;
    vocalMetrics?: {
      avgPitch: number;
      avgVolume: number;
      speakingRate: number;
      pitchVariance?: number;
    };
  } | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const { toast } = useToast();

  const currentPrompt = DAILY_PROMPTS[0];

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const data = await getUserProgress();
      setProgress(data);
    } catch (error) {
      console.error("Failed to load progress:", error);
      toast({
        title: "Warning",
        description: "Could not load your progress stats. They will update after your next practice.",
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
    
    console.log('[Home] Recording complete:', { 
      transcript: result.transcript.substring(0, 50), 
      vocalMetrics: result.vocalMetrics 
    });
    
    setRecordingResult(result);
    setPracticeState("analyzing");
    
    try {
      // Send vocal metrics to backend for persistence
      console.log('[Home] Sending to backend:', { vocalMetrics: result.vocalMetrics });
      const response = await analyzeText(result.transcript.trim(), result.vocalMetrics);
      console.log('[Home] Backend response:', { vocalMetrics: response.vocalMetrics });
      
      // Combine text analysis with vocal metrics
      const enhancedResults = {
        ...response.result,
        vocalMetrics: result.vocalMetrics,
      };
      
      setResults(enhancedResults as any);
      setNewBadges(response.newBadges);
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
      toast({
        title: "Error",
        description: error.message || "Failed to analyze your response. Please try again.",
        variant: "destructive",
      });
      setPracticeState("responding");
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
            totalPractices={progress.totalPractices}
            totalPoints={progress.totalPoints}
          />
        )}

        <AnimatePresence mode="wait">
          {practiceState === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <ChallengeCard
                prompt={currentPrompt.prompt}
                scenario={currentPrompt.scenario}
                enableVoice={true}
                autoPlayVoice={false}
              />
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
                prompt={currentPrompt.prompt}
                scenario={currentPrompt.scenario}
                enableVoice={true}
                autoPlayVoice={true}
              />
              <EnhancedVoiceRecorder 
                onRecordingComplete={handleRecordingComplete}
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
              <p className="mt-4 text-muted-foreground">Analyzing your tone...</p>
            </motion.div>
          )}

          {practiceState === "results" && results && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ResultsCard
                tone={results.tone}
                score={results.score}
                tips={results.tips}
                vocalMetrics={results.vocalMetrics}
                onRetry={handleRetry}
                onContinue={handleContinue}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
