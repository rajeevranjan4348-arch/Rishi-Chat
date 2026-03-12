import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, Volume2, VolumeX, Globe, Search } from "lucide-react";

const PERSONAS = ["Witty", "Professional", "Friendly", "Sarcastic", "Technical"];

interface WeatherData {
  temperature: number;
  weathercode: number;
  windspeed: number;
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

export function GlowingOrb({ listening, thinking, accent }: { listening: boolean; thinking: boolean; accent: string }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 220, height: 220 }}>
      {/* Outer rings */}
      {[1, 2, 3].map(i => (
        <motion.div
          key={i}
          className="absolute rounded-full border"
          style={{
            width: 100 + i * 40,
            height: 100 + i * 40,
            borderColor: `${accent}${thinking ? "55" : "22"}`,
            borderStyle: "dashed",
          }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: 6 + i * 2, repeat: Infinity, ease: "linear" }}
        />
      ))}

      {/* Glow ring */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 160,
          height: 160,
          background: `radial-gradient(circle, ${accent}33 0%, transparent 70%)`,
          filter: `blur(8px)`,
        }}
        animate={{ scale: listening ? [1, 1.2, 1] : thinking ? [1, 1.1, 1] : [1, 1.04, 1] }}
        transition={{ duration: listening ? 0.5 : 2, repeat: Infinity }}
      />

      {/* Core sphere */}
      <motion.div
        className="rounded-full relative overflow-hidden"
        style={{
          width: 120,
          height: 120,
          background: `radial-gradient(circle at 35% 35%, white 0%, ${accent} 30%, #003f40 70%, #000 100%)`,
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
        {/* Specular highlight */}
        <div className="absolute rounded-full" style={{ width: 40, height: 40, top: 16, left: 16, background: "rgba(255,255,255,0.4)", filter: "blur(8px)" }} />
        {/* Scanner beam */}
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

export default function JarvisHUD({ conversationId }: { conversationId: number }) {
  const [messages, setMessages] = useState<Array<{ role: "user" | "ai"; text: string; sources?: string[] }>>([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [persona, setPersona] = useState("Witty");
  const [thinking, setThinking] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [clock, setClock] = useState(new Date());
  const [accent, setAccent] = useState("#00fff7");
  const chatboxRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Accept accent from parent
  const accentColor = (window as any).__jarvisAccent || accent;

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=20.5937&longitude=78.9629&current_weather=true")
      .then(r => r.json())
      .then(d => setWeather(d.current_weather))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (chatboxRef.current) {
      chatboxRef.current.scrollTop = chatboxRef.current.scrollHeight;
    }
  }, [messages, thinking]);

  const speak = useCallback((text: string) => {
    if (!ttsEnabled) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 1;
    utt.pitch = 0.9;
    window.speechSynthesis.speak(utt);
  }, [ttsEnabled]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;
    const userText = text.trim();
    setMessages(prev => [...prev, { role: "user", text: userText }]);
    setInput("");
    setThinking(true);

    try {
      // Check if web search is needed
      const needsSearch = /\b(current|latest|now|today|score|weather|news|price|stock)\b/i.test(userText);

      const systemPrompt = `You are J.A.R.V.I.S, a highly sophisticated AI assistant with a ${persona} personality. Keep responses concise and direct. Use technical language where appropriate.`;

      let aiResponse = "";
      let sources: string[] = [];

      if (needsSearch) {
        const searchRes = await fetch("/api/conversations/" + conversationId + "/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: userText, mode: "search" }),
        });

        if (searchRes.body) {
          const reader = searchRes.body.getReader();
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
                  if (data.sources) sources = data.sources;
                } catch {}
              }
            }
          }
        }
      } else {
        const chatRes = await fetch("/api/conversations/" + conversationId + "/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: userText + `\n\n[Respond as J.A.R.V.I.S with a ${persona} tone. Keep it concise.]`, mode: "chat" }),
        });

        if (chatRes.body) {
          const reader = chatRes.body.getReader();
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
                } catch {}
              }
            }
          }
        }
      }

      if (!aiResponse) aiResponse = "Systems nominal. Query processed.";
      setMessages(prev => [...prev, { role: "ai", text: aiResponse, sources }]);
      speak(aiResponse.slice(0, 200));
    } catch (e) {
      setMessages(prev => [...prev, { role: "ai", text: "ERROR: Connection to AI core lost. Retrying..." }]);
    } finally {
      setThinking(false);
    }
  }, [conversationId, persona, speak]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const startVoice = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      sendMessage(transcript);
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

  const hud = accentColor;
  const padTime = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      className="flex flex-col h-screen overflow-hidden select-none"
      style={{ background: "#020a0a", fontFamily: "'Orbitron', monospace", color: hud }}
    >
      {/* HUD top panels */}
      <div className="flex gap-3 p-3 flex-shrink-0">
        {/* System panel */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 rounded-xl p-3 border"
          style={{
            background: `rgba(0,255,247,0.05)`,
            borderColor: hud,
            boxShadow: `0 0 12px ${hud}66, inset 0 0 8px ${hud}22`,
          }}
        >
          <div className="text-[9px] opacity-50 tracking-widest mb-1">SYSTEM</div>
          <div className="text-sm font-bold" style={{ textShadow: `0 0 10px ${hud}` }}>
            {padTime(clock.getHours())}:{padTime(clock.getMinutes())}:{padTime(clock.getSeconds())}
          </div>
          <div className="text-[9px] opacity-50 mt-0.5">IND TIME</div>
          <div className="text-[10px] mt-1 font-semibold">AI: <span style={{ color: "#00ff44" }}>ONLINE</span></div>
          <div className="text-[9px] opacity-40 mt-0.5">🌐 EN</div>
        </motion.div>

        {/* Weather panel */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex-1 rounded-xl p-3 border"
          style={{
            background: `rgba(0,255,247,0.05)`,
            borderColor: hud,
            boxShadow: `0 0 12px ${hud}66, inset 0 0 8px ${hud}22`,
          }}
        >
          <div className="text-[9px] opacity-50 tracking-widest mb-1">WTH (LIVE)</div>
          {weather ? (
            <>
              <div className="flex items-center gap-1">
                <span className="text-lg">{getWeatherIcon(weather.weathercode)}</span>
                <span className="text-sm font-bold" style={{ textShadow: `0 0 10px ${hud}` }}>{weather.temperature}°C</span>
              </div>
              <div className="text-[9px] opacity-60 mt-0.5">{getWeatherDesc(weather.weathercode)}</div>
              <div className="text-[9px] opacity-40 mt-0.5">WIND {weather.windspeed} km/h</div>
            </>
          ) : (
            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2 }}>
              <div className="text-xs opacity-50">SCANNING...</div>
            </motion.div>
          )}
        </motion.div>

        {/* Persona panel */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-1 rounded-xl p-3 border"
          style={{
            background: `rgba(0,255,247,0.05)`,
            borderColor: hud,
            boxShadow: `0 0 12px ${hud}66, inset 0 0 8px ${hud}22`,
          }}
        >
          <div className="text-[9px] opacity-50 tracking-widest mb-1">PERSONA</div>
          <div className="space-y-1">
            {PERSONAS.slice(0, 3).map(p => (
              <div
                key={p}
                onClick={() => setPersona(p)}
                className="flex items-center justify-between text-[10px] cursor-pointer px-1 rounded transition-all"
                style={{
                  color: persona === p ? hud : `${hud}66`,
                  fontWeight: persona === p ? 700 : 400,
                  background: persona === p ? `${hud}15` : "transparent",
                }}
              >
                {p}
                {persona === p && <span className="text-[8px]">◀</span>}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Glowing orb */}
      <div className="flex justify-center flex-shrink-0 py-1">
        <GlowingOrb listening={listening} thinking={thinking} accent={hud} />
      </div>

      {/* Chat box */}
      <div
        ref={chatboxRef}
        className="flex-1 mx-3 mb-2 rounded-xl border overflow-y-auto custom-scrollbar p-3 space-y-2"
        style={{
          background: `rgba(0,255,247,0.03)`,
          borderColor: `${hud}55`,
          boxShadow: `0 0 10px ${hud}33, inset 0 0 6px ${hud}11`,
          minHeight: 0,
        }}
      >
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-4"
            style={{ color: `${hud}66`, fontSize: 11 }}
          >
            J.A.R.V.I.S SYSTEMS FULLY OPERATIONAL.<br />HOW MAY I ASSIST YOU TODAY?
          </motion.div>
        )}

        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: msg.role === "user" ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className={`text-[12px] leading-relaxed ${msg.role === "user" ? "text-right" : "text-left"}`}
          >
            {/* Sources */}
            {msg.sources && msg.sources.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-1 justify-start">
                {msg.sources.slice(0, 3).map((s, si) => {
                  try {
                    const domain = new URL(s).hostname;
                    return (
                      <a key={si} href={s} target="_blank" rel="noopener noreferrer"
                        className="text-[9px] opacity-50 hover:opacity-100 flex items-center gap-0.5"
                        style={{ color: hud }}
                      >
                        <Globe size={8} /> {domain}
                      </a>
                    );
                  } catch { return null; }
                })}
              </div>
            )}

            <span className="text-[9px] opacity-40 mr-1">{msg.role === "user" ? "USR" : "SYS"}</span>
            <span style={{ color: msg.role === "user" ? "#ffffff" : hud, textShadow: msg.role === "ai" ? `0 0 8px ${hud}` : "none" }}>
              {msg.text}
            </span>

            {/* Bottom sources for AI */}
            {msg.role === "ai" && msg.sources && msg.sources.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {msg.sources.slice(0, 3).map((s, si) => {
                  try {
                    const domain = new URL(s).hostname;
                    return (
                      <a key={si} href={s} target="_blank" rel="noopener noreferrer"
                        className="text-[9px] opacity-50 hover:opacity-100 flex items-center gap-0.5"
                        style={{ color: hud }}
                      >
                        <Globe size={8} /> {domain}
                      </a>
                    );
                  } catch { return null; }
                })}
              </div>
            )}
          </motion.div>
        ))}

        {/* Thinking indicator */}
        <AnimatePresence>
          {thinking && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
              style={{ color: `${hud}99`, fontSize: 11 }}
            >
              <span className="text-[9px] opacity-40">SYS</span>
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

      {/* Input bar */}
      <div className="flex gap-2 p-3 pt-0 flex-shrink-0">
        <button
          onClick={listening ? stopVoice : startVoice}
          className="p-3 rounded-xl border transition-all"
          style={{
            background: listening ? `${hud}33` : `${hud}11`,
            borderColor: listening ? "#ff4444" : hud,
            color: listening ? "#ff4444" : hud,
            boxShadow: listening ? "0 0 12px #ff4444" : `0 0 8px ${hud}44`,
          }}
        >
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter command..."
          disabled={thinking || listening}
          className="flex-1 px-4 py-3 rounded-xl border outline-none text-[13px]"
          style={{
            background: "#001919",
            borderColor: hud,
            color: hud,
            fontFamily: "'Orbitron', monospace",
            boxShadow: `inset 0 0 8px ${hud}11`,
            caretColor: hud,
          }}
        />

        <button
          onClick={() => sendMessage(input)}
          disabled={thinking || !input.trim()}
          className="p-3 rounded-xl border transition-all"
          style={{
            background: thinking ? `${hud}11` : `${hud}22`,
            borderColor: hud,
            color: hud,
            boxShadow: `0 0 8px ${hud}44`,
          }}
        >
          {thinking
            ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}><Search size={18} /></motion.div>
            : <Send size={18} />
          }
        </button>

        <button
          onClick={() => setTtsEnabled(!ttsEnabled)}
          className="p-3 rounded-xl border transition-all"
          style={{
            background: `${hud}11`,
            borderColor: ttsEnabled ? hud : `${hud}44`,
            color: ttsEnabled ? hud : `${hud}44`,
          }}
        >
          {ttsEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>
    </div>
  );
}
