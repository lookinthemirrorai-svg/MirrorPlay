import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Lightbulb } from "lucide-react";
import VoicePlayer from "./VoicePlayer";
import Avatar from "./Avatar";

interface ChallengeCardProps {
  prompt: string;
  scenario?: string;
  enableVoice?: boolean;
  autoPlayVoice?: boolean;
  enableAvatar?: boolean;
  isListening?: boolean;
}

export default function ChallengeCard({
  prompt,
  scenario,
  enableVoice = true,
  autoPlayVoice = false,
  enableAvatar = false,
  isListening = false,
}: ChallengeCardProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const getAvatarState = () => {
    if (isSpeaking) return "speaking";
    if (isListening) return "listening";
    return "idle";
  };

  return (
    <Card className="border-card-border">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-accent/20">
            <Lightbulb className="w-5 h-5 text-accent-foreground" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1">
                <CardTitle className="text-xl">Today's Challenge</CardTitle>
                {scenario && (
                  <CardDescription className="mt-1">{scenario}</CardDescription>
                )}
              </div>
              {enableVoice && (
                <VoicePlayer
                  text={prompt}
                  autoPlay={autoPlayVoice}
                  onPlayStart={() => setIsSpeaking(true)}
                  onPlayEnd={() => setIsSpeaking(false)}
                />
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {enableAvatar && (
          <div
            className="flex justify-center mb-6"
            data-testid="avatar-section"
          >
            <Avatar state={getAvatarState()} />
          </div>
        )}
        <p className="text-base leading-relaxed">{prompt}</p>
      </CardContent>
    </Card>
  );
}
