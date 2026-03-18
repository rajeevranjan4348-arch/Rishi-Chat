import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useAnimation, useMotionValue, useTransform } from "framer-motion";
import { Send, Mic, MicOff, Zap, Brain, Globe, Code2, Image, Sparkles, Volume2, VolumeX, ChevronUp } from "lucide-react";
import { extractOpenTags, getLaunchUrl, parseUserCommand } from "@/lib/urlResolver";

interface Msg {
  id: string;
  role: "user" | "ai";
  text: string;
  timestamp: Date;
}

const QUICK_ACTIONS = [
  { icon: Brain,  label: "Explain",  color: "#a855f7", prompt: "Explain quantum computing simply" },
  { icon: Code2,  label: "Code",     color: "#00fff7", prompt: "Write a React hook for debounce" },
  { icon: Globe,  label: "Search",   color: "#f59e0b", prompt: "Latest AI news today" },
  { icon: Zap,    label: "Generate", color: "#00ff88", prompt: "Generate a stylish Tailwind card" },
  { icon: Image,  label: "Analyze",  color: "#ff6b6b", prompt: "Analyze an uploaded image" },
];

/* ─── Animated aurora background ─────────────────────────── */
function AuroraBackground({ accent }: { accent: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Deep base */}
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 0%, #0a1628 0%, #020810 60%)" }} />

      {/* Floating aurora blobs */}
      {[
        { color: accent,    size: 500, x: "10%",  y: "-10%", dur: 20, delay: 0 },
        { color: "#a855f7", size: 420, x: "70%",  y: "10%",  dur: 25, delay: -8 },
        { color: "#00ff88", size: 300, x: "30%",  y: "60%",  dur: 18, delay: -5 },
        { color: "#0066ff", size: 380, x: "80%",  y: "70%",  dur: 22, delay: -12 },
        { color: accent,    size: 250, x: "50%",  y: "90%",  dur: 16, delay: -3 },
      ].map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: b.size,
            height: b.size,
            left: b.x,
            top: b.y,
            background: `radial-gradient(circle, ${b.color}22 0%, transparent 70%)`,
            filter: "blur(80px)",
          }}
          animate={{
            x: [0, 40, -30, 20, 0],
            y: [0, -30, 40, -20, 0],
            scale: [1, 1.15, 0.9, 1.08, 1],
          }}
          transition={{ duration: b.dur, delay: b.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* Subtle scanline grid */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `linear-gradient(rgba(0,255,247,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,247,1) 1px, transparent 1px)`,
          backgroundSize: "50px 50px",
        }}
      />
    </div>
  );
}

