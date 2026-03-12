import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, Volume2, VolumeX, Globe, Search, Paperclip, Image, X } from "lucide-react";

const PERSONAS = ["Witty", "Professional", "Friendly", "Sarcastic", "Technical"];

interface WeatherData {
  temperature: number;
  weathercode: number;
  windspeed: number;
}

interface ChatMessage {
  role: "user" | "ai";
  text: string;
  sources?: string[];
  mediaUrl?: string;
  mediaType?: "image" | "file";
  mediaName?: string;
}

function getWeatherDesc(code: number): string {
  if (code === 0) return "CLEAR";
  if (code <= 3) return "CLOUDY";
  if (code <= 9) return "FOGGY";
  if (code <= 29) return "DRIZZLE";
  if (code <= 39) return "FOGGY";
  if (code <= 49) return "ICING";
  if (code <= 59) return "DRIZZLE";
  if (code <= 69) return "RAIN";
  if (code <= 79) return "SNOW";
  if (code <= 99) return "STORM";
  return "UNKNOWN";
}

function getWeatherIcon(code: number): string {
  if (code === 0) return "☀";
  if (code <= 3) return "⛅";
  if (code <= 49) return "🌫";
  if (code <= 69) return "🌧";
  if (code <= 79) return "❄";
  return "⛈";
}

const ELEVENLABS_VOICE_ID = "IvLWq57RKibBrqZGpQrC";
const audioQueue: HTMLAudioElement[] = [];
let isPlayingAudio = false;

async function elevenLabsSpeak(text: string): Promise<void> {
  try {
    const res = await fetch("/api/elevenlabs-tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 500), voiceId: ELEVENLABS_VOICE_ID }),
    });
    if (!res.ok) throw new Error("ElevenLabs failed");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audioQueue.push(audio);
    if (!isPlayingAudio) playNextInQueue();
  } catch (e) {
    console.warn("ElevenLabs TTS failed, falling back to browser TTS", e);
    const utt = new SpeechSynthesisUtterance(text.slice(0, 300));
    utt.rate = 0.95; utt.pitch = 0.8;
    window.speechSynthesis.speak(utt);
  }
}

function playNextInQueue() {
  const next = audioQueue.shift();
  if (!next) { isPlayingAudio = false; return; }
  isPlayingAudio = true;
  next.play().catch(() => {});
  next.onended = () => { URL.revokeObjectURL(next.src); playNextInQueue(); };
  next.onerror = () => { playNextInQueue(); };
}

function stopAllAudio() {
  audioQueue.length = 0;
  isPlayingAudio = false;
  window.speechSynthesis.cancel();
}

