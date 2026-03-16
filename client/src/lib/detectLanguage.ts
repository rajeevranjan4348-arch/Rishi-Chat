export interface LangResult { code: string; name: string; flag: string; confidence: number }

const LANG_PATTERNS: Array<{ code: string; name: string; flag: string; pattern: RegExp }> = [
  { code: "hi", name: "Hindi",   flag: "🇮🇳", pattern: /[\u0900-\u097F]/ },
  { code: "zh", name: "Chinese", flag: "🇨🇳", pattern: /[\u4E00-\u9FFF]/ },
  { code: "ar", name: "Arabic",  flag: "🇸🇦", pattern: /[\u0600-\u06FF]/ },
  { code: "ja", name: "Japanese",flag: "🇯🇵", pattern: /[\u3040-\u309F\u30A0-\u30FF]/ },
  { code: "ko", name: "Korean",  flag: "🇰🇷", pattern: /[\uAC00-\uD7AF]/ },
  { code: "ru", name: "Russian", flag: "🇷🇺", pattern: /[\u0400-\u04FF]/ },
  { code: "de", name: "German",  flag: "🇩🇪", pattern: /\b(ich|das|ist|und|nicht|ein|sie|aber|auch|wenn|dann|wir|auf|dem|den|des|mit)\b/i },
  { code: "fr", name: "French",  flag: "🇫🇷", pattern: /\b(je|le|la|les|de|du|des|un|une|et|est|pas|que|qui|pour|avec|sur|dans)\b/i },
  { code: "es", name: "Spanish", flag: "🇪🇸", pattern: /\b(el|la|los|las|de|que|en|un|una|es|por|con|para|se|su|no)\b/i },
  { code: "pt", name: "Portuguese", flag: "🇵🇹", pattern: /\b(que|de|não|em|se|do|da|uma|por|com|para|mais)\b/i },
  { code: "it", name: "Italian", flag: "🇮🇹", pattern: /\b(il|lo|la|i|gli|le|di|da|in|con|su|per|tra|fra|che|non|si)\b/i },
];

export function detectLanguage(text: string): LangResult {
  if (!text || text.length < 2) return { code: "en", name: "English", flag: "🇬🇧", confidence: 0.5 };
  for (const l of LANG_PATTERNS) {
    if (l.pattern.test(text)) {
      return { code: l.code, name: l.name, flag: l.flag, confidence: 0.9 };
    }
  }
  return { code: "en", name: "English", flag: "🇬🇧", confidence: 0.8 };
}
