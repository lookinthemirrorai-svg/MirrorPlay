import { useState } from "react";
import { Button } from "@/components/ui/button";
import ChallengeCard from "@/components/ChallengeCard";
import ResponseInput from "@/components/ResponseInput";
import ResultsCard from "@/components/ResultsCard";
import StreakCounter from "@/components/StreakCounter";
import { Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// todo: remove mock functionality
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
  const [responseText, setResponseText] = useState("");
  const [results, setResults] = useState<{ tone: string; score: number; tips: string[] } | null>(null);
  
  // todo: remove mock functionality
  const [mockProgress] = useState({
    currentStreak: 7,
    totalPractices: 23,
    totalPoints: 1840
  });

  const currentPrompt = DAILY_PROMPTS[0];

  const handleStartPractice = () => {
    setPracticeState("responding");
    setResponseText("");
    setResults(null);
  };

  const handleSubmitResponse = () => {
    if (!responseText.trim()) return;
    
    setPracticeState("analyzing");
    
    // todo: remove mock functionality - simulate AI analysis
    setTimeout(() => {
      const mockTones = ["calm", "curious", "neutral", "defensive"];
      const randomTone = mockTones[Math.floor(Math.random() * mockTones.length)];
      const randomScore = 60 + Math.floor(Math.random() * 35);
      
      setResults({
        tone: randomTone,
        score: randomScore,
        tips: [
          "Pause for 2 seconds before responding",
          "Practice paraphrasing what you heard first",
          "Use 'I feel' statements to express yourself clearly"
        ]
      });
      setPracticeState("results");
    }, 1500);
  };

  const handleRetry = () => {
    setPracticeState("responding");
    setResponseText("");
    setResults(null);
  };

  const handleContinue = () => {
    setPracticeState("idle");
    setResponseText("");
    setResults(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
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

        <StreakCounter
          currentStreak={mockProgress.currentStreak}
          totalPractices={mockProgress.totalPractices}
          totalPoints={mockProgress.totalPoints}
        />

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
              />
              <ResponseInput
                value={responseText}
                onChange={setResponseText}
                placeholder="Type your honest response here..."
              />
              <Button
                onClick={handleSubmitResponse}
                disabled={!responseText.trim()}
                className="w-full"
                size="lg"
                data-testid="button-submit-response"
              >
                Get Feedback
              </Button>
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