export function GlowingOrb({ listening, thinking, accent }: { listening: boolean; thinking: boolean; accent: string }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 200, height: 200 }}>
      {[1, 2, 3].map(i => (
        <motion.div
          key={i}
          className="absolute rounded-full border"
          style={{
            width: 80 + i * 38,
            height: 80 + i * 38,
            borderColor: `${accent}${thinking ? "55" : "22"}`,
            borderStyle: "dashed",
          }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: 6 + i * 2, repeat: Infinity, ease: "linear" }}
        />
      ))}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 140,
          height: 140,
          background: `radial-gradient(circle, ${accent}33 0%, transparent 70%)`,
          filter: "blur(10px)",
        }}
        animate={{ scale: listening ? [1, 1.25, 1] : thinking ? [1, 1.1, 1] : [1, 1.04, 1] }}
        transition={{ duration: listening ? 0.4 : 2, repeat: Infinity }}
      />
      <motion.div
        className="rounded-full relative overflow-hidden"
        style={{
          width: 108,
          height: 108,
          background: `radial-gradient(circle at 33% 33%, white 0%, ${accent} 28%, #003f40 68%, #000 100%)`,
          boxShadow: `0 0 40px ${accent}, 0 0 80px ${accent}66, 0 0 120px ${accent}33`,
        }}
        animate={{
          boxShadow: listening
            ? [`0 0 40px ${accent}, 0 0 80px #ff000066`, `0 0 60px ${accent}, 0 0 120px #ff000099`, `0 0 40px ${accent}, 0 0 80px #ff000066`]
            : [`0 0 40px ${accent}, 0 0 80px ${accent}66`, `0 0 60px ${accent}, 0 0 120px ${accent}99`, `0 0 40px ${accent}, 0 0 80px ${accent}66`],
          scale: [1, 1.02, 1],
        }}
        transition={{ duration: listening ? 0.4 : 2.5, repeat: Infinity }}
      >
        <div className="absolute rounded-full" style={{ width: 36, height: 36, top: 14, left: 14, background: "rgba(255,255,255,0.4)", filter: "blur(8px)" }} />
        {thinking && (
          <motion.div
            className="absolute w-full"
            style={{ height: 2, background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
            animate={{ top: ["0%", "100%", "0%"] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          />
        )}
      </motion.div>
    </div>
  );
}

// Source cards shown below AI messages
function SourceCards({ sources, accent }: { sources: string[]; accent: string }) {
  if (!sources || sources.length === 0) return null;
  return (
    <div className="mt-2">
      <div className="text-[8px] tracking-widest opacity-40 mb-1">SEARCHED FROM</div>
      <div className="flex flex-wrap gap-1.5">
        {sources.slice(0, 4).map((src, i) => {
          let domain = src;
          try { domain = new URL(src).hostname.replace("www.", ""); } catch {}
          return (
            <a
              key={i}
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-all hover:scale-105"
              style={{
                background: `${accent}15`,
                border: `1px solid ${accent}44`,
                color: accent,
                textShadow: `0 0 8px ${accent}66`,
                boxShadow: `0 0 6px ${accent}22`,
              }}
            >
              <img
                src={`https://www.google.com/s2/favicons?domain=${domain}&sz=16`}
                alt=""
                className="w-3.5 h-3.5 rounded-sm"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
              <Globe size={9} style={{ flexShrink: 0 }} />
              {domain}
            </a>
          );
        })}
      </div>
    </div>
  );
}

type AIModel = "gpt" | "claude" | "gemini";

const AI_MODELS: { id: AIModel; label: string; badge: string; color: string }[] = [
  { id: "gpt",    label: "GPT",    badge: "GPT-5",         color: "#10a37f" },
  { id: "claude", label: "Claude", badge: "Claude Opus",   color: "#c77dff" },
  { id: "gemini", label: "Gemini", badge: "Gemini Flash",  color: "#4285f4" },
];

export default function JarvisHUD({ conversationId }: { conversationId: number }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [persona, setPersona] = useState("Witty");
  const [aiModel, setAiModel] = useState<AIModel>("gpt");
  const [thinking, setThinking] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [clock, setClock] = useState(new Date());
  const [mediaPreview, setMediaPreview] = useState<{ url: string; name: string; type: "image" | "file" } | null>(null);
  const [greetingDone, setGreetingDone] = useState(false);
  const chatboxRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hud = (window as any).__jarvisAccent || "#00fff7";

  // Clock tick
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Weather fetch
  useEffect(() => {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=20.5937&longitude=78.9629&current_weather=true")
      .then(r => r.json())
      .then(d => setWeather(d.current_weather))
      .catch(() => {});
  }, []);

  // Scroll to bottom
  useEffect(() => {
    if (chatboxRef.current) {
      chatboxRef.current.scrollTop = chatboxRef.current.scrollHeight;
    }
  }, [messages, thinking]);

  // Startup greeting with ElevenLabs JARVIS voice — fires once
  useEffect(() => {
    if (greetingDone) return;
    setGreetingDone(true);
    elevenLabsSpeak(
      "Hello sir. J.A.R.V.I.S systems fully operational. All neural cores online. How may I assist you today?"
    );
  }, [greetingDone]);

  const speak = useCallback((text: string) => {
    if (!ttsEnabled) return;
    stopAllAudio();
    elevenLabsSpeak(text);
  }, [ttsEnabled]);

  const sendMessage = useCallback(async (text: string, media?: { url: string; name: string; type: "image" | "file" }) => {
    const hasContent = text.trim() || media;
    if (!hasContent) return;

    // Add user message immediately
    setMessages(prev => [...prev, {
      role: "user",
      text: text.trim(),
      mediaUrl: media?.url,
      mediaType: media?.type,
      mediaName: media?.name,
    }]);
    setInput("");
    setMediaPreview(null);
    setThinking(true);

    // If only media, skip AI call
    if (!text.trim() && media) {
      setMessages(prev => [...prev, { role: "ai", text: "Media received. Upload a message with it to analyze." }]);
      setThinking(false);
      return;
    }

    try {
      const needsSearch = /\b(current|latest|now|today|score|weather|news|price|stock|who|what happened)\b/i.test(text);
      let aiResponse = "";
      let sources: string[] = [];

      const body: any = {
        content: text.trim() + `\n\n[Respond as J.A.R.V.I.S with a ${persona} tone. Be concise and use technical language.]`,
        mode: needsSearch ? "search" : "chat",
        aiModel,
      };

      const res = await fetch("/api/conversations/" + conversationId + "/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) aiResponse += data.content;
                if (data.sources && data.sources.length) sources = data.sources;
              } catch {}
            }
          }
        }
      }

      if (!aiResponse) aiResponse = "Systems nominal. Query processed.";
      setMessages(prev => [...prev, { role: "ai", text: aiResponse, sources }]);
      speak(aiResponse.slice(0, 250));
    } catch {
      setMessages(prev => [...prev, { role: "ai", text: "ERROR: Connection to AI core lost. Please retry." }]);
    } finally {
      setThinking(false);
    }
  }, [conversationId, persona, speak]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input, mediaPreview || undefined);
    }
  };

  const startVoice = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice recognition not supported in this browser."); return; }
    const recognition = new SR();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e: any) => {
      const t = e.results[0][0].transcript;
      setInput(t);
      sendMessage(t);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.start();
    setListening(true);
  }, [sendMessage]);

  const stopVoice = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith("image/");
    const url = URL.createObjectURL(file);
    setMediaPreview({ url, name: file.name, type: isImage ? "image" : "file" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const padTime = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      className="flex flex-col overflow-hidden"
      style={{ background: "#020a0a", fontFamily: "'Orbitron', monospace", color: hud, height: "100%", maxHeight: "100%" }}
    >
      {/* HUD top panels */}
      <div className="flex gap-2 px-3 pt-3 pb-1 flex-shrink-0">
        {/* System panel */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 rounded-xl p-2.5 border"
          style={{ background: `rgba(0,255,247,0.05)`, borderColor: hud, boxShadow: `0 0 10px ${hud}55, inset 0 0 6px ${hud}11` }}
        >
          <div className="text-[8px] opacity-50 tracking-widest mb-0.5">SYSTEM</div>
          <div className="text-xs font-bold" style={{ textShadow: `0 0 10px ${hud}` }}>
            {padTime(clock.getHours())}:{padTime(clock.getMinutes())}:{padTime(clock.getSeconds())}
          </div>
          <div className="text-[8px] opacity-40">IND TIME</div>
          <div className="text-[9px] mt-0.5">AI: <span style={{ color: "#00ff44" }}>ONLINE</span></div>
          <div className="text-[8px] opacity-40">🌐 EN</div>
        </motion.div>

        {/* Weather panel */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex-1 rounded-xl p-2.5 border"
          style={{ background: `rgba(0,255,247,0.05)`, borderColor: hud, boxShadow: `0 0 10px ${hud}55, inset 0 0 6px ${hud}11` }}
        >
          <div className="text-[8px] opacity-50 tracking-widest mb-0.5">WTH (LIVE)</div>
          {weather ? (
            <>
              <div className="flex items-center gap-1">
                <span>{getWeatherIcon(weather.weathercode)}</span>
                <span className="text-xs font-bold" style={{ textShadow: `0 0 10px ${hud}` }}>{weather.temperature}°C</span>
              </div>
              <div className="text-[8px] opacity-60">{getWeatherDesc(weather.weathercode)}</div>
              <div className="text-[8px] opacity-40">💨 {weather.windspeed} km/h</div>
            </>
          ) : (
            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }}>
              <div className="text-[9px] opacity-50">SCANNING...</div>
            </motion.div>
          )}
        </motion.div>

        {/* Persona panel */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-1 rounded-xl p-2.5 border"
          style={{ background: `rgba(0,255,247,0.05)`, borderColor: hud, boxShadow: `0 0 10px ${hud}55, inset 0 0 6px ${hud}11` }}
        >
          <div className="text-[8px] opacity-50 tracking-widest mb-0.5">PERSONA</div>
          {PERSONAS.slice(0, 3).map(p => (
            <div
              key={p}
              onClick={() => setPersona(p)}
              className="flex items-center justify-between cursor-pointer px-1 rounded"
              style={{
                fontSize: 9,
                color: persona === p ? hud : `${hud}55`,
                fontWeight: persona === p ? 700 : 400,
                background: persona === p ? `${hud}15` : "transparent",
              }}
            >
              {p}{persona === p && <span style={{ fontSize: 7 }}>◀</span>}
            </div>
          ))}
        </motion.div>
      </div>

      {/* AI Model selector row */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex items-center gap-2 px-3 pb-1"
      >
        <span className="text-[8px] opacity-40 tracking-widest flex-shrink-0">AI MODEL:</span>
        <div className="flex gap-1.5">
          {AI_MODELS.map(m => (
            <button
              key={m.id}
              onClick={() => setAiModel(m.id)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] font-bold tracking-wide transition-all"
              style={{
                background: aiModel === m.id ? `${m.color}25` : "rgba(255,255,255,0.04)",
                border: `1px solid ${aiModel === m.id ? m.color : "rgba(255,255,255,0.1)"}`,
                color: aiModel === m.id ? m.color : "rgba(255,255,255,0.4)",
                boxShadow: aiModel === m.id ? `0 0 10px ${m.color}44` : "none",
              }}
            >
              {aiModel === m.id && (
                <motion.span
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  style={{ width: 5, height: 5, borderRadius: "50%", background: m.color, display: "inline-block" }}
                />
              )}
              {m.badge}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Glowing orb */}
      <div className="flex justify-center flex-shrink-0 py-0.5">
        <GlowingOrb listening={listening} thinking={thinking} accent={hud} />
      </div>

      {/* Chat box */}
      <div
        ref={chatboxRef}
        className="flex-1 mx-3 mb-2 rounded-xl border overflow-y-auto custom-scrollbar p-3 space-y-3"
        style={{
          background: `rgba(0,255,247,0.02)`,
          borderColor: `${hud}44`,
          boxShadow: `0 0 10px ${hud}22, inset 0 0 6px ${hud}08`,
          minHeight: 0,
        }}
      >
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-4"
            style={{ color: `${hud}55`, fontSize: 10, letterSpacing: 2 }}
          >
            J.A.R.V.I.S SYSTEMS FULLY OPERATIONAL<br />HOW MAY I ASSIST YOU TODAY?
          </motion.div>
        )}

        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: msg.role === "user" ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
          >
            {/* Media preview in message */}
            {msg.mediaUrl && msg.mediaType === "image" && (
              <div className="mb-1.5 rounded-xl overflow-hidden border max-w-[200px]" style={{ borderColor: `${hud}44` }}>
                <img src={msg.mediaUrl} alt={msg.mediaName} className="w-full h-auto max-h-40 object-cover" />
              </div>
            )}
            {msg.mediaUrl && msg.mediaType === "file" && (
              <div className="mb-1.5 px-3 py-2 rounded-xl border flex items-center gap-2 text-[10px]" style={{ borderColor: `${hud}44`, color: hud, background: `${hud}11` }}>
                <Paperclip size={12} /> {msg.mediaName}
              </div>
            )}

            {/* Message text */}
            {msg.text && (
              <div className="text-[12px] leading-relaxed">
                <span className="text-[8px] opacity-40 mr-1">{msg.role === "user" ? "USR" : "SYS"}</span>
                <span style={{ color: msg.role === "user" ? "#ffffff" : hud, textShadow: msg.role === "ai" ? `0 0 8px ${hud}55` : "none" }}>
                  {msg.text}
                </span>
              </div>
            )}

            {/* Source cards */}
            {msg.role === "ai" && msg.sources && msg.sources.length > 0 && (
              <SourceCards sources={msg.sources} accent={hud} />
            )}
          </motion.div>
        ))}

        {/* Thinking dots */}
        <AnimatePresence>
          {thinking && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
              style={{ color: `${hud}88`, fontSize: 10 }}
            >
              <span style={{ fontSize: 8, opacity: 0.4 }}>SYS</span>
              <span>Processing</span>
              {[0, 1, 2].map(i => (
                <motion.span
                  key={i}
                  style={{ width: 4, height: 4, borderRadius: "50%", background: hud, display: "inline-block" }}
                  animate={{ opacity: [0.2, 1, 0.2], y: [0, -4, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Media preview bar */}
      <AnimatePresence>
        {mediaPreview && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mx-3 mb-1 px-3 py-2 rounded-xl border flex items-center gap-3"
            style={{ background: `${hud}10`, borderColor: `${hud}44` }}
          >
            {mediaPreview.type === "image" ? (
              <img src={mediaPreview.url} alt="" className="w-10 h-10 rounded-lg object-cover border" style={{ borderColor: `${hud}44` }} />
            ) : (
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${hud}22`, border: `1px solid ${hud}44` }}>
                <Paperclip size={16} style={{ color: hud }} />
              </div>
            )}
            <span className="flex-1 text-[10px] truncate" style={{ color: `${hud}99` }}>{mediaPreview.name}</span>
            <button onClick={() => setMediaPreview(null)} style={{ color: `${hud}66` }} className="hover:opacity-100 transition-opacity">
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input bar */}
      <div className="flex gap-2 px-3 pb-3 flex-shrink-0">
        {/* Voice button */}
        <button
          onClick={listening ? stopVoice : startVoice}
          className="p-2.5 rounded-xl border transition-all flex-shrink-0"
          style={{
            background: listening ? "#ff444422" : `${hud}11`,
            borderColor: listening ? "#ff4444" : hud,
            color: listening ? "#ff4444" : hud,
            boxShadow: listening ? "0 0 14px #ff444466" : `0 0 6px ${hud}33`,
          }}
        >
          {listening
            ? <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.5 }}><MicOff size={17} /></motion.div>
            : <Mic size={17} />
          }
        </button>

        {/* File attach */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2.5 rounded-xl border transition-all flex-shrink-0"
          style={{ background: `${hud}11`, borderColor: `${hud}66`, color: `${hud}99` }}
        >
          <Image size={17} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*,.pdf,.txt,.doc,.docx"
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* Text input */}
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter command..."
          disabled={thinking || listening}
          className="flex-1 px-3 py-2.5 rounded-xl border outline-none text-[12px] min-w-0"
          style={{
            background: "#001919",
            borderColor: hud,
            color: hud,
            fontFamily: "'Orbitron', monospace",
            boxShadow: `inset 0 0 8px ${hud}11`,
            caretColor: hud,
          }}
        />

        {/* Send button */}
        <button
          onClick={() => sendMessage(input, mediaPreview || undefined)}
          disabled={thinking || (!input.trim() && !mediaPreview)}
          className="p-2.5 rounded-xl border transition-all flex-shrink-0"
          style={{
            background: thinking ? `${hud}08` : `${hud}22`,
            borderColor: hud,
            color: hud,
            boxShadow: `0 0 6px ${hud}33`,
          }}
        >
          {thinking
            ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}><Search size={17} /></motion.div>
            : <Send size={17} />
          }
        </button>

        {/* TTS toggle */}
        <button
          onClick={() => {
            if (ttsEnabled) stopAllAudio();
            setTtsEnabled(!ttsEnabled);
          }}
          className="p-2.5 rounded-xl border transition-all flex-shrink-0"
          style={{
            background: `${hud}11`,
            borderColor: ttsEnabled ? hud : `${hud}33`,
            color: ttsEnabled ? hud : `${hud}33`,
          }}
        >
          {ttsEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
      </div>
    </div>
  );
}
