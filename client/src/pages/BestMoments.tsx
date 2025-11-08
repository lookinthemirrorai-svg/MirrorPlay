import { useQuery } from "@tanstack/react-query";
import { getFavoriteSessions, toggleFavorite } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, TrendingUp, Calendar, Award } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { useState } from "react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function BestMoments() {
  const { toast } = useToast();
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());

  const { data: bestSessions, isLoading } = useQuery({
    queryKey: ["/api/sessions/favorites"],
    queryFn: () => getFavoriteSessions(20),
  });

  const handleRemoveFavorite = async (sessionId: string) => {
    setRemovingIds((prev) => new Set(prev).add(sessionId));
    try {
      await toggleFavorite(sessionId);
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/favorites"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });

      toast({
        title: "Removed from favorites",
        description: "This moment has been removed from your collection.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove this moment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setRemovingIds((prev) => {
        const updated = new Set(prev);
        updated.delete(sessionId);
        return updated;
      });
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-500";
    if (score >= 75) return "text-blue-500";
    if (score >= 60) return "text-yellow-500";
    return "text-muted-foreground";
  };

  const getScoreBadgeVariant = (
    score: number,
  ): "default" | "secondary" | "outline" => {
    if (score >= 90) return "default";
    if (score >= 75) return "secondary";
    return "outline";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Heart className="w-8 h-8 text-red-500" />
            Saved Moments
          </h1>
          <p className="text-muted-foreground">
            Your favorite practice moments
          </p>
        </motion.div>

        {isLoading && (
          <div className="grid gap-4 md:grid-cols-2">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && (!bestSessions || bestSessions.length === 0) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No saved moments yet</h2>
            <p className="text-muted-foreground">
              Save your favorite practice moments by clicking the heart icon
              during or after a session!
            </p>
          </motion.div>
        )}

        {bestSessions && bestSessions.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ staggerChildren: 0.1 }}
            className="grid gap-4 md:grid-cols-2"
          >
            {bestSessions.map((session, index) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                data-testid={`best-session-${index}`}
              >
                <Card className="border-card-border hover-elevate">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={getScoreBadgeVariant(session.score)}>
                          {session.tone}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveFavorite(session.id)}
                        disabled={removingIds.has(session.id)}
                        className="h-8 w-8"
                        data-testid={`button-remove-favorite-${index}`}
                      >
                        <Heart className="w-4 h-4 fill-current text-red-500" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-muted-foreground" />
                        <span
                          className={`text-3xl font-bold ${getScoreColor(session.score)}`}
                        >
                          {session.score}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          points
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      {format(
                        new Date(session.createdAt),
                        "MMM d, yyyy 'at' h:mm a",
                      )}
                    </div>

                    {session.text && (
                      <div className="p-3 rounded-lg bg-muted/30 border border-border">
                        <p className="text-sm italic text-muted-foreground line-clamp-3">
                          "{session.text}"
                        </p>
                      </div>
                    )}

                    {session.tips && session.tips.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-muted-foreground">
                          Key tips:
                        </p>
                        <ul className="space-y-1">
                          {session.tips.slice(0, 2).map((tip, tipIndex) => (
                            <li
                              key={tipIndex}
                              className="text-xs text-muted-foreground flex items-start gap-2"
                            >
                              <span className="text-primary">•</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
