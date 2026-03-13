import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, Volume2, VolumeX, Globe, Search, Paperclip, Image, X } from "lucide-react";

/* ─── Constants ─────────────────────────────────────────── */
const AI_NAME = "Rishi";
const ELEVENLABS_VOICE_ID = "IvLWq57RKibBrqZGpQrC";
const PERSONAS = ["Witty", "Professional", "Friendly", "Sarcastic", "Technical"];

type AIModel = "gpt" | "claude" | "gemini";
const AI_MODELS: { id: AIModel; label: string; badge: string; color: string }[] = [
  { id: "gpt",    label: "GPT",    badge: "GPT-5",       color: "#10a37f" },
  { id: "claude", label: "Claude", badge: "Claude Opus", color: "#c77dff" },
  { id: "gemini", label: "Gemini", badge: "Gemini",      color: "#4285f4" },
];

/* ─── Weather helpers ────────────────────────────────────── */
interface WeatherData { temperature: number; weathercode: number; windspeed: number }
function weatherDesc(c: number) {
  if (c === 0) return "CLEAR"; if (c <= 3) return "CLOUDY"; if (c <= 9) return "FOGGY";
  if (c <= 59) return "DRIZZLE"; if (c <= 69) return "RAIN"; if (c <= 79) return "SNOW";
  return "STORM";
}
function weatherIcon(c: number) {
  if (c === 0) return "☀"; if (c <= 3) return "⛅"; if (c <= 49) return "🌫";
  if (c <= 69) return "🌧"; if (c <= 79) return "❄"; return "⛈";
}

/* ─── ElevenLabs audio queue ─────────────────────────────── */
const audioQ: HTMLAudioElement[] = [];
let audioPlaying = false;

async function elevenSpeak(text: string) {
  try {
    const r = await fetch("/api/elevenlabs-tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 500), voiceId: ELEVENLABS_VOICE_ID }),
    });
    if (!r.ok) throw new Error("EL failed");
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audioQ.push(audio);
    if (!audioPlaying) playNext();
  } catch {
    const u = new SpeechSynthesisUtterance(text.slice(0, 300));
    u.rate = 0.95; u.pitch = 0.8;
    window.speechSynthesis.speak(u);
  }
}
function playNext() {
  const a = audioQ.shift();
  if (!a) { audioPlaying = false; return; }
  audioPlaying = true;
  a.play().catch(() => {});
  a.onended = () => { URL.revokeObjectURL(a.src); playNext(); };
  a.onerror = () => playNext();
}
function stopAudio() {
  audioQ.length = 0; audioPlaying = false;
  window.speechSynthesis.cancel();
}

/* ─── Chat message type ──────────────────────────────────── */
interface Msg {
  role: "user" | "ai";
  text: string;
  sources?: string[];
  mediaUrl?: string;
  mediaType?: "image" | "file";
  mediaName?: string;
}

/* ─── Startup boot animation ─────────────────────────────── */
const BOOT_LINES = [
  `INITIALIZING ${AI_NAME.toUpperCase()} CORE...`,
  "LOADING NEURAL NETWORKS...",
  "CONNECTING TO AI BACKBONE...",
  "CALIBRATING VOICE SYSTEMS...",
  "ACTIVATING SENSORS...",
  "ALL SYSTEMS NOMINAL",
];

