import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProgressMeter from "./ProgressMeter";
import { RefreshCw, TrendingUp, Check, Activity, Shield, Target } from "lucide-react";
import { motion } from "framer-motion";
import { analyzeVocalMetrics, type VocalMetrics } from "@/lib/vocalCoach";

interface ResultsCardProps {
  tone: string;
  score: number;
  tips: string[];
  vocalMetrics?: VocalMetrics;
  onRetry?: () => void;
  onContinue?: () => void;
}

export default function ResultsCard({ tone, score, tips, vocalMetrics, onRetry, onContinue }: ResultsCardProps) {
  // Use the vocal coach to generate comprehensive feedback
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
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle className="text-xl">Your Tone Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <ProgressMeter score={score} label={tone} />
          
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

          {vocalCoaching && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="p-4 rounded-lg bg-primary/5 border border-primary/20"
            >
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Ideal Targets for {tone}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Pitch:</span>
                  <span className="ml-1 font-medium">{vocalCoaching.idealTargets.pitchRange}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Volume:</span>
                  <span className="ml-1 font-medium">{vocalCoaching.idealTargets.volumeRange}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Pace:</span>
                  <span className="ml-1 font-medium">{vocalCoaching.idealTargets.speakingRate}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Variance:</span>
                  <span className="ml-1 font-medium">{vocalCoaching.idealTargets.pitchVariance}</span>
                </div>
              </div>
            </motion.div>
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
    </motion.div>
  );
}