/* ─── Floating particles ──────────────────────────────────── */
function Particles({ accent }: { accent: string }) {
  const pts = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2.5 + 0.8,
    dur: Math.random() * 10 + 8,
    delay: Math.random() * -12,
    color: i % 3 === 0 ? accent : i % 3 === 1 ? "#a855f7" : "#00ff88",
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {pts.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
            background: p.color,
            boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
          }}
          animate={{
            y: [-20, 20, -20],
            x: [-10, 10, -10],
            opacity: [0.2, 0.8, 0.2],
          }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

/* ─── Central reactive orb ───────────────────────────────── */
function HyperOrb({ isThinking, isListening, accent }: { isThinking: boolean; isListening: boolean; accent: string }) {
  const orbColor = isListening ? "#ff4444" : isThinking ? "#f59e0b" : accent;
  const rings = [1, 2, 3, 4];

  return (
    <div className="relative flex items-center justify-center" style={{ width: 160, height: 160 }}>
      {/* Outer pulsing rings */}
      {rings.map((r) => (
        <motion.div
          key={r}
          className="absolute rounded-full border"
          style={{
            width: 60 + r * 26,
            height: 60 + r * 26,
            borderColor: `${orbColor}${Math.max(8, 30 - r * 6).toString(16).padStart(2, "0")}`,
            boxShadow: `0 0 ${r * 8}px ${orbColor}${Math.max(5, 20 - r * 4).toString(16).padStart(2, "0")}`,
          }}
          animate={{
            scale: isThinking ? [1, 1.06, 1] : isListening ? [1, 1.1, 1] : [1, 1.03, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: isListening ? 0.6 : isThinking ? 0.9 : 2.5 + r * 0.4,
            delay: r * 0.18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Core orb */}
      <motion.div
        className="relative z-10 rounded-full flex items-center justify-center"
        style={{
          width: 72,
          height: 72,
          background: `radial-gradient(circle at 35% 30%, ${orbColor}cc, ${orbColor}55 50%, ${orbColor}22 100%)`,
          boxShadow: `0 0 40px ${orbColor}66, 0 0 80px ${orbColor}22, inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.3)`,
          border: `1.5px solid ${orbColor}88`,
        }}
        animate={{
          scale: isListening ? [1, 1.12, 1] : isThinking ? [1, 1.06, 1] : [1, 1.02, 1],
        }}
        transition={{
          duration: isListening ? 0.5 : isThinking ? 0.8 : 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Specular highlight */}
        <div
          className="absolute rounded-full"
          style={{
            width: 22, height: 14, top: 12, left: 14,
            background: "radial-gradient(ellipse, rgba(255,255,255,0.7) 0%, transparent 70%)",
            filter: "blur(2px)",
          }}
        />
        {/* Inner glow dot */}
        <motion.div
          className="w-3 h-3 rounded-full"
          style={{ background: "white", boxShadow: `0 0 12px ${orbColor}` }}
          animate={{ opacity: isThinking ? [0.4, 1, 0.4] : 1 }}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
      </motion.div>

      {/* Thinking scan line */}
      <AnimatePresence>
        {isThinking && (
          <motion.div
            className="absolute rounded-full overflow-hidden"
            style={{ width: 72, height: 72, zIndex: 11 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute w-full h-0.5"
              style={{ background: `linear-gradient(90deg, transparent, ${orbColor}, transparent)` }}
              animate={{ top: ["10%", "85%", "10%"] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status label */}
      <motion.div
        className="absolute -bottom-7 text-[10px] font-mono tracking-widest"
        style={{ color: orbColor }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        {isListening ? "LISTENING" : isThinking ? "PROCESSING" : "ONLINE"}
      </motion.div>
    </div>
  );
}

/* ─── Message bubble ─────────────────────────────────────── */
function MsgBubble({ msg, accent }: { msg: Msg; accent: string }) {
  const isUser = msg.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}
    >
      {!isUser && (
        <div
          className="w-7 h-7 rounded-full flex-shrink-0 mr-2 mt-1 flex items-center justify-center"
          style={{
            background: `radial-gradient(circle, ${accent}88, ${accent}33)`,
            border: `1px solid ${accent}55`,
            boxShadow: `0 0 12px ${accent}44`,
          }}
        >
          <Sparkles size={12} style={{ color: accent }} />
        </div>
      )}
      <div
        className="max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed"
        style={isUser ? {
          background: `linear-gradient(135deg, ${accent}28, ${accent}18)`,
          border: `1px solid ${accent}44`,
          color: "rgba(255,255,255,0.92)",
          boxShadow: `0 4px 20px ${accent}18, inset 0 1px 0 rgba(255,255,255,0.15)`,
          borderBottomRightRadius: 6,
          backdropFilter: "blur(20px)",
        } : {
          background: "rgba(255,255,255,0.07)",
          border: "1px solid rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.85)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.12)",
          borderBottomLeftRadius: 6,
          backdropFilter: "blur(20px)",
        }}
      >
        {msg.text}
      </div>
    </motion.div>
  );
}

/* ─── Thinking dots ──────────────────────────────────────── */
function ThinkingDots({ accent }: { accent: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex justify-start mb-3"
    >
      <div className="w-7 h-7 rounded-full flex-shrink-0 mr-2 flex items-center justify-center"
        style={{ background: `radial-gradient(circle, ${accent}88, ${accent}33)`, border: `1px solid ${accent}55` }}>
        <Sparkles size={12} style={{ color: accent }} />
      </div>
      <div className="px-4 py-3 rounded-2xl rounded-bl-md flex gap-1.5 items-center"
        style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}>
        {[0, 1, 2].map(i => (
          <motion.div key={i} className="w-1.5 h-1.5 rounded-full"
            style={{ background: accent }}
            animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.8, delay: i * 0.15, repeat: Infinity }} />
        ))}
      </div>
    </motion.div>
  );
}

/* ─── Main HyperMotionUI ─────────────────────────────────── */
interface HyperMotionUIProps {
  conversationId: number;
  accent: string;
}

export default function HyperMotionUI({ conversationId, accent }: HyperMotionUIProps) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingText, isThinking]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isThinking) return;
    const userMsg: Msg = { id: Date.now().toString(), role: "user", text: text.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);
    setStreamingText("");

    // Direct app launch
    const directApp = parseUserCommand(text);
    if (directApp) {
      window.open(getLaunchUrl(directApp), "_blank", "noopener,noreferrer");
    }

    try {
      const resp = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, message: text, model: "gpt" }),
      });

      if (!resp.ok) throw new Error("API error");

      const reader = resp.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (data === "[DONE]") break;
              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content || parsed.content || parsed.text || "";
                if (delta) {
                  fullText += delta;
                  setStreamingText(fullText);
                }
              } catch {}
            }
          }
        }
      }

      if (fullText) {
        const { cleanText, apps } = extractOpenTags(fullText);
        const finalText = cleanText || fullText;
        const aiMsg: Msg = { id: (Date.now() + 1).toString(), role: "ai", text: finalText, timestamp: new Date() };
        setMessages(prev => [...prev, aiMsg]);

        const toOpen = directApp ? apps.filter(a => a.name !== directApp.name) : apps;
        toOpen.forEach(app => {
          setTimeout(() => window.open(getLaunchUrl(app), "_blank", "noopener,noreferrer"), 800);
        });
      }
    } catch {
      const errMsg: Msg = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: "Connection issue. Please try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsThinking(false);
      setStreamingText("");
    }
  }, [conversationId, isThinking]);

  const toggleVoice = () => {
    if (isListening) {
      recRef.current?.stop?.();
      setIsListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    recRef.current = rec;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      let t = "";
      for (let i = e.resultIndex; i < e.results.length; i++) t += e.results[i][0].transcript;
      setInput(t);
    };
    rec.onend = () => setIsListening(false);
    rec.start();
    setIsListening(true);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-full w-full relative overflow-hidden" style={{ background: "#020810" }}>

      <AuroraBackground accent={accent} />
      <Particles accent={accent} />

      {/* ─── Messages / Hero area ─── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar relative z-10 px-4 pt-4 pb-2">

        {isEmpty && !isThinking ? (
          /* Hero empty state */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center justify-center min-h-full pb-4 gap-8"
          >
            {/* Orb */}
            <div className="mt-6">
              <HyperOrb isThinking={isThinking} isListening={isListening} accent={accent} />
            </div>

            {/* Greeting */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="text-center px-4"
            >
              <motion.h2
                className="text-3xl font-display font-bold text-white mb-2"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                What can I help with?
              </motion.h2>
              <p className="text-sm text-white/35">Your hyper-intelligent AI assistant is ready</p>
            </motion.div>

            {/* Quick action chips */}
            <div className="flex flex-wrap justify-center gap-2 px-2">
              {QUICK_ACTIONS.map((a, i) => (
                <motion.button
                  key={a.label}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => sendMessage(a.prompt)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all"
                  style={{
                    background: `${a.color}14`,
                    border: `1px solid ${a.color}35`,
                    color: a.color,
                    backdropFilter: "blur(20px)",
                    boxShadow: `0 0 20px ${a.color}12`,
                  }}
                >
                  <a.icon size={14} />
                  {a.label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          /* Chat messages */
          <div className="max-w-2xl mx-auto w-full pt-2">
            {messages.map(msg => (
              <MsgBubble key={msg.id} msg={msg} accent={accent} />
            ))}

            {/* Streaming message */}
            <AnimatePresence>
              {streamingText && (
                <MsgBubble
                  msg={{ id: "streaming", role: "ai", text: streamingText, timestamp: new Date() }}
                  accent={accent}
                />
              )}
            </AnimatePresence>

            {/* Thinking indicator */}
            <AnimatePresence>
              {isThinking && !streamingText && <ThinkingDots accent={accent} />}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ─── Bottom input bar ─── */}
      <div className="relative z-20 flex-shrink-0 px-3 pb-safe pb-4 pt-2">
        {/* Quick actions drawer */}
        <AnimatePresence>
          {showActions && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="flex gap-2 mb-2 overflow-x-auto no-scrollbar pb-1"
            >
              {QUICK_ACTIONS.map(a => (
                <motion.button
                  key={a.label}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => { sendMessage(a.prompt); setShowActions(false); }}
                  className="flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold"
                  style={{
                    background: `${a.color}14`,
                    border: `1px solid ${a.color}40`,
                    color: a.color,
                    backdropFilter: "blur(20px)",
                  }}
                >
                  <a.icon size={12} />
                  {a.label}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main input row */}
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-3xl"
          style={{
            background: "rgba(255,255,255,0.07)",
            border: `1px solid rgba(255,255,255,0.14)`,
            backdropFilter: "blur(40px) saturate(200%)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.5), inset 0 1.5px 0 rgba(255,255,255,0.12)",
          }}
        >
          {/* Expand actions */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowActions(v => !v)}
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
            style={{
              background: showActions ? `${accent}20` : "rgba(255,255,255,0.06)",
              border: `1px solid ${showActions ? accent + "50" : "rgba(255,255,255,0.10)"}`,
              color: showActions ? accent : "rgba(255,255,255,0.45)",
            }}
            data-testid="button-expand-actions"
          >
            <motion.div animate={{ rotate: showActions ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronUp size={15} />
            </motion.div>
          </motion.button>

          {/* Text input */}
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Message JARVIS..."
            className="flex-1 bg-transparent text-sm text-white/85 placeholder-white/30 outline-none min-w-0"
            style={{ caretColor: accent }}
            data-testid="input-message"
          />

          {/* Voice button */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={toggleVoice}
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
            style={{
              background: isListening ? "rgba(255,68,68,0.2)" : "rgba(255,255,255,0.06)",
              border: `1px solid ${isListening ? "rgba(255,68,68,0.5)" : "rgba(255,255,255,0.10)"}`,
              color: isListening ? "#ff4444" : "rgba(255,255,255,0.45)",
            }}
            data-testid="button-voice"
          >
            <motion.div
              animate={isListening ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              {isListening ? <MicOff size={15} /> : <Mic size={15} />}
            </motion.div>
          </motion.button>

          {/* Mute */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => setIsMuted(v => !v)}
            className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.10)",
              color: isMuted ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.45)",
            }}
            data-testid="button-mute"
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </motion.button>

          {/* Send */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isThinking}
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-30"
            style={{
              background: input.trim()
                ? `linear-gradient(135deg, ${accent}, ${accent}aa)`
                : "rgba(255,255,255,0.08)",
              border: `1px solid ${input.trim() ? accent + "80" : "rgba(255,255,255,0.10)"}`,
              boxShadow: input.trim() ? `0 0 20px ${accent}44` : "none",
              color: input.trim() ? "#000" : "rgba(255,255,255,0.3)",
            }}
            data-testid="button-send"
          >
            <motion.div
              animate={input.trim() ? { rotate: [0, 10, 0] } : {}}
              transition={{ duration: 0.3 }}
            >
              <Send size={15} />
            </motion.div>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
