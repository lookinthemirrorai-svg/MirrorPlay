import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProgressMeter from "./ProgressMeter";
import ImprovementDelta from "./ImprovementDelta";
import BeforeAfterComparison from "./BeforeAfterComparison";
import {
  RefreshCw,
  TrendingUp,
  Check,
  Activity,
  Shield,
  MessageCircle,
  Heart,
  Coins,
  ChevronDown,
  ChevronUp,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { analyzeVocalMetrics, type VocalMetrics } from "@/lib/vocalCoach";
import { toggleFavorite } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface ResultsCardProps {
  sessionId: string;
  tone: string;
  score: number;
  tips: string[];
  exampleResponses?: string[];
  vocalMetrics?: VocalMetrics;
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
  isFavorite?: boolean;
  createdAt: string;
  ppEarned?: number;
  ppBreakdown?: string[];
  boostActive?: boolean;
  boostInfo?: {
    multiplier: number;
    sessionsRemaining: number;
  } | null;
  onRetry?: () => void;
  onContinue?: () => void;
}

export default function ResultsCard({
  sessionId,
  tone,
  score,
  tips,
  exampleResponses,
  vocalMetrics,
  improvement,
  isFavorite = false,
  createdAt,
  ppEarned,
  ppBreakdown,
  boostActive = false,
  boostInfo = null,
  onRetry,
  onContinue,
}: ResultsCardProps) {
  const [favorite, setFavorite] = useState(isFavorite);
  const [isSaving, setIsSaving] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const { toast } = useToast();

  // Show toast notification when PP is earned
  useEffect(() => {
    if (ppEarned && ppEarned > 0) {
      toast({
        title: `Earned ${ppEarned} PP! 🎉`,
        description:
          ppBreakdown?.length === 1
            ? ppBreakdown[0]
            : `You earned Peace Points for this practice session.`,
      });
    }
  }, [ppEarned]);

  const vocalCoaching = vocalMetrics
    ? analyzeVocalMetrics(vocalMetrics, tone)
    : null;

  const getConfidenceDisplay = (confidenceScore: number) => {
    if (confidenceScore >= 0.85) {
      return {
        label: "High Quality",
        variant: "default" as const,
        description: "Excellent recording conditions",
      };
    } else if (confidenceScore >= 0.65) {
      return {
        label: "Good Quality",
        variant: "secondary" as const,
        description: "Reliable analysis results",
      };
    } else {
      return {
        label: "Fair Quality",
        variant: "outline" as const,
        description: "Consider improving recording conditions",
      };
    }
  };

  const handleToggleFavorite = async () => {
    setIsSaving(true);
    try {
      await toggleFavorite(sessionId);
      setFavorite(!favorite);
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/favorites"] });

      toast({
        title: favorite ? "Removed from favorites" : "Saved to favorites!",
        description: favorite
          ? "This moment has been removed from your collection."
          : "You can review this moment anytime in your Best Moments.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save this moment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      {improvement && (
        <ImprovementDelta
          scoreDelta={improvement.scoreDelta}
          isPR={improvement.isPR}
          tone={tone}
          currentScore={score}
          averageScore={improvement.averageScore}
          previousScore={improvement.previousScore}
        />
      )}

      {boostActive && boostInfo && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
          data-testid="card-boost-active"
        >
          <Card className="border-blue-500/50 bg-gradient-to-br from-blue-500/20 to-blue-600/10">
            <CardContent className="pt-6">
              <div className="flex items-center justify-center gap-3">
                <motion.div
                  animate={{
                    rotate: [0, 360],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "reverse",
                  }}
                >
                  <Zap
                    className="w-10 h-10 text-blue-500"
                    data-testid="icon-boost-active"
                  />
                </motion.div>
                <div className="text-center">
                  <h3
                    className="text-2xl font-bold text-blue-500"
                    data-testid="text-boost-multiplier"
                  >
                    {boostInfo.multiplier}x PP BOOST ACTIVE!
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {boostInfo.sessionsRemaining} session
                    {boostInfo.sessionsRemaining !== 1 ? "s" : ""} remaining
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {ppEarned !== undefined && ppEarned > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.div
                    initial={{ rotate: -180, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
                  >
                    <Coins
                      className="w-8 h-8 text-primary"
                      data-testid="icon-coins"
                    />
                  </motion.div>
                  <div>
                    <h3
                      className="text-lg font-semibold"
                      data-testid="text-pp-earned"
                    >
                      +{ppEarned} Peace Points
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Earned from this practice
                    </p>
                  </div>
                </div>
                {ppBreakdown && ppBreakdown.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowBreakdown(!showBreakdown)}
                    className="gap-1"
                    data-testid="button-toggle-breakdown"
                  >
                    Details
                    {showBreakdown ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </Button>
                )}
              </div>

              <AnimatePresence>
                {showBreakdown && ppBreakdown && ppBreakdown.length > 1 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pt-4 border-t border-primary/20 space-y-2">
                      {ppBreakdown.map((item, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-start gap-2 text-sm"
                          data-testid={`pp-breakdown-${index}`}
                        >
                          <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          <span>{item}</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <Card className="border-card-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">Your Tone Analysis</CardTitle>
            <Button
              variant={favorite ? "default" : "outline"}
              size="sm"
              onClick={handleToggleFavorite}
              disabled={isSaving}
              className="gap-2"
              data-testid="button-save-favorite"
            >
              <Heart className={`w-4 h-4 ${favorite ? "fill-current" : ""}`} />
              {favorite ? "Saved" : "Save"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <ProgressMeter score={score} label={tone} />

          {exampleResponses && exampleResponses.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                Ways You Could Respond
              </h4>
              <ul className="space-y-2">
                {exampleResponses.map((example, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                    data-testid={`example-response-${index}`}
                  >
                    <MessageCircle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <span className="italic">"{example}"</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-3">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Communication Tips
            </h4>
            <ul className="space-y-2">
              {tips.map((tip, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-2 text-sm"
                >
                  <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{tip}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          {vocalCoaching && vocalCoaching.vocalFeedback.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Vocal Delivery Feedback
              </h4>
              <ul className="space-y-2">
                {vocalCoaching.vocalFeedback.map((feedback, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: (tips.length + index) * 0.1 }}
                    className="flex items-start gap-2 text-sm"
                    data-testid={`vocal-feedback-${index}`}
                  >
                    <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                    <span>{feedback}</span>
                  </motion.li>
                ))}
              </ul>
              {vocalCoaching.overallAssessment && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    delay:
                      (tips.length + vocalCoaching.vocalFeedback.length) * 0.1,
                  }}
                  className="text-sm text-muted-foreground italic mt-2"
                >
                  {vocalCoaching.overallAssessment}
                </motion.p>
              )}
            </div>
          )}

          {vocalMetrics?.confidenceScore !== undefined && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="p-4 rounded-lg bg-accent/5 border border-accent/20"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Recording Quality</span>
                </div>
                <Badge
                  variant={
                    getConfidenceDisplay(vocalMetrics.confidenceScore).variant
                  }
                  data-testid="badge-confidence"
                >
                  {getConfidenceDisplay(vocalMetrics.confidenceScore).label}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {getConfidenceDisplay(vocalMetrics.confidenceScore).description}{" "}
                ({Math.round(vocalMetrics.confidenceScore * 100)}% confidence)
              </p>
            </motion.div>
          )}

          <div className="flex gap-3 pt-2">
            {onRetry && (
              <Button
                variant="outline"
                onClick={onRetry}
                className="flex-1"
                data-testid="button-retry"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            )}
            {onContinue && (
              <Button
                onClick={onContinue}
                className="flex-1"
                data-testid="button-continue"
              >
                Continue
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {improvement?.previousSession && (
        <BeforeAfterComparison
          currentSession={{
            score,
            tips,
            createdAt,
          }}
          previousSession={improvement.previousSession}
          tone={tone}
        />
      )}
    </motion.div>
  );
}
