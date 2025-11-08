import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, Check, X } from "lucide-react";
import { format } from "date-fns";

interface BeforeAfterComparisonProps {
  currentSession: {
    score: number;
    tips: string[];
    createdAt: string;
  };
  previousSession: {
    score: number;
    tips: string[] | null;
    createdAt: string;
  };
  tone: string;
}

export default function BeforeAfterComparison({
  currentSession,
  previousSession,
  tone,
}: BeforeAfterComparisonProps) {
  const scoreDiff = currentSession.score - previousSession.score;

  const currentTips = new Set(currentSession.tips);
  const previousTips = previousSession.tips || [];

  const improvedTips = currentSession.tips.filter(
    (tip) => !previousTips.includes(tip),
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      data-testid="before-after-comparison"
    >
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            Progress Comparison
            <Badge variant="outline" className="ml-auto">
              {tone}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-muted-foreground">
                  Previous Attempt
                </h4>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(previousSession.createdAt), "MMM d, h:mm a")}
                </span>
              </div>

              <div className="p-4 rounded-lg bg-muted/30 border border-border">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-muted-foreground">Score:</span>
                  <span
                    className="text-2xl font-bold"
                    data-testid="previous-session-score"
                  >
                    {previousSession.score}
                  </span>
                </div>

                {previousTips.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs text-muted-foreground font-medium">
                      Tips received:
                    </p>
                    {previousTips.slice(0, 3).map((tip, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-2 text-xs"
                        data-testid={`previous-tip-${index}`}
                      >
                        <Check className="w-3 h-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{tip}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>

            <div className="hidden md:flex items-center justify-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 15,
                  delay: 0.4,
                }}
              >
                <ArrowRight
                  className={`w-8 h-8 ${
                    scoreDiff > 0
                      ? "text-green-500"
                      : scoreDiff < 0
                        ? "text-red-500"
                        : "text-muted-foreground"
                  }`}
                />
              </motion.div>
            </div>

            <div className="md:hidden">
              <Separator className="my-4" />
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Current Attempt</h4>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(currentSession.createdAt), "MMM d, h:mm a")}
                </span>
              </div>

              <div className="p-4 rounded-lg bg-accent/10 border-2 border-accent/30">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-muted-foreground">Score:</span>
                  <span
                    className={`text-2xl font-bold ${
                      scoreDiff > 0
                        ? "text-green-500"
                        : scoreDiff < 0
                          ? "text-red-500"
                          : ""
                    }`}
                    data-testid="current-session-score"
                  >
                    {currentSession.score}
                  </span>
                  {scoreDiff !== 0 && (
                    <Badge
                      variant={scoreDiff > 0 ? "default" : "outline"}
                      className={
                        scoreDiff > 0
                          ? "bg-green-500/20 text-green-500 border-green-500/30"
                          : "bg-red-500/20 text-red-500 border-red-500/30"
                      }
                      data-testid="score-change-badge"
                    >
                      {scoreDiff > 0 ? "+" : ""}
                      {scoreDiff}
                    </Badge>
                  )}
                </div>

                {currentSession.tips.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium">New insights:</p>
                    {currentSession.tips.slice(0, 3).map((tip, index) => {
                      const isNew = improvedTips.includes(tip);
                      return (
                        <div
                          key={index}
                          className="flex items-start gap-2 text-xs"
                          data-testid={`current-tip-${index}`}
                        >
                          {isNew ? (
                            <Check className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                          ) : (
                            <Check className="w-3 h-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                          )}
                          <span
                            className={
                              isNew ? "text-green-500 font-medium" : ""
                            }
                          >
                            {tip}
                            {isNew && (
                              <span className="ml-1 text-xs text-green-500/70">
                                (new)
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {improvedTips.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20"
            >
              <p className="text-sm font-medium text-green-500 mb-1">
                Improvements Identified
              </p>
              <p className="text-xs text-muted-foreground">
                You received {improvedTips.length} new{" "}
                {improvedTips.length === 1 ? "tip" : "tips"} this session,
                showing areas of growth!
              </p>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
