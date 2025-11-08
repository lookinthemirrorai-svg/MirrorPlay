// Vocal metrics analyzer using Web Audio API
// Extracts pitch (Hz), volume (dB), and speaking rate (WPM)

export interface VocalMetrics {
  pitch: number; // Hz
  volume: number; // dB
  isVoiceActive: boolean;
}

export class VocalAnalyzer {
  private audioContext: AudioContext;
  private analyser: AnalyserNode;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private timeDomainData: Float32Array;
  private frequencyData: Uint8Array;
  
  // Speech detection
  private wordTimestamps: number[] = [];
  private wordCount: number = 0;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.8;
    
    this.timeDomainData = new Float32Array(this.analyser.fftSize);
    this.frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
  }

  connectStream(stream: MediaStream): void {
    if (this.sourceNode) {
      this.sourceNode.disconnect();
    }
    
    this.sourceNode = this.audioContext.createMediaStreamSource(stream);
    this.sourceNode.connect(this.analyser);
  }

  disconnect(): void {
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
  }

  // Get current vocal metrics
  getMetrics(): VocalMetrics {
    this.analyser.getFloatTimeDomainData(this.timeDomainData);
    this.analyser.getByteFrequencyData(this.frequencyData);

    const volume = this.calculateVolume();
    const pitch = this.calculatePitch();
    
    // Voice activity detection: volume above -35dB AND either pitch detected or sufficient energy
    const isVoiceActive = volume > -35 && (pitch > 0 || volume > -25);

    return { pitch, volume, isVoiceActive };
  }

  // Calculate volume in dBFS (decibels relative to full scale)
  private calculateVolume(): number {
    let sum = 0;
    for (let i = 0; i < this.timeDomainData.length; i++) {
      sum += this.timeDomainData[i] * this.timeDomainData[i];
    }
    const rms = Math.sqrt(sum / this.timeDomainData.length);
    
    // Avoid log(0)
    if (rms < 0.0001) return -60;
    
    // Convert to dBFS (full scale = 1.0)
    // Typical speech: -30 to -10 dBFS
    const db = 20 * Math.log10(rms);
    return Math.max(-60, Math.min(0, db));
  }

  // Calculate pitch using improved autocorrelation with preprocessing
  private calculatePitch(): number {
    const sampleRate = this.audioContext.sampleRate;
    let buffer = new Float32Array(this.timeDomainData);
    const SIZE = buffer.length;
    
    // 1. Remove DC offset (high-pass filtering)
    let sum = 0;
    for (let i = 0; i < SIZE; i++) {
      sum += buffer[i];
    }
    const dcOffset = sum / SIZE;
    for (let i = 0; i < SIZE; i++) {
      buffer[i] -= dcOffset;
    }
    
    // 2. Check signal strength (RMS)
    let rms = 0;
    for (let i = 0; i < SIZE; i++) {
      rms += buffer[i] * buffer[i];
    }
    rms = Math.sqrt(rms / SIZE);
    
    // Increase threshold for better noise rejection
    if (rms < 0.02) return 0;
    
    // 3. Apply simple hamming window to reduce edge effects
    for (let i = 0; i < SIZE; i++) {
      buffer[i] *= 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (SIZE - 1));
    }
    
    // 4. Autocorrelation with confidence check
    const minPeriod = Math.floor(sampleRate / 500); // Max 500 Hz
    const maxPeriod = Math.floor(sampleRate / 80);  // Min 80 Hz
    
    const correlations = new Float32Array(maxPeriod + 1);
    for (let lag = minPeriod; lag <= maxPeriod; lag++) {
      let sum = 0;
      for (let i = 0; i < SIZE - lag; i++) {
        sum += buffer[i] * buffer[i + lag];
      }
      correlations[lag] = sum;
    }
    
    // 5. Find maximum correlation peak
    let maxVal = -Infinity;
    let maxPos = -1;
    
    for (let lag = minPeriod; lag <= maxPeriod; lag++) {
      if (correlations[lag] > maxVal) {
        maxVal = correlations[lag];
        maxPos = lag;
      }
    }
    
    // 6. Confidence check - correlation should be strong
    const confidence = maxVal / correlations[0]; // Normalize by lag-0
    if (confidence < 0.5 || maxPos === -1) return 0;
    
    // 7. Parabolic interpolation for sub-sample accuracy
    let T0 = maxPos;
    if (maxPos > minPeriod && maxPos < maxPeriod) {
      const x1 = correlations[T0 - 1];
      const x2 = correlations[T0];
      const x3 = correlations[T0 + 1];
      const a = (x1 + x3 - 2 * x2) / 2;
      const b = (x3 - x1) / 2;
      
      if (Math.abs(a) > 0.0001) {
        const offset = -b / (2 * a);
        if (Math.abs(offset) < 1) {
          T0 = T0 + offset;
        }
      }
    }
    
    const frequency = sampleRate / T0;
    
    // Final sanity check
    if (frequency < 80 || frequency > 500) return 0;
    
    return Math.round(frequency);
  }

  // Track words for WPM calculation
  onWordDetected(count: number = 1): void {
    const now = Date.now();
    for (let i = 0; i < count; i++) {
      this.wordTimestamps.push(now);
    }
    this.wordCount += count;
  }

  // Calculate speaking rate (Words Per Minute)
  getSpeakingRate(): number {
    if (this.wordCount < 2) return 0;
    
    const firstWord = this.wordTimestamps[0];
    const lastWord = this.wordTimestamps[this.wordTimestamps.length - 1];
    const durationMinutes = (lastWord - firstWord) / 60000;
    
    if (durationMinutes < 0.01) return 0; // Less than 0.6 seconds
    
    return Math.round(this.wordCount / durationMinutes);
  }

  // Reset for new recording
  reset(): void {
    this.wordTimestamps = [];
    this.wordCount = 0;
  }

  // Get aggregated metrics over a session
  getSessionStats(samples: VocalMetrics[]): {
    avgPitch: number;
    minPitch: number;
    maxPitch: number;
    pitchVariance: number;
    avgVolume: number;
    minVolume: number;
    maxVolume: number;
  } {
    const activeSamples = samples.filter(s => s.isVoiceActive && s.pitch > 0);
    
    if (activeSamples.length === 0) {
      return {
        avgPitch: 0,
        minPitch: 0,
        maxPitch: 0,
        pitchVariance: 0,
        avgVolume: -60,
        minVolume: -60,
        maxVolume: -60,
      };
    }
    
    const pitches = activeSamples.map(s => s.pitch);
    const volumes = activeSamples.map(s => s.volume);
    
    const avgPitch = pitches.reduce((a, b) => a + b, 0) / pitches.length;
    const minPitch = Math.min(...pitches);
    const maxPitch = Math.max(...pitches);
    
    const pitchVariance = Math.sqrt(
      pitches.reduce((sum, p) => sum + Math.pow(p - avgPitch, 2), 0) / pitches.length
    );
    
    const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
    const minVolume = Math.min(...volumes);
    const maxVolume = Math.max(...volumes);
    
    return {
      avgPitch: Math.round(avgPitch),
      minPitch: Math.round(minPitch),
      maxPitch: Math.round(maxPitch),
      pitchVariance: Math.round(pitchVariance),
      avgVolume: Math.round(avgVolume),
      minVolume: Math.round(minVolume),
      maxVolume: Math.round(maxVolume),
    };
  }
}

// Helper: Convert Hz to musical note (for debugging/display)
export function frequencyToNote(frequency: number): string {
  if (frequency === 0) return '---';
  
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const A4 = 440;
  const C0 = A4 * Math.pow(2, -4.75);
  
  if (frequency < 20) return '---';
  
  const halfSteps = 12 * Math.log2(frequency / C0);
  const octave = Math.floor(halfSteps / 12);
  const note = Math.round(halfSteps % 12);
  
  return `${noteNames[note]}${octave}`;
}
