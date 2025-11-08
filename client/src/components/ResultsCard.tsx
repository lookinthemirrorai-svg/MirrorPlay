import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProgressMeter from "./ProgressMeter";
import ImprovementDelta from "./ImprovementDelta";
import BeforeAfterComparison from "./BeforeAfterComparison";
import { RefreshCw, TrendingUp, Check, Activity, Shield, MessageCircle, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { analyzeVocalMetrics, type VocalMetrics } from "@/lib/vocalCoach";
import { toggleFavorite } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useState } from "react";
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
  onRetry, 
  onContinue 
}: ResultsCardProps) {
  const [favorite, setFavorite] = useState(isFavorite);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const vocalCoaching = vocalMetrics ? analyzeVocalMetrics(vocalMetrics, tone) : null;
  
  const getConfidenceDisplay = (confidenceScore: number) => {
    if (confidenceScore >= 0.85) {
      return { label: 'High Quality', variant: 'default' as const, description: 'Excellent recording conditions' };
    } else if (confidenceScore >= 0.65) {
      return { label: 'Good Quality', variant: 'secondary' as const, description: 'Reliable analysis results' };
    } else {
      return { label: 'Fair Quality', variant: 'outline' as const, description: 'Consider improving recording conditions' };
    }
  };

  const handleToggleFavorite = async () => {
    setIsSaving(true);
    try {
      await toggleFavorite(sessionId);
      setFavorite(!favorite);
      queryClient.invalidateQueries({ queryKey: ['/api/sessions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/sessions/favorites'] });
      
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
                  transition={{ delay: (tips.length + vocalCoaching.vocalFeedback.length) * 0.1 }}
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
                  variant={getConfidenceDisplay(vocalMetrics.confidenceScore).variant}
                  data-testid="badge-confidence"
                >
                  {getConfidenceDisplay(vocalMetrics.confidenceScore).label}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {getConfidenceDisplay(vocalMetrics.confidenceScore).description} 
                {' '}({Math.round(vocalMetrics.confidenceScore * 100)}% confidence)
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
