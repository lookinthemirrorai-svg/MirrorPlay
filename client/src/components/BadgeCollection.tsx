import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Award, Lock, Trophy } from "lucide-react";

interface BadgeItem {
  id: string;
  name: string;
  description: string;
  earned: boolean;
  icon?: string;
  requiredLevel?: number;
}

interface BadgeCollectionProps {
  badges: BadgeItem[];
}

export default function BadgeCollection({ badges }: BadgeCollectionProps) {
  const earnedBadges = badges.filter((b) => b.earned);
  const lockedBadges = badges.filter((b) => !b.earned);

  const getIcon = (badge: BadgeItem) => {
    if (badge.requiredLevel !== undefined) {
      return <Trophy className="w-4 h-4 text-accent-foreground" />;
    }
    return <Award className="w-4 h-4 text-accent-foreground" />;
  };

  const getLockedIcon = (badge: BadgeItem) => {
    if (badge.requiredLevel !== undefined) {
      return <Trophy className="w-4 h-4 text-muted-foreground" />;
    }
    return <Lock className="w-4 h-4 text-muted-foreground" />;
  };

  return (
    <Card className="border-card-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5" />
          Achievements & Badges
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {earnedBadges.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-3">Earned</h4>
              <div className="grid grid-cols-2 gap-3">
                {earnedBadges.map((badge) => (
                  <Tooltip key={badge.id}>
                    <TooltipTrigger asChild>
                      <div
                        className="p-3 rounded-lg bg-accent/10 border border-accent-border hover-elevate cursor-help"
                        data-testid={`badge-earned-${badge.id}`}
                      >
                        <div className="flex items-start gap-2">
                          <div className="p-1.5 rounded-md bg-accent">
                            {getIcon(badge)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium">
                              {badge.name}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {badge.description}
                            </div>
                          </div>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-sm">
                        <p className="font-semibold">{badge.name}</p>
                        <p className="text-muted-foreground">
                          {badge.description}
                        </p>
                        {badge.requiredLevel !== undefined && (
                          <p className="text-xs mt-1 text-accent">
                            Unlocked at Level {badge.requiredLevel}
                          </p>
                        )}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            </div>
          )}

          {lockedBadges.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-3 text-muted-foreground">
                Locked
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {lockedBadges.map((badge) => (
                  <Tooltip key={badge.id}>
                    <TooltipTrigger asChild>
                      <div
                        className="p-3 rounded-lg bg-muted/30 border border-muted-border opacity-60 hover-elevate cursor-help"
                        data-testid={`badge-locked-${badge.id}`}
                      >
                        <div className="flex items-start gap-2">
                          <div className="p-1.5 rounded-md bg-muted">
                            {getLockedIcon(badge)}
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
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-sm">
                        <p className="font-semibold">{badge.name}</p>
                        <p className="text-muted-foreground">
                          {badge.description}
                        </p>
                        {badge.requiredLevel !== undefined ? (
                          <p className="text-xs mt-1 text-primary">
                            Requires Level {badge.requiredLevel}
                          </p>
                        ) : (
                          <p className="text-xs mt-1 text-muted-foreground">
                            Complete the requirement to unlock
                          </p>
                        )}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
