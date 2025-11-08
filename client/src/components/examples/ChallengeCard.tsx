import { useState } from 'react';
import ChallengeCard from '../ChallengeCard';
import { Button } from '../ui/button';

export default function ChallengeCardExample() {
  const [avatarEnabled, setAvatarEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button 
          size="sm"
          variant={avatarEnabled ? "default" : "outline"}
          onClick={() => setAvatarEnabled(!avatarEnabled)}
          data-testid="button-toggle-avatar"
        >
          {avatarEnabled ? "Hide" : "Show"} Avatar
        </Button>
        <Button 
          size="sm"
          variant={isListening ? "default" : "outline"}
          onClick={() => setIsListening(!isListening)}
          disabled={!avatarEnabled}
          data-testid="button-toggle-listening"
        >
          {isListening ? "Stop" : "Start"} Listening
        </Button>
      </div>
      <ChallengeCard 
        prompt="Describe how you feel when someone interrupts you during an important conversation."
        scenario="Workplace Communication"
        enableAvatar={avatarEnabled}
        isListening={isListening}
        enableVoice={true}
        autoPlayVoice={false}
      />
    </div>
  );
}
