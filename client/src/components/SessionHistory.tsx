import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface SessionItem {
  id: string;
  tone: string;
  score: number;
  timestamp: Date;
  text: string;
}

interface SessionHistoryProps {
  sessions: SessionItem[];
}

export default function SessionHistory({ sessions }: SessionHistoryProps) {
  const getToneBadgeVariant = (tone: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      calm: "default",
      curious: "secondary",
      neutral: "outline",
    };
    return variants[tone.toLowerCase()] || "outline";
  };

  return (
    <Card className="border-card-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Recent Practice
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No practice sessions yet</p>
            <p className="text-xs mt-1">
              Start your first challenge to see results here
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="p-3 rounded-lg border border-card-border hover-elevate"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <Badge
                    variant={getToneBadgeVariant(session.tone)}
                    className="capitalize"
                  >
                    {session.tone}
                  </Badge>
                  <span className="text-lg font-semibold text-primary">
                    {session.score}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                  {session.text}
                </p>
                <div className="text-xs text-muted-foreground">
                  {formatDistanceToNow(session.timestamp, { addSuffix: true })}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
