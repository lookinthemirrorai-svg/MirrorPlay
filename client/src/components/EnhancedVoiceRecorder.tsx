import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, Square } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { VocalAnalyzer, type VocalMetrics } from "@/lib/vocalAnalyzer";
import VocalMetricsDisplay from "./VocalMetricsDisplay";

export interface RecordingResult {
  transcript: string;
  vocalMetrics: {
    avgPitch: number;
    avgVolume: number;
    speakingRate: number;
    pitchVariance: number;
  };
}

interface EnhancedVoiceRecorderProps {
  onRecordingComplete: (result: RecordingResult) => void;
}

export default function EnhancedVoiceRecorder({ onRecordingComplete }: EnhancedVoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [currentMetrics, setCurrentMetrics] = useState<VocalMetrics>({ pitch: 0, volume: -60, isVoiceActive: false });
  const [speakingRate, setSpeakingRate] = useState(0);
  const [isSupported, setIsSupported] = useState(true);
  
  const recognitionRef = useRef<any>(null);
  const vocalAnalyzerRef = useRef<VocalAnalyzer | null>(null);
  const metricsHistoryRef = useRef<VocalMetrics[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const { toast } = useToast();

  useEffect(() => {
    // Check browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSupported(false);
      toast({
        title: "Voice Input Not Supported",
        description: "Your browser doesn't support voice recognition. Please use Chrome or Edge.",
        variant: "destructive",
      });
      return;
    }

    // Initialize Speech Recognition
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';
      let wordCount = 0;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcriptPart + ' ';
          wordCount += transcriptPart.trim().split(/\s+/).length;
        } else {
          interim += transcriptPart;
        }
      }

      if (final) {
        const newTranscript = transcript + final;
        setTranscript(newTranscript);
        setInterimTranscript('');
        
        // Update word count for WPM calculation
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
      console.error('Speech recognition error:', event.error);
      
      if (event.error === 'not-allowed') {
        toast({
          title: "Microphone Permission Denied",
          description: "Please allow microphone access to use voice input.",
          variant: "destructive",
        });
      } else if (event.error !== 'no-speech') {
        toast({
          title: "Recognition Error",
          description: "Could not process speech. Please try again.",
          variant: "destructive",
        });
      }
      
      stopRecording();
    };

    recognition.onend = () => {
      if (isRecording) {
        try {
          recognition.start();
        } catch (e) {
          console.error('Failed to restart recognition:', e);
          stopRecording();
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [transcript, isRecording]);

  const startRecording = async () => {
    if (!isSupported) return;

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
        if (!isRecording || !vocalAnalyzerRef.current) return;
        
        const metrics = vocalAnalyzerRef.current.getMetrics();
        setCurrentMetrics(metrics);
        metricsHistoryRef.current.push(metrics);
        
        animationFrameRef.current = requestAnimationFrame(collectMetrics);
      };
      
      // Reset and start
      setTranscript('');
      setInterimTranscript('');
      setSpeakingRate(0);
      
      setIsRecording(true);
      recognitionRef.current.start();
      collectMetrics();
      
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast({
        title: "Recording Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    
    // Stop animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    // Stop speech recognition
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    // Stop microphone stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    // Calculate final metrics with safe defaults
    let vocalMetrics = {
      avgPitch: 0,
      avgVolume: -60,
      speakingRate: 0,
      pitchVariance: 0,
    };
    
    if (vocalAnalyzerRef.current && metricsHistoryRef.current.length > 0) {
      const stats = vocalAnalyzerRef.current.getSessionStats(metricsHistoryRef.current);
      const finalRate = vocalAnalyzerRef.current.getSpeakingRate();
      
      vocalMetrics = {
        avgPitch: stats.avgPitch,
        avgVolume: stats.avgVolume,
        speakingRate: finalRate,
        pitchVariance: stats.pitchVariance,
      };
      
      console.log('[VoiceRecorder] Collected vocal metrics:', { vocalMetrics, samplesCount: metricsHistoryRef.current.length });
    } else {
      console.warn('[VoiceRecorder] No vocal metrics collected, using defaults');
    }
    
    // Clean up analyzer
    if (vocalAnalyzerRef.current) {
      vocalAnalyzerRef.current.reset();
      vocalAnalyzerRef.current.disconnect();
      vocalAnalyzerRef.current = null;
    }
    
    // Always call onRecordingComplete if we have a transcript
    if (transcript.trim()) {
      console.log('[VoiceRecorder] Completing recording:', { 
        transcriptLength: transcript.trim().length,
        vocalMetrics 
      });
      onRecordingComplete({
        transcript: transcript.trim(),
        vocalMetrics,
      });
    } else {
      console.warn('[VoiceRecorder] No transcript available, cannot submit for analysis');
    }
  };

  const clearTranscript = () => {
    setTranscript('');
    setInterimTranscript('');
  };

  if (!isSupported) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          Voice input is not supported in your browser. Please use Chrome or Edge.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-4">
            {/* Recording Button */}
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
                    {transcript ? "Tap to record again" : "Tap to start recording"}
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
                <span className="text-muted-foreground italic">{interimTranscript}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>{transcript.length + interimTranscript.length} / 500 characters</span>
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
