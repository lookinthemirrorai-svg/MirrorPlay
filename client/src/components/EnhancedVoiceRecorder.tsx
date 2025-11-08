import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, Square } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { VocalAnalyzer, type VocalMetrics } from "@/lib/vocalAnalyzer";
import VocalMetricsDisplay from "./VocalMetricsDisplay";
import { assessDeviceQuality } from "@/lib/deviceQuality";

export interface RecordingResult {
  transcript: string;
  vocalMetrics: {
    avgPitch: number;
    avgVolume: number;
    speakingRate: number;
    pitchVariance: number;
    deviceInfo?: string;
    confidenceScore?: number;
  };
}

interface EnhancedVoiceRecorderProps {
  onRecordingComplete: (result: RecordingResult) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
}

export default function EnhancedVoiceRecorder({
  onRecordingComplete,
  onRecordingStart,
  onRecordingStop,
}: EnhancedVoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [currentMetrics, setCurrentMetrics] = useState<VocalMetrics>({
    pitch: 0,
    volume: -60,
    isVoiceActive: false,
  });
  const [speakingRate, setSpeakingRate] = useState(0);
  const [isSupported, setIsSupported] = useState(true);

  const recognitionRef = useRef<any>(null);
  const vocalAnalyzerRef = useRef<VocalAnalyzer | null>(null);
  const metricsHistoryRef = useRef<VocalMetrics[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const transcriptRef = useRef<string>("");
  const isRecordingRef = useRef<boolean>(false);

  const { toast } = useToast();

  // Initialize speech recognition ONCE
  useEffect(() => {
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
      let wordCount = 0;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcriptPart + " ";
          wordCount += transcriptPart.trim().split(/\s+/).length;
        } else {
          interim += transcriptPart;
        }
      }

      if (final) {
        transcriptRef.current = transcriptRef.current + final;
        setTranscript(transcriptRef.current);
        setInterimTranscript("");

        if (vocalAnalyzerRef.current) {
          for (let i = 0; i < wordCount; i++) {
            vocalAnalyzerRef.current.onWordDetected();
          }
          setSpeakingRate(vocalAnalyzerRef.current.getSpeakingRate());
        }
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
        setIsRecording(false);
        isRecordingRef.current = false;
      } else if (event.error === "aborted") {
        // Ignore aborted errors - they happen during normal stop operations
        return;
      } else if (event.error !== "no-speech") {
        toast({
          title: "Recognition Error",
          description: "Could not process speech. Please try again.",
          variant: "destructive",
        });
      }
    };

    recognition.onend = () => {
      if (isRecordingRef.current) {
        try {
          recognition.start();
        } catch (e) {
          console.error("Failed to restart recognition:", e);
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore errors on cleanup
        }
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []); // Empty dependency array - only initialize once

  const collectDeviceMetadata = async (
    stream: MediaStream,
  ): Promise<string> => {
    try {
      const audioTrack = stream.getAudioTracks()[0];
      const settings = audioTrack.getSettings();

      const deviceInfo = {
        userAgent: navigator.userAgent,
        deviceLabel: audioTrack.label || "Unknown Device",
        sampleRate: settings.sampleRate || 48000,
        channelCount: settings.channelCount || 1,
        echoCancellation: settings.echoCancellation,
        noiseSuppression: settings.noiseSuppression,
        autoGainControl: settings.autoGainControl,
      };

      return JSON.stringify(deviceInfo);
    } catch (error) {
      console.error("Failed to collect device metadata:", error);
      return JSON.stringify({ userAgent: navigator.userAgent });
    }
  };

  const startRecording = async () => {
    if (!isSupported || !recognitionRef.current) return;

    try {
      // Get microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Initialize vocal analyzer
      const analyzer = new VocalAnalyzer();
      analyzer.connectStream(stream);
      vocalAnalyzerRef.current = analyzer;
      metricsHistoryRef.current = [];

      // Start real-time metrics collection
      const collectMetrics = () => {
        if (!isRecordingRef.current || !vocalAnalyzerRef.current) return;

        const metrics = vocalAnalyzerRef.current.getMetrics();
        setCurrentMetrics(metrics);
        metricsHistoryRef.current.push(metrics);

        animationFrameRef.current = requestAnimationFrame(collectMetrics);
      };

      // Reset state
      transcriptRef.current = "";
      setTranscript("");
      setInterimTranscript("");
      setSpeakingRate(0);

      // Update recording state
      isRecordingRef.current = true;
      setIsRecording(true);

      // Start recognition
      recognitionRef.current.start();
      collectMetrics();

      // Notify parent that recording started
      onRecordingStart?.();
    } catch (error) {
      console.error("Failed to start recording:", error);
      toast({
        title: "Recording Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = async () => {
    // Update recording state immediately
    isRecordingRef.current = false;
    setIsRecording(false);

    // Notify parent that recording stopped
    onRecordingStop?.();

    // Stop animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Stop speech recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore errors when stopping
      }
    }

    // Collect device metadata before stopping stream
    let deviceInfo: string | undefined;
    if (streamRef.current) {
      deviceInfo = await collectDeviceMetadata(streamRef.current);
    }

    // Stop microphone stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    // Calculate confidence score based on device quality
    const qualityAssessment = assessDeviceQuality(deviceInfo);
    console.log(
      "[VoiceRecorder] Device quality assessment:",
      qualityAssessment,
    );

    // Calculate final metrics with safe defaults
    let vocalMetrics = {
      avgPitch: 0,
      avgVolume: -60,
      speakingRate: 0,
      pitchVariance: 0,
      deviceInfo,
      confidenceScore: qualityAssessment.confidenceScore,
    };

    if (vocalAnalyzerRef.current && metricsHistoryRef.current.length > 0) {
      const stats = vocalAnalyzerRef.current.getSessionStats(
        metricsHistoryRef.current,
      );
      const finalRate = vocalAnalyzerRef.current.getSpeakingRate();

      vocalMetrics = {
        avgPitch: stats.avgPitch,
        avgVolume: stats.avgVolume,
        speakingRate: finalRate,
        pitchVariance: stats.pitchVariance,
        deviceInfo,
        confidenceScore: qualityAssessment.confidenceScore,
      };

      console.log("[VoiceRecorder] Collected vocal metrics:", {
        vocalMetrics,
        samplesCount: metricsHistoryRef.current.length,
      });
    } else {
      console.warn(
        "[VoiceRecorder] No vocal metrics collected, using defaults",
      );
    }

    // Clean up analyzer
    if (vocalAnalyzerRef.current) {
      vocalAnalyzerRef.current.reset();
      vocalAnalyzerRef.current.disconnect();
      vocalAnalyzerRef.current = null;
    }

    // Use transcriptRef to get the final transcript
    const finalTranscript = transcriptRef.current.trim();

    if (finalTranscript) {
      console.log("[VoiceRecorder] Completing recording:", {
        transcriptLength: finalTranscript.length,
        vocalMetrics,
      });
      onRecordingComplete({
        transcript: finalTranscript,
        vocalMetrics,
      });
    } else {
      console.warn(
        "[VoiceRecorder] No transcript available, cannot submit for analysis",
      );
    }
  };

  const clearTranscript = () => {
    transcriptRef.current = "";
    setTranscript("");
    setInterimTranscript("");
  };

  if (!isSupported) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          Voice input is not supported in your browser. Please use Chrome or
          Edge.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-4">
            {/* Recording Button with Voice Activity Animation */}
            <div className="relative">
              {/* Animated rings when voice is active */}
              {isRecording && currentMetrics.isVoiceActive && (
                <>
                  <motion.div
                    className="absolute inset-0 rounded-full border-4 border-primary"
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: 1.4, opacity: 0 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                  <motion.div
                    className="absolute inset-0 rounded-full border-4 border-primary"
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: 1.4, opacity: 0 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "easeOut",
                      delay: 0.3,
                    }}
                  />
                  <motion.div
                    className="absolute inset-0 rounded-full border-4 border-primary"
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: 1.4, opacity: 0 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "easeOut",
                      delay: 0.6,
                    }}
                  />
                </>
              )}

              <Button
                size="lg"
                variant={isRecording ? "destructive" : "default"}
                className="rounded-full w-20 h-20 relative z-10"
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
            </div>

            {/* Status */}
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
                    Speak naturally - we're analyzing your voice
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {transcript
                      ? "Tap to record again"
                      : "Tap to start recording"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Your voice will be analyzed in real-time
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Real-Time Metrics */}
          {isRecording && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <VocalMetricsDisplay
                pitch={currentMetrics.pitch}
                volume={currentMetrics.volume}
                speakingRate={speakingRate}
                isActive={currentMetrics.isVoiceActive}
              />
            </motion.div>
          )}

          {/* Transcript */}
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
