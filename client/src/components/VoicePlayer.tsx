import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Loader2 } from "lucide-react";
import { generateSpeech } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface VoicePlayerProps {
  text: string;
  autoPlay?: boolean;
  onPlayStart?: () => void;
  onPlayEnd?: () => void;
}

export default function VoicePlayer({ text, autoPlay = false, onPlayStart, onPlayEnd }: VoicePlayerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (autoPlay && text) {
      handlePlay();
    }
    
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, []);

  const handlePlay = async () => {
    try {
      setIsLoading(true);
      
      // Generate speech if we don't have audio yet
      if (!audioUrl) {
        const audioBlob = await generateSpeech(text, "nova");
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        
        // Create and play audio
        const audio = new Audio(url);
        audioRef.current = audio;
        
        audio.onplay = () => {
          setIsPlaying(true);
          setIsLoading(false);
          onPlayStart?.();
        };
        
        audio.onended = () => {
          setIsPlaying(false);
          onPlayEnd?.();
        };
        
        audio.onerror = () => {
          setIsPlaying(false);
          setIsLoading(false);
          toast({
            title: "Playback Error",
            description: "Could not play audio. Please try again.",
            variant: "destructive",
          });
        };
        
        await audio.play();
      } else {
        // Replay existing audio
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          await audioRef.current.play();
        }
      }
    } catch (error: any) {
      console.error("Speech generation error:", error);
      setIsLoading(false);
      setIsPlaying(false);
      toast({
        title: "Voice Error",
        description: error.message || "Failed to generate speech. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={isPlaying ? handleStop : handlePlay}
      disabled={isLoading}
      data-testid="button-voice-play"
      className="shrink-0"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isPlaying ? (
        <VolumeX className="h-4 w-4" />
      ) : (
        <Volume2 className="h-4 w-4" />
      )}
    </Button>
  );
}
