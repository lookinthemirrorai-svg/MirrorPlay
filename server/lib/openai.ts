import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface VocalMetrics {
  avgPitch?: number;
  avgVolume?: number;
  speakingRate?: number;
  pitchVariance?: number;
  minPitch?: number;
  maxPitch?: number;
  minVolume?: number;
  maxVolume?: number;
  confidenceScore?: number;
}

export interface ToneAnalysisResult {
  tone: string;
  score: number;
  tips: string[];
  explanation: string;
}

const TONE_CATEGORIES = ["calm", "curious", "neutral", "defensive", "tense", "empathetic", "assertive"];

export async function analyzeTone(text: string, vocalMetrics?: VocalMetrics): Promise<ToneAnalysisResult> {
  try {
    // Build vocal context if metrics are provided
    let vocalContext = '';
    if (vocalMetrics) {
      const parts: string[] = [];
      
      if (vocalMetrics.avgPitch && vocalMetrics.avgPitch > 0) {
        parts.push(`Pitch: ${Math.round(vocalMetrics.avgPitch)}Hz`);
        if (vocalMetrics.minPitch && vocalMetrics.maxPitch) {
          parts.push(`(range: ${Math.round(vocalMetrics.minPitch)}-${Math.round(vocalMetrics.maxPitch)}Hz)`);
        }
      }
      
      if (vocalMetrics.avgVolume && vocalMetrics.avgVolume > -60) {
        parts.push(`Volume: ${Math.round(vocalMetrics.avgVolume)}dB`);
        if (vocalMetrics.minVolume && vocalMetrics.maxVolume) {
          const range = vocalMetrics.maxVolume - vocalMetrics.minVolume;
          parts.push(`(variance: ${Math.round(range)}dB)`);
        }
      }
      
      if (vocalMetrics.speakingRate && vocalMetrics.speakingRate > 0) {
        parts.push(`Speaking rate: ${Math.round(vocalMetrics.speakingRate)} WPM`);
      }
      
      if (vocalMetrics.pitchVariance !== undefined && vocalMetrics.pitchVariance > 0) {
        parts.push(`Pitch variance: ${Math.round(vocalMetrics.pitchVariance)}Hz`);
      }
      
      if (parts.length > 0) {
        vocalContext = `\n\nVocal delivery metrics: ${parts.join(', ')}`;
      }
    }
    
    const systemPrompt = vocalMetrics 
      ? `You are an emotional intelligence expert analyzing both written communication AND vocal delivery. 
Analyze the given text along with vocal metrics to provide:
1. The primary tone (one of: ${TONE_CATEGORIES.join(", ")})
2. A score from 0-100 indicating tone effectiveness (higher is better) - consider BOTH text content AND vocal delivery
3. 2-3 specific, actionable tips for improving emotional intelligence - focus on TEXT-BASED improvements (the vocal coaching will be provided separately)
4. A brief explanation of the tone detected - mention how the vocal delivery reinforces or contradicts the text

For vocal metrics interpretation:
- High pitch (>240Hz) or fast rate (>160 WPM) may suggest tension, excitement, or defensiveness
- Low pitch (<160Hz) or slow rate (<100 WPM) may suggest calmness or uncertainty
- Large volume variance suggests emotional volatility
- Low pitch variance suggests monotone delivery

Respond with JSON in this format:
{
  "tone": "calm",
  "score": 85,
  "tips": ["Tip 1", "Tip 2", "Tip 3"],
  "explanation": "Your response shows..."
}`
      : `You are an emotional intelligence expert analyzing communication tone. 
Analyze the given text and provide:
1. The primary tone (one of: ${TONE_CATEGORIES.join(", ")})
2. A score from 0-100 indicating tone effectiveness (higher is better)
3. 2-3 specific, actionable tips for improving emotional intelligence in communication
4. A brief explanation of the tone detected

Respond with JSON in this format:
{
  "tone": "calm",
  "score": 85,
  "tips": ["Tip 1", "Tip 2", "Tip 3"],
  "explanation": "Your response shows..."
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: `Analyze the tone of this text:\n\n"${text}"${vocalContext}`
        }
      ],
      response_format: { type: "json_object" },
    });

    // Defensive handling for empty or malformed responses
    if (!response.choices || response.choices.length === 0 || !response.choices[0].message.content) {
      console.error("OpenAI returned no choices or empty content");
      throw new Error("Analysis service returned empty response");
    }

    const result = JSON.parse(response.choices[0].message.content);
    
    // Validate response structure
    if (!result || typeof result !== "object") {
      throw new Error("Invalid analysis response format");
    }
    
    return {
      tone: result.tone || "neutral",
      score: Math.max(0, Math.min(100, result.score || 50)),
      tips: Array.isArray(result.tips) ? result.tips.slice(0, 3) : ["Focus on clear communication", "Take time to reflect", "Practice active listening"],
      explanation: result.explanation || "Analysis completed successfully"
    };
  } catch (error) {
    console.error("Tone analysis error:", error);
    if (error instanceof Error && error.message.includes("Analysis service")) {
      throw error;
    }
    throw new Error("Failed to analyze tone. Please try again.");
  }
}

export async function generateSpeech(text: string, voice: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer" = "nova"): Promise<Buffer> {
  try {
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: voice,
      input: text,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    return buffer;
  } catch (error) {
    console.error("TTS error:", error);
    throw new Error("Failed to generate speech");
  }
}
