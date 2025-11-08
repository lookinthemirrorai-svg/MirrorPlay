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
  exampleResponses?: string[];
}

const TONE_CATEGORIES = [
  "calm",
  "curious",
  "neutral",
  "defensive",
  "tense",
  "empathetic",
  "assertive",
];

export async function analyzeTone(
  text: string,
  prompt?: string,
  vocalMetrics?: VocalMetrics,
): Promise<ToneAnalysisResult> {
  try {
    // Build scenario context if prompt is provided
    let scenarioContext = "";
    if (prompt) {
      scenarioContext = `\n\nCommunication scenario: "${prompt}"`;
    }

    // Build vocal context if metrics are provided (using qualitative descriptors only)
    let vocalContext = "";
    if (vocalMetrics) {
      const parts: string[] = [];

      if (vocalMetrics.avgPitch && vocalMetrics.avgPitch > 0) {
        let pitchDesc = "moderate";
        if (vocalMetrics.avgPitch > 220) pitchDesc = "elevated";
        else if (vocalMetrics.avgPitch < 160) pitchDesc = "low";
        parts.push(`Pitch: ${pitchDesc}`);

        if (vocalMetrics.minPitch && vocalMetrics.maxPitch) {
          const range = vocalMetrics.maxPitch - vocalMetrics.minPitch;
          if (range > 60) parts.push("(wide pitch range)");
          else if (range < 20) parts.push("(narrow pitch range)");
        }
      }

      if (vocalMetrics.avgVolume && vocalMetrics.avgVolume > -60) {
        let volumeDesc = "moderate";
        if (vocalMetrics.avgVolume > -12) volumeDesc = "loud";
        else if (vocalMetrics.avgVolume < -20) volumeDesc = "soft";
        parts.push(`Volume: ${volumeDesc}`);

        if (vocalMetrics.minVolume && vocalMetrics.maxVolume) {
          const range = vocalMetrics.maxVolume - vocalMetrics.minVolume;
          if (range > 15) parts.push("(significant volume variation)");
        }
      }

      if (vocalMetrics.speakingRate && vocalMetrics.speakingRate > 0) {
        let rateDesc = "moderate";
        if (vocalMetrics.speakingRate > 160) rateDesc = "fast";
        else if (vocalMetrics.speakingRate < 110) rateDesc = "slow";
        parts.push(`Speaking pace: ${rateDesc}`);
      }

      if (
        vocalMetrics.pitchVariance !== undefined &&
        vocalMetrics.pitchVariance > 0
      ) {
        let varianceDesc = "moderate";
        if (vocalMetrics.pitchVariance > 40) varianceDesc = "very expressive";
        else if (vocalMetrics.pitchVariance < 15) varianceDesc = "monotone";
        parts.push(`Vocal expressiveness: ${varianceDesc}`);
      }

      if (parts.length > 0) {
        vocalContext = `\n\nVocal delivery: ${parts.join(", ")}`;
      }
    }

    const baseInstructions = prompt
      ? `You are analyzing how someone responded to this communication scenario: "${prompt}". Assess if their tone is appropriate for this specific situation.`
      : `You are an emotional intelligence expert analyzing communication tone.`;

    const systemPrompt = vocalMetrics
      ? `${baseInstructions}
Analyze the given text along with vocal metrics to provide:
1. The primary tone (one of: ${TONE_CATEGORIES.join(", ")})
2. A score from 0-100 indicating tone effectiveness (higher is better) - consider BOTH text content AND vocal delivery${prompt ? ", and whether the tone fits the scenario" : ""}
3. 2-3 specific, actionable tips for improving emotional intelligence - focus on TEXT-BASED improvements (the vocal coaching will be provided separately)${prompt ? ", tailored to this specific scenario" : ""}
4. A brief explanation of the tone detected - mention how the vocal delivery reinforces or contradicts the text${prompt ? ", and whether it matches what the scenario requires" : ""}
5. ${prompt ? `Based on this communication scenario: "${prompt}", provide 2-3 example responses that would be effective. Show different acceptable approaches (e.g., assertive, empathetic, diplomatic). Keep each example concise (1-2 sentences).` : "Provide 2-3 example responses that would be effective for this type of communication. Show different approaches (e.g., assertive, empathetic, diplomatic). Keep each example concise (1-2 sentences)."}

For vocal metrics interpretation:
- Elevated pitch or fast pace may suggest tension, excitement, or defensiveness
- Low pitch or slow pace may suggest calmness or uncertainty
- Significant volume variation suggests emotional volatility
- Monotone delivery (low pitch variance) suggests lack of engagement or emotional control

Respond with JSON in this format:
{
  "tone": "calm",
  "score": 85,
  "tips": ["Tip 1", "Tip 2", "Tip 3"],
  "explanation": "Your response shows...",
  "exampleResponses": ["Example 1", "Example 2", "Example 3"]
}`
      : `${baseInstructions}
Analyze the given text and provide:
1. The primary tone (one of: ${TONE_CATEGORIES.join(", ")})
2. A score from 0-100 indicating tone effectiveness (higher is better)${prompt ? ", considering whether it fits the scenario" : ""}
3. 2-3 specific, actionable tips for improving emotional intelligence in communication${prompt ? ", tailored to this specific scenario" : ""}
4. A brief explanation of the tone detected${prompt ? ", including whether it matches what the scenario requires" : ""}
5. ${prompt ? `Based on this communication scenario: "${prompt}", provide 2-3 example responses that would be effective. Show different acceptable approaches (e.g., assertive, empathetic, diplomatic). Keep each example concise (1-2 sentences).` : "Provide 2-3 example responses that would be effective for this type of communication. Show different approaches (e.g., assertive, empathetic, diplomatic). Keep each example concise (1-2 sentences)."}

Respond with JSON in this format:
{
  "tone": "calm",
  "score": 85,
  "tips": ["Tip 1", "Tip 2", "Tip 3"],
  "explanation": "Your response shows...",
  "exampleResponses": ["Example 1", "Example 2", "Example 3"]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: `Analyze the tone of this response:\n\n"${text}"${scenarioContext}${vocalContext}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    // Defensive handling for empty or malformed responses
    if (
      !response.choices ||
      response.choices.length === 0 ||
      !response.choices[0].message.content
    ) {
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
      tips: Array.isArray(result.tips)
        ? result.tips.slice(0, 3)
        : [
            "Focus on clear communication",
            "Take time to reflect",
            "Practice active listening",
          ],
      explanation: result.explanation || "Analysis completed successfully",
      exampleResponses: Array.isArray(result.exampleResponses)
        ? result.exampleResponses.slice(0, 3)
        : undefined,
    };
  } catch (error) {
    console.error("Tone analysis error:", error);
    if (error instanceof Error && error.message.includes("Analysis service")) {
      throw error;
    }
    throw new Error("Failed to analyze tone. Please try again.");
  }
}

export async function generateSpeech(
  text: string,
  voice: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer" = "nova",
): Promise<Buffer> {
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
