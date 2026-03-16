export type Emotion = "excited" | "frustrated" | "curious" | "happy" | "confused" | "neutral" | "angry" | "sad";

interface EmotionResult { emotion: Emotion; confidence: number; emoji: string; color: string }

const PATTERNS: Array<{ emotion: Emotion; keywords: RegExp; emoji: string; color: string }> = [
  { emotion: "excited",    keywords: /\b(wow|amazing|awesome|incredible|fantastic|love|great|excellent|perfect|brilliant|genius|best|yay|yes|omg)\b/i, emoji: "🤩", color: "#f59e0b" },
  { emotion: "frustrated", keywords: /\b(ugh|frustrated|annoying|stupid|broken|wrong|fail|error|not working|terrible|awful|hate|slow|useless)\b/i, emoji: "😤", color: "#ef4444" },
  { emotion: "curious",    keywords: /\b(how|why|what|when|where|explain|curious|wondering|understand|learn|know|question)\b|\?/i, emoji: "🤔", color: "#6366f1" },
  { emotion: "happy",      keywords: /\b(thanks|thank you|appreciate|helpful|perfect|nice|good|happy|glad|great|pleased|satisfied)\b/i, emoji: "😊", color: "#22c55e" },
  { emotion: "confused",   keywords: /\b(confused|don't understand|unclear|not sure|lost|help|stuck|idk|hm+|wha+t)\b/i, emoji: "😕", color: "#8b5cf6" },
  { emotion: "angry",      keywords: /\b(angry|rage|furious|mad|ridiculous|unacceptable|outrageous|wtf|damn|hell)\b/i, emoji: "😠", color: "#dc2626" },
  { emotion: "sad",        keywords: /\b(sad|disappointed|sorry|unfortunately|failed|couldn't|unable|bad news|upset)\b/i, emoji: "😢", color: "#64748b" },
];

export function detectEmotion(text: string): EmotionResult {
  let best: EmotionResult = { emotion: "neutral", confidence: 0.1, emoji: "😐", color: "#94a3b8" };
  for (const p of PATTERNS) {
    const matches = text.match(new RegExp(p.keywords.source, "gi")) || [];
    if (matches.length > 0) {
      const confidence = Math.min(0.3 + matches.length * 0.2, 0.95);
      if (confidence > best.confidence) {
        best = { emotion: p.emotion, confidence, emoji: p.emoji, color: p.color };
      }
    }
  }
  return best;
}
