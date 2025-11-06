import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ProgressMeter from "./ProgressMeter";
import { RefreshCw, TrendingUp, Check } from "lucide-react";
import { motion } from "framer-motion";

interface ResultsCardProps {
  tone: string;
  score: number;
  tips: string[];
  onRetry?: () => void;
  onContinue?: () => void;
}

export default function ResultsCard({ tone, score, tips, onRetry, onContinue }: ResultsCardProps) {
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
              Tips to Improve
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