function BootScreen({ onDone, accent }: { onDone: () => void; accent: string }) {
  const [lineIdx, setLineIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLineIdx(i => {
        const next = i + 1;
        if (next >= BOOT_LINES.length) { clearInterval(interval); setTimeout(onDone, 600); }
        return Math.min(next, BOOT_LINES.length - 1);
      });
      setProgress(p => Math.min(p + 100 / BOOT_LINES.length, 100));
    }, 320);
    return () => clearInterval(interval);
  }, [onDone]);

  return (
    <motion.div
      className="absolute inset-0 z-50 flex flex-col items-center justify-center"
      style={{ background: "#020a0a", fontFamily: "'Orbitron', monospace" }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Animated rings */}
      <div className="relative flex items-center justify-center mb-8" style={{ width: 160, height: 160 }}>
        {[1, 2, 3].map(i => (
          <motion.div key={i} className="absolute rounded-full border"
            style={{ width: 40 + i * 36, height: 40 + i * 36, borderColor: `${accent}${i === 1 ? "99" : i === 2 ? "55" : "22"}` }}
            animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
            transition={{ duration: 3 + i, repeat: Infinity, ease: "linear" }}
          />
        ))}
        <motion.div className="rounded-full flex items-center justify-center text-2xl font-black"
          style={{ width: 72, height: 72, background: `radial-gradient(circle at 35% 35%, white, ${accent}, #003)`, boxShadow: `0 0 40px ${accent}` }}
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <span style={{ color: "#020a0a", fontSize: 11, letterSpacing: 1 }}>{AI_NAME.slice(0, 1)}</span>
        </motion.div>
      </div>

      {/* Boot lines */}
      <div className="w-72 space-y-1 mb-6">
        {BOOT_LINES.slice(0, lineIdx + 1).map((line, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-[10px]"
            style={{ color: i === lineIdx ? accent : `${accent}55`, fontFamily: "'Orbitron', monospace" }}
          >
            <span style={{ color: i < lineIdx ? "#00ff44" : accent }}>{i < lineIdx ? "✓" : "►"}</span>
            {line}
            {i === lineIdx && (
              <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }}>▌</motion.span>
            )}
          </motion.div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="w-72 h-1 rounded-full overflow-hidden" style={{ background: `${accent}22` }}>
        <motion.div className="h-full rounded-full" style={{ background: accent, boxShadow: `0 0 8px ${accent}` }}
          animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }}
        />
      </div>
      <div className="text-[9px] mt-2" style={{ color: `${accent}66` }}>{Math.round(progress)}%</div>
    </motion.div>
  );
}

