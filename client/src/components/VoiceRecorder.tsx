import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, Square, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

interface VoiceRecorderProps {
  onTranscriptChange: (transcript: string) => void;
  onRecordingStateChange?: (isRecording: boolean) => void;
}

export default function VoiceRecorder({
  onTranscriptChange,
  onRecordingStateChange,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Check if browser supports Speech Recognition
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
      toast({
        title: "Voice Input Not Supported",
        description:
          "Your browser doesn't support voice recognition. Please use Chrome or Edge.",
        variant: "destructive",
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcriptPart + " ";
        } else {
          interim += transcriptPart;
        }
      }

      if (final) {
        const newTranscript = transcript + final;
        setTranscript(newTranscript);
        onTranscriptChange(newTranscript);
        setInterimTranscript("");
      } else if (interim) {
        setInterimTranscript(interim);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);

      if (event.error === "not-allowed") {
        toast({
          title: "Microphone Permission Denied",
          description: "Please allow microphone access to use voice input.",
          variant: "destructive",
        });
      } else if (event.error === "no-speech") {
        // Silent, let user retry
      } else {
        toast({
          title: "Recognition Error",
          description: "Could not process speech. Please try again.",
          variant: "destructive",
        });
      }

      setIsRecording(false);
      onRecordingStateChange?.(false);
    };

    recognition.onend = () => {
      if (isRecording) {
        // Restart if we're still supposed to be recording
        try {
          recognition.start();
        } catch (e) {
          console.error("Failed to restart recognition:", e);
          setIsRecording(false);
          onRecordingStateChange?.(false);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [transcript, isRecording]);

  const startRecording = () => {
    if (!isSupported || !recognitionRef.current) return;

    try {
      setTranscript("");
      setInterimTranscript("");
      onTranscriptChange("");
      recognitionRef.current.start();
      setIsRecording(true);
      onRecordingStateChange?.(true);
    } catch (error) {
      console.error("Failed to start recording:", error);
      toast({
        title: "Recording Error",
        description: "Could not start voice recording. Please try again.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      onRecordingStateChange?.(false);
    }
  };

  const clearTranscript = () => {
    setTranscript("");
    setInterimTranscript("");
    onTranscriptChange("");
  };

  if (!isSupported) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          Voice input is not supported in your browser. Please use Chrome or
          Edge, or type your response instead.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-4">
            <Button
              size="lg"
              variant={isRecording ? "destructive" : "default"}
              className="rounded-full w-20 h-20"
              onClick={isRecording ? stopRecording : startRecording}
              data-testid="button-voice-record"
            >
              <AnimatePresence mode="wait">
                {isRecording ? (
                  <motion.div
                    key="recording"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <Square className="w-8 h-8" fill="currentColor" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <Mic className="w-8 h-8" />
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>

            <div className="text-center">
              {isRecording ? (
                <div className="space-y-1">
                  <motion.div
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="text-sm font-medium text-destructive"
                  >
                    Recording...
                  </motion.div>
                  <p className="text-xs text-muted-foreground">
                    Speak naturally - your voice is being transcribed
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {transcript ? "Recording paused" : "Tap to start recording"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Speak your honest response to the challenge
                  </p>
                </div>
              )}
            </div>
          </div>

          {(transcript || interimTranscript) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-accent/20 rounded-lg"
            >
              <div className="text-sm leading-relaxed">
                <span className="text-foreground">{transcript}</span>
                <span className="text-muted-foreground italic">
                  {interimTranscript}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {transcript.length + interimTranscript.length} / 500
                  characters
                </span>
                {transcript && !isRecording && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={clearTranscript}
                    data-testid="button-clear-transcript"
                  >
                    Clear
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
