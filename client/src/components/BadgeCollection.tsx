import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Award, Lock } from "lucide-react";

interface BadgeItem {
  id: string;
  name: string;
  description: string;
  earned: boolean;
  icon?: string;
}

interface BadgeCollectionProps {
  badges: BadgeItem[];
}

export default function BadgeCollection({ badges }: BadgeCollectionProps) {
  const earnedBadges = badges.filter(b => b.earned);
  const lockedBadges = badges.filter(b => !b.earned);

  return (
    <Card className="border-card-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5" />
          Achievements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {earnedBadges.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-3">Earned</h4>
              <div className="grid grid-cols-2 gap-3">
                {earnedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="p-3 rounded-lg bg-accent/10 border border-accent-border"
                  >
                    <div className="flex items-start gap-2">
                      <div className="p-1.5 rounded-md bg-accent">
                        <Award className="w-4 h-4 text-accent-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{badge.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {badge.description}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {lockedBadges.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-3 text-muted-foreground">Locked</h4>
              <div className="grid grid-cols-2 gap-3">
                {lockedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="p-3 rounded-lg bg-muted/30 border border-muted-border opacity-60"
                  >
                    <div className="flex items-start gap-2">
                      <div className="p-1.5 rounded-md bg-muted">
                        <Lock className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-muted-foreground">
                          {badge.name}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {badge.description}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
