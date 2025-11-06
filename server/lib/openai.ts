import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface ToneAnalysisResult {
  tone: string;
  score: number;
  tips: string[];
  explanation: string;
}

const TONE_CATEGORIES = ["calm", "curious", "neutral", "defensive", "tense", "empathetic", "assertive"];

export async function analyzeTone(text: string): Promise<ToneAnalysisResult> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an emotional intelligence expert analyzing communication tone. 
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
}`
        },
        {
          role: "user",
          content: `Analyze the tone of this text:\n\n"${text}"`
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
