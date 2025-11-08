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

  // Cleanup audio URL when component unmounts or audioUrl changes
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // Reset and autoplay when text changes
  useEffect(() => {
    // Stop any current playback
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    
    // Clear previous audio URL
    const oldUrl = audioUrl;
    if (oldUrl) {
      URL.revokeObjectURL(oldUrl);
      setAudioUrl(null);
    }
    
    // Reset state
    setIsPlaying(false);
    setIsLoading(false);
    
    // Autoplay new prompt if enabled
    if (autoPlay && text) {
      // Use timeout to ensure state updates have propagated
      setTimeout(() => {
        playNewAudio();
      }, 0);
    }
  }, [text, autoPlay]);

  const playNewAudio = async () => {
    try {
      setIsLoading(true);
      
      const audioBlob = await generateSpeech(text, "nova");
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
      
      const audio = new Audio(url);
      audioRef.current = audio;
      
      audio.addEventListener('play', () => {
        setIsPlaying(true);
        setIsLoading(false);
        onPlayStart?.();
      });
      
      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        onPlayEnd?.();
      });
      
      audio.addEventListener('error', () => {
        setIsPlaying(false);
        setIsLoading(false);
        onPlayEnd?.(); // Notify parent that playback ended (even on error)
        toast({
          title: "Playback Error",
          description: "Could not play audio. Please try again.",
          variant: "destructive",
        });
      });
      
      setIsLoading(false);
      setIsPlaying(true);
      onPlayStart?.();
      
      audio.play().catch((err) => {
        console.error("Play error:", err);
        setIsPlaying(false);
        toast({
          title: "Playback Error",
          description: "Could not start audio playback.",
          variant: "destructive",
        });
      });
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

  const handlePlay = async () => {
    // If no cached audio, generate new
    if (!audioRef.current || !audioUrl) {
      await playNewAudio();
    } else {
      // Replay existing audio
      setIsPlaying(true);
      onPlayStart?.();
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((err) => {
        console.error("Replay error:", err);
        setIsPlaying(false);
        setIsLoading(false);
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
