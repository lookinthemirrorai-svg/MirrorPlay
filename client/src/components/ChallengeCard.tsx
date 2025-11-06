import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

interface ChallengeCardProps {
  prompt: string;
  scenario?: string;
}

export default function ChallengeCard({ prompt, scenario }: ChallengeCardProps) {
  return (
    <Card className="border-card-border">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-accent/20">
            <Lightbulb className="w-5 h-5 text-accent-foreground" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-xl">Today's Challenge</CardTitle>
            {scenario && (
              <CardDescription className="mt-1">{scenario}</CardDescription>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-base leading-relaxed">{prompt}</p>
      </CardContent>
    </Card>
  );
}