/* ─── Glowing orb ────────────────────────────────────────── */
export function GlowingOrb({ listening, thinking, accent }: { listening: boolean; thinking: boolean; accent: string }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 180, height: 180 }}>
      {[1, 2, 3].map(i => (
        <motion.div key={i} className="absolute rounded-full border"
          style={{ width: 70 + i * 34, height: 70 + i * 34, borderColor: `${accent}${thinking ? "55" : "22"}`, borderStyle: "dashed" }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: 6 + i * 2, repeat: Infinity, ease: "linear" }}
        />
      ))}
      <motion.div className="absolute rounded-full"
        style={{ width: 120, height: 120, background: `radial-gradient(circle, ${accent}33 0%, transparent 70%)`, filter: "blur(10px)" }}
        animate={{ scale: listening ? [1, 1.3, 1] : thinking ? [1, 1.12, 1] : [1, 1.04, 1] }}
        transition={{ duration: listening ? 0.35 : 2, repeat: Infinity }}
      />
      <motion.div className="rounded-full relative overflow-hidden flex items-center justify-center"
        style={{ width: 96, height: 96, background: `radial-gradient(circle at 33% 33%, white 0%, ${accent} 28%, #003f40 68%, #000 100%)`, boxShadow: `0 0 36px ${accent}, 0 0 72px ${accent}66` }}
        animate={{ boxShadow: listening ? [`0 0 36px ${accent}, 0 0 72px #f0044466`, `0 0 56px ${accent}, 0 0 100px #f0044499`, `0 0 36px ${accent}, 0 0 72px #f0044466`] : [`0 0 36px ${accent}, 0 0 72px ${accent}66`, `0 0 52px ${accent}, 0 0 100px ${accent}99`, `0 0 36px ${accent}, 0 0 72px ${accent}66`], scale: [1, 1.02, 1] }}
        transition={{ duration: listening ? 0.4 : 2.5, repeat: Infinity }}
      >
        <div className="absolute rounded-full" style={{ width: 32, height: 32, top: 12, left: 12, background: "rgba(255,255,255,0.4)", filter: "blur(8px)" }} />
        {thinking && (
          <motion.div className="absolute w-full" style={{ height: 2, background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
            animate={{ top: ["0%", "100%", "0%"] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
          />
        )}
        {/* Name in orb */}
        <span className="relative z-10 text-[7px] font-black tracking-widest" style={{ color: "rgba(0,0,0,0.7)", fontFamily: "'Orbitron', monospace" }}>
          {AI_NAME.toUpperCase()}
        </span>
      </motion.div>
    </div>
  );
}

/* ─── Source cards ───────────────────────────────────────── */
function SourceCards({ sources, accent }: { sources: string[]; accent: string }) {
  if (!sources?.length) return null;
  return (
    <div className="mt-2">
      <div className="text-[8px] tracking-widest opacity-40 mb-1">SEARCHED FROM</div>
      <div className="flex flex-wrap gap-1.5">
        {sources.slice(0, 4).map((src, i) => {
          let domain = src;
          try { domain = new URL(src).hostname.replace("www.", ""); } catch {}
          return (
            <a key={i} href={src} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-all hover:scale-105"
              style={{ background: `${accent}15`, border: `1px solid ${accent}44`, color: accent, boxShadow: `0 0 6px ${accent}22` }}
            >
              <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=16`} alt="" className="w-3.5 h-3.5 rounded-sm" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
              <Globe size={8} />{domain}
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Voice recording overlay ────────────────────────────── */
function VoiceOverlay({ onClose, onResult, accent }: { onClose: () => void; onResult: (t: string) => void; accent: string }) {
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<"listening" | "done" | "error">("listening");
  const recRef = useRef<any>(null);

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setStatus("error"); return; }
    const rec = new SR();
    recRef.current = rec;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      setTranscript(t);
    };
    rec.onend = () => setStatus("done");
    rec.onerror = () => setStatus("error");
    rec.start();
    return () => { try { rec.stop(); } catch {} };
  }, []);

  const send = () => {
    try { recRef.current?.stop(); } catch {}
    if (transcript.trim()) onResult(transcript.trim());
    onClose();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 flex flex-col items-center justify-center"
      style={{ background: "rgba(2,10,10,0.94)", backdropFilter: "blur(12px)" }}
    >
      {/* Pulsing mic orb */}
      <div className="relative flex items-center justify-center mb-6" style={{ width: 140, height: 140 }}>
        {status === "listening" && [1, 2].map(i => (
          <motion.div key={i} className="absolute rounded-full"
            style={{ width: 60 + i * 50, height: 60 + i * 50, border: `2px solid ${accent}`, opacity: 0.3 - i * 0.1 }}
            animate={{ scale: [1, 1.3 + i * 0.1, 1], opacity: [0.3, 0, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }}
          />
        ))}
        <motion.div className="rounded-full flex items-center justify-center cursor-pointer"
          style={{ width: 80, height: 80, background: status === "error" ? "#ff444422" : `${accent}22`, border: `2px solid ${status === "error" ? "#ff4444" : accent}`, boxShadow: `0 0 30px ${status === "error" ? "#ff4444" : accent}55` }}
          animate={{ scale: status === "listening" ? [1, 1.08, 1] : 1 }}
          transition={{ duration: 0.7, repeat: status === "listening" ? Infinity : 0 }}
          onClick={() => { try { recRef.current?.stop(); } catch {} setStatus("done"); }}
        >
          <Mic size={34} style={{ color: status === "error" ? "#ff4444" : accent }} />
        </motion.div>
      </div>

      <div className="text-[11px] tracking-widest mb-3" style={{ color: accent, fontFamily: "'Orbitron', monospace" }}>
        {status === "listening" ? "LISTENING..." : status === "done" ? "CAPTURED" : "MIC NOT AVAILABLE"}
      </div>

      {transcript && (
        <div className="max-w-xs mx-4 p-3 rounded-xl border text-[12px] text-center mb-4"
          style={{ background: `${accent}0a`, borderColor: `${accent}44`, color: "rgba(255,255,255,0.8)" }}>
          {transcript}
        </div>
      )}

      <div className="flex gap-3">
        <button onClick={onClose} className="px-4 py-2 rounded-xl border text-[11px] transition-all"
          style={{ borderColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.5)" }}>
          CANCEL
        </button>
        {transcript && (
          <button onClick={send} className="px-5 py-2 rounded-xl text-[11px] font-bold transition-all"
            style={{ background: `${accent}22`, border: `1px solid ${accent}`, color: accent, boxShadow: `0 0 12px ${accent}44` }}>
            SEND
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ─── Main HUD ───────────────────────────────────────────── */
export default function JarvisHUD({ conversationId }: { conversationId: number }) {
  const [booting, setBooting] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [showVoice, setShowVoice] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [persona, setPersona] = useState("Witty");
  const [aiModel, setAiModel] = useState<AIModel>("gpt");
  const [thinking, setThinking] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [clock, setClock] = useState(new Date());
  const [mediaPreview, setMediaPreview] = useState<{ url: string; name: string; type: "image" | "file" } | null>(null);
  const chatboxRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false); // prevent double-send

  const hud = (window as any).__jarvisAccent || "#00fff7";

  useEffect(() => { const t = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(t); }, []);

  useEffect(() => {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=20.5937&longitude=78.9629&current_weather=true")
      .then(r => r.json()).then(d => setWeather(d.current_weather)).catch(() => {});
  }, []);

  useEffect(() => {
    if (chatboxRef.current) chatboxRef.current.scrollTop = chatboxRef.current.scrollHeight;
  }, [messages, thinking]);

  // Greeting after boot
  const handleBootDone = useCallback(() => {
    setBooting(false);
    elevenSpeak(`Hello sir. ${AI_NAME} systems fully operational. All neural cores online. How may I assist you today?`);
  }, []);

  const speak = useCallback((text: string) => {
    if (!ttsEnabled) return;
    stopAudio();
    elevenSpeak(text);
  }, [ttsEnabled]);

  const sendMessage = useCallback(async (text: string, media?: { url: string; name: string; type: "image" | "file" }) => {
    const hasContent = text.trim() || media;
    if (!hasContent || sendingRef.current) return;
    sendingRef.current = true;

    setMessages(prev => [...prev, {
      role: "user", text: text.trim(),
      mediaUrl: media?.url, mediaType: media?.type, mediaName: media?.name,
    }]);
    setInput("");
    setMediaPreview(null);
    setThinking(true);

    if (!text.trim() && media) {
      setMessages(prev => [...prev, { role: "ai", text: "Media received. Add a message to analyze it." }]);
      setThinking(false);
      sendingRef.current = false;
      return;
    }

    let aiResponse = "";
    let sources: string[] = [];

    try {
      const res = await fetch("/api/conversations/" + conversationId + "/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `${text.trim()}\n\n[You are ${AI_NAME}, a sophisticated AI with a ${persona} tone. Be concise.]`,
          mode: /\b(current|latest|now|today|score|weather|news|price|stock|who|what happened)\b/i.test(text) ? "search" : "chat",
          aiModel,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || `HTTP ${res.status}`);
      }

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
            if (!line.startsWith("data: ")) continue;
            try {
              const d = JSON.parse(line.slice(6));
              if (d.content) aiResponse += d.content;
              if (d.sources?.length) sources = d.sources;
            } catch {}
          }
        }
        // Flush leftover buffer
        if (buffer.startsWith("data: ")) {
          try {
            const d = JSON.parse(buffer.slice(6));
            if (d.content) aiResponse += d.content;
            if (d.sources?.length) sources = d.sources;
          } catch {}
        }
      }

      const finalReply = aiResponse.trim() || `${AI_NAME} systems nominal. Query acknowledged.`;
      setMessages(prev => [...prev, { role: "ai", text: finalReply, sources }]);
      speak(finalReply.slice(0, 280));
    } catch (err: any) {
      console.error("sendMessage error:", err);
      setMessages(prev => [...prev, { role: "ai", text: `⚠ ${AI_NAME} CORE: ${err?.message || "Connection error. Please retry."}` }]);
    } finally {
      setThinking(false);
      sendingRef.current = false;
    }
  }, [conversationId, persona, aiModel, speak]);

  const handleVoiceResult = useCallback((t: string) => {
    setInput(t);
    sendMessage(t);
  }, [sendMessage]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMediaPreview({ url, name: file.name, type: file.type.startsWith("image/") ? "image" : "file" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="relative flex flex-col overflow-hidden"
      style={{ background: "#020a0a", fontFamily: "'Orbitron', monospace", color: hud, height: "100%", maxHeight: "100%" }}>

      {/* ── Boot screen ── */}
      <AnimatePresence>
        {booting && <BootScreen key="boot" onDone={handleBootDone} accent={hud} />}
      </AnimatePresence>

      {/* ── Voice overlay ── */}
      <AnimatePresence>
        {showVoice && <VoiceOverlay key="voice" onClose={() => setShowVoice(false)} onResult={handleVoiceResult} accent={hud} />}
      </AnimatePresence>

      {/* ── HUD panels ── */}
      <div className="flex gap-2 px-3 pt-3 pb-1 flex-shrink-0">
        {/* System */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="flex-1 rounded-xl p-2.5 border"
          style={{ background: "rgba(0,255,247,0.05)", borderColor: hud, boxShadow: `0 0 10px ${hud}44, inset 0 0 6px ${hud}11` }}>
          <div className="text-[8px] opacity-50 tracking-widest mb-0.5">SYSTEM</div>
          <div className="text-xs font-bold" style={{ textShadow: `0 0 10px ${hud}` }}>{pad(clock.getHours())}:{pad(clock.getMinutes())}:{pad(clock.getSeconds())}</div>
          <div className="text-[8px] opacity-40">IND TIME</div>
          <div className="text-[9px] mt-0.5">AI: <span style={{ color: "#00ff44" }}>ONLINE</span></div>
          <div className="text-[8px] opacity-40">🌐 EN</div>
        </motion.div>

        {/* Weather */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="flex-1 rounded-xl p-2.5 border"
          style={{ background: "rgba(0,255,247,0.05)", borderColor: hud, boxShadow: `0 0 10px ${hud}44, inset 0 0 6px ${hud}11` }}>
          <div className="text-[8px] opacity-50 tracking-widest mb-0.5">WTH (LIVE)</div>
          {weather ? (<>
            <div className="flex items-center gap-1">
              <span>{weatherIcon(weather.weathercode)}</span>
              <span className="text-xs font-bold" style={{ textShadow: `0 0 10px ${hud}` }}>{weather.temperature}°C</span>
            </div>
            <div className="text-[8px] opacity-60">{weatherDesc(weather.weathercode)}</div>
            <div className="text-[8px] opacity-40">💨 {weather.windspeed} km/h</div>
          </>) : (
            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }}>
              <div className="text-[9px] opacity-50">SCANNING...</div>
            </motion.div>
          )}
        </motion.div>

        {/* Persona */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="flex-1 rounded-xl p-2.5 border"
          style={{ background: "rgba(0,255,247,0.05)", borderColor: hud, boxShadow: `0 0 10px ${hud}44, inset 0 0 6px ${hud}11` }}>
          <div className="text-[8px] opacity-50 tracking-widest mb-0.5">PERSONA</div>
          {PERSONAS.slice(0, 3).map(p => (
            <div key={p} onClick={() => setPersona(p)}
              className="flex items-center justify-between cursor-pointer px-1 rounded"
              style={{ fontSize: 9, color: persona === p ? hud : `${hud}55`, fontWeight: persona === p ? 700 : 400, background: persona === p ? `${hud}15` : "transparent" }}>
              {p}{persona === p && <span style={{ fontSize: 7 }}>◀</span>}
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── AI model selector ── */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className="flex items-center gap-2 px-3 pb-1">
        <span className="text-[8px] opacity-40 tracking-widest">MODEL:</span>
        <div className="flex gap-1.5">
          {AI_MODELS.map(m => (
            <button key={m.id} onClick={() => setAiModel(m.id)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] font-bold tracking-wide transition-all"
              style={{ background: aiModel === m.id ? `${m.color}25` : "rgba(255,255,255,0.04)", border: `1px solid ${aiModel === m.id ? m.color : "rgba(255,255,255,0.1)"}`, color: aiModel === m.id ? m.color : "rgba(255,255,255,0.35)", boxShadow: aiModel === m.id ? `0 0 10px ${m.color}44` : "none" }}>
              {aiModel === m.id && <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ width: 5, height: 5, borderRadius: "50%", background: m.color, display: "inline-block" }} />}
              {m.badge}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Glowing orb ── */}
      <div className="flex justify-center flex-shrink-0 pb-1">
        <GlowingOrb listening={showVoice} thinking={thinking} accent={hud} />
      </div>

      {/* ── Chat box ── */}
      <div ref={chatboxRef}
        className="flex-1 mx-3 mb-2 rounded-xl border overflow-y-auto custom-scrollbar p-3 space-y-3"
        style={{ background: "rgba(0,255,247,0.02)", borderColor: `${hud}44`, boxShadow: `0 0 10px ${hud}22`, minHeight: 0 }}>

        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-4" style={{ color: `${hud}55`, fontSize: 10, letterSpacing: 2 }}>
            {AI_NAME.toUpperCase()} SYSTEMS FULLY OPERATIONAL<br />HOW MAY I ASSIST YOU TODAY?
          </motion.div>
        )}

        {messages.map((msg, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: msg.role === "user" ? 20 : -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
            {msg.mediaUrl && msg.mediaType === "image" && (
              <div className="mb-1.5 rounded-xl overflow-hidden border max-w-[200px]" style={{ borderColor: `${hud}44` }}>
                <img src={msg.mediaUrl} alt={msg.mediaName} className="w-full h-auto max-h-40 object-cover" />
              </div>
            )}
            {msg.mediaUrl && msg.mediaType === "file" && (
              <div className="mb-1.5 px-3 py-2 rounded-xl border flex items-center gap-2 text-[10px]"
                style={{ borderColor: `${hud}44`, color: hud, background: `${hud}11` }}>
                <Paperclip size={12} />{msg.mediaName}
              </div>
            )}
            {msg.text && (
              <div className="text-[12px] leading-relaxed">
                <span className="text-[8px] opacity-40 mr-1">{msg.role === "user" ? "USR" : "SYS"}</span>
                <span style={{ color: msg.role === "user" ? "#fff" : hud, textShadow: msg.role === "ai" ? `0 0 8px ${hud}55` : "none" }}>{msg.text}</span>
              </div>
            )}
            {msg.role === "ai" && <SourceCards sources={msg.sources || []} accent={hud} />}
          </motion.div>
        ))}

        {/* Thinking animation */}
        <AnimatePresence>
          {thinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2" style={{ color: `${hud}88`, fontSize: 10 }}>
              <span style={{ fontSize: 8, opacity: 0.4 }}>SYS</span>
              <span>{AI_NAME} processing</span>
              {[0, 1, 2].map(i => (
                <motion.span key={i}
                  style={{ width: 4, height: 4, borderRadius: "50%", background: hud, display: "inline-block" }}
                  animate={{ opacity: [0.2, 1, 0.2], y: [0, -4, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Media preview ── */}
      <AnimatePresence>
        {mediaPreview && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="mx-3 mb-1 px-3 py-2 rounded-xl border flex items-center gap-3"
            style={{ background: `${hud}10`, borderColor: `${hud}44` }}>
            {mediaPreview.type === "image"
              ? <img src={mediaPreview.url} alt="" className="w-10 h-10 rounded-lg object-cover border" style={{ borderColor: `${hud}44` }} />
              : <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${hud}22`, border: `1px solid ${hud}44` }}><Paperclip size={16} style={{ color: hud }} /></div>
            }
            <span className="flex-1 text-[10px] truncate" style={{ color: `${hud}99` }}>{mediaPreview.name}</span>
            <button onClick={() => setMediaPreview(null)} style={{ color: `${hud}66` }}><X size={14} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input bar ── */}
      <div className="flex gap-2 px-3 pb-3 flex-shrink-0">
        {/* Voice button — opens full overlay */}
        <button onClick={() => setShowVoice(true)}
          className="p-2.5 rounded-xl border transition-all flex-shrink-0 relative"
          style={{ background: `${hud}15`, borderColor: hud, color: hud, boxShadow: `0 0 10px ${hud}44` }}>
          <Mic size={18} />
          <motion.span
            animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
            style={{ background: "#00ff44" }}
          />
        </button>

        {/* File attach */}
        <button onClick={() => fileInputRef.current?.click()}
          className="p-2.5 rounded-xl border transition-all flex-shrink-0"
          style={{ background: `${hud}11`, borderColor: `${hud}55`, color: `${hud}88` }}>
          <Image size={18} />
        </button>
        <input ref={fileInputRef} type="file" accept="image/*,video/*,.pdf,.txt,.doc,.docx" className="hidden" onChange={handleFileSelect} />

        {/* Text input */}
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input, mediaPreview || undefined); } }}
          placeholder={`Message ${AI_NAME}...`}
          disabled={thinking}
          className="flex-1 px-3 py-2.5 rounded-xl border outline-none text-[12px] min-w-0"
          style={{ background: "#001919", borderColor: hud, color: hud, fontFamily: "'Orbitron', monospace", boxShadow: `inset 0 0 8px ${hud}11`, caretColor: hud }}
        />

        {/* Send */}
        <button onClick={() => sendMessage(input, mediaPreview || undefined)}
          disabled={thinking || (!input.trim() && !mediaPreview)}
          className="p-2.5 rounded-xl border transition-all flex-shrink-0"
          style={{ background: thinking ? `${hud}08` : `${hud}22`, borderColor: hud, color: hud, boxShadow: `0 0 6px ${hud}33` }}>
          {thinking
            ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}><Search size={18} /></motion.div>
            : <Send size={18} />}
        </button>

        {/* TTS */}
        <button onClick={() => { if (ttsEnabled) stopAudio(); setTtsEnabled(!ttsEnabled); }}
          className="p-2.5 rounded-xl border transition-all flex-shrink-0"
          style={{ background: `${hud}11`, borderColor: ttsEnabled ? hud : `${hud}33`, color: ttsEnabled ? hud : `${hud}33` }}>
          {ttsEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>
    </div>
  );
}
