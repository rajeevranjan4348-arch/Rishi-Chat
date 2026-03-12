import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Cpu, Mic, Code2, Zap, Search, FileText, Volume2, ScrollText, MessageSquare } from "lucide-react";
import { JarvisSidebar, type JarvisView } from "@/components/JarvisSidebar";
import JarvisHUD from "./JarvisHUD";
import Settings from "./Settings";
import { ChatArea } from "@/components/ChatArea";
import { useCreateConversation, useConversations } from "@/hooks/use-conversations";

// Placeholder view for features shown as coming soon
function FeatureView({ icon: Icon, title, desc, accent }: { icon: React.ElementType; title: string; desc: string; accent: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center" style={{ background: "#060d14" }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center" style={{ background: `${accent}15`, border: `2px solid ${accent}44`, boxShadow: `0 0 30px ${accent}33` }}>
          <Icon size={36} style={{ color: accent }} />
        </div>
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <p className="text-white/50 max-w-sm text-sm">{desc}</p>
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-xs tracking-widest font-mono mt-2"
          style={{ color: accent }}
        >
          SYSTEM ONLINE · READY
        </motion.div>
      </motion.div>
    </div>
  );
}

// Voice live API view
function VoiceView({ accent }: { accent: string }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  const toggle = () => {
    if (listening) {
      setListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Not supported"); return; }
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
      }
      setTranscript(text);
    };
    rec.onend = () => setListening(false);
    rec.start();
    setListening(true);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8" style={{ background: "#060d14" }}>
      <motion.div
        className="w-32 h-32 rounded-full flex items-center justify-center cursor-pointer"
        onClick={toggle}
        style={{
          background: listening ? `rgba(255,68,68,0.2)` : `${accent}15`,
          border: `2px solid ${listening ? "#ff4444" : accent}`,
          boxShadow: listening ? `0 0 40px #ff444466` : `0 0 30px ${accent}33`,
        }}
        animate={{ scale: listening ? [1, 1.05, 1] : 1 }}
        transition={{ duration: 0.6, repeat: listening ? Infinity : 0 }}
      >
        <Mic size={48} style={{ color: listening ? "#ff4444" : accent }} />
      </motion.div>
      <p className="text-white/60 text-sm">{listening ? "Listening... Tap to stop" : "Tap to start voice capture"}</p>
      {transcript && (
        <div className="max-w-md w-full p-4 rounded-xl border border-white/10 bg-white/5 text-white/80 text-sm">
          {transcript}
        </div>
      )}
    </div>
  );
}

// TTS view
function TTSView({ accent }: { accent: string }) {
  const [text, setText] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);

  const speak = () => {
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = rate;
    utt.pitch = pitch;
    utt.onstart = () => setSpeaking(true);
    utt.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utt);
  };

  return (
    <div className="flex-1 flex flex-col p-6 gap-4" style={{ background: "#060d14" }}>
      <h2 className="text-xl font-bold text-white">Text to Speech</h2>
      <p className="text-white/50 text-sm">Type text below and JARVIS will speak it</p>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Enter text to speak..."
        className="flex-1 p-4 rounded-xl border text-white/80 text-sm resize-none outline-none min-h-[200px]"
        style={{ background: "rgba(255,255,255,0.05)", borderColor: `${accent}44`, caretColor: accent }}
      />
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-white/40 mb-1 block">Rate: {rate.toFixed(1)}x</label>
          <input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={e => setRate(+e.target.value)} className="w-full" style={{ accentColor: accent }} />
        </div>
        <div>
          <label className="text-xs text-white/40 mb-1 block">Pitch: {pitch.toFixed(1)}</label>
          <input type="range" min={0.5} max={2} step={0.1} value={pitch} onChange={e => setPitch(+e.target.value)} className="w-full" style={{ accentColor: accent }} />
        </div>
      </div>
      <button
        onClick={speak}
        disabled={!text.trim()}
        className="py-3 px-6 rounded-xl font-medium transition-all"
        style={{ background: speaking ? `${accent}33` : `${accent}22`, color: accent, border: `1px solid ${accent}55` }}
      >
        {speaking ? "🔊 Speaking..." : "▶ Speak"}
      </button>
    </div>
  );
}

// Logs view
function LogsView({ accent }: { accent: string }) {
  const logs = [
    { t: new Date().toLocaleTimeString(), level: "INFO", msg: "Application started" },
    { t: new Date().toLocaleTimeString(), level: "INFO", msg: "AI core connection established" },
    { t: new Date().toLocaleTimeString(), level: "INFO", msg: "Web search module loaded" },
    { t: new Date().toLocaleTimeString(), level: "INFO", msg: "Voice recognition ready" },
    { t: new Date().toLocaleTimeString(), level: "OK", msg: "All systems operational" },
  ];
  return (
    <div className="flex-1 flex flex-col p-6 gap-4" style={{ background: "#060d14", fontFamily: "'JetBrains Mono', monospace" }}>
      <h2 className="text-xl font-bold text-white">Application Logs</h2>
      <div className="flex-1 rounded-xl border border-white/10 bg-black/40 p-4 overflow-y-auto custom-scrollbar space-y-2">
        {logs.map((log, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
            className="flex items-start gap-3 text-xs">
            <span className="text-white/30">{log.t}</span>
            <span className="font-bold" style={{ color: log.level === "OK" ? "#00ff88" : log.level === "WARN" ? "#f59e0b" : log.level === "ERR" ? "#ff4444" : accent }}>[{log.level}]</span>
            <span className="text-white/70">{log.msg}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState<JarvisView>("hud");
  const [accent, setAccent] = useState("#00fff7");
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const { data: conversations } = useConversations();
  const createMutation = useCreateConversation();

  // Set global accent for HUD
  useEffect(() => {
    (window as any).__jarvisAccent = accent;
  }, [accent]);

  // Auto-select first conversation or create one
  useEffect(() => {
    if (!activeChatId && conversations && conversations.length > 0) {
      setActiveChatId(conversations[0].id);
    }
  }, [conversations, activeChatId]);

  const ensureChat = async () => {
    if (activeChatId) return activeChatId;
    const conv = await createMutation.mutateAsync({ title: "New Chat" });
    setActiveChatId(conv.id);
    return conv.id;
  };

  const handleViewChange = async (v: JarvisView) => {
    if (["liquid", "pro", "fast"].includes(v)) {
      await ensureChat();
    }
    setActiveView(v);
  };

  // Top bar color for non-HUD views
  const topBarStyle = {
    background: "rgba(6,13,20,0.95)",
    borderBottom: `1px solid ${accent}22`,
    backdropFilter: "blur(12px)",
  };

  const VIEW_LABELS: Record<JarvisView, string> = {
    hud: "J.A.R.V.I.S HUD",
    code: "AI Coder IDE",
    liquid: "Liquid Chat",
    pro: "Pro Chat (Thinking)",
    fast: "Fast Chat",
    voice: "Voice (Live API)",
    search: "Search & Maps",
    transcription: "Transcription",
    tts: "Text to Speech",
    logs: "Application Logs",
    settings: "Settings",
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: "#060d14" }}>
      {/* Top navigation bar */}
      <div className="flex items-center px-4 py-3 flex-shrink-0 z-30" style={topBarStyle}>
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-xl mr-3 transition-all hover:bg-white/10"
          style={{ color: accent, border: `1px solid ${accent}33` }}
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: `${accent}22`, border: `1px solid ${accent}55` }}
          >
            <Cpu size={12} style={{ color: accent }} />
          </motion.div>
          <span className="text-white font-bold text-sm">{VIEW_LABELS[activeView]}</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-[10px] font-mono px-2 py-1 rounded"
            style={{ color: "#00ff88", background: "rgba(0,255,136,0.1)", border: "1px solid rgba(0,255,136,0.2)" }}
          >
            AI: ONLINE
          </motion.div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            {activeView === "hud" && activeChatId && (
              <JarvisHUD conversationId={activeChatId} />
            )}

            {activeView === "hud" && !activeChatId && (
              <div className="flex-1 flex items-center justify-center" style={{ color: accent }}>
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2 }}>
                  INITIALIZING...
                </motion.div>
              </div>
            )}

            {(activeView === "liquid" || activeView === "pro" || activeView === "fast") && activeChatId && (
              <ChatArea chatId={activeChatId} />
            )}

            {activeView === "code" && (
              <FeatureView icon={Code2} title="AI Coder IDE" desc="Write, review, and debug code with AI assistance. Full syntax highlighting and intelligent completions." accent={accent} />
            )}

            {activeView === "voice" && <VoiceView accent={accent} />}

            {activeView === "search" && (
              <FeatureView icon={Search} title="Search & Maps" desc="Real-time web search with location awareness and map integration powered by JARVIS AI." accent={accent} />
            )}

            {activeView === "transcription" && (
              <FeatureView icon={FileText} title="Transcription" desc="Upload audio or video files and get accurate AI-powered transcriptions instantly." accent={accent} />
            )}

            {activeView === "tts" && <TTSView accent={accent} />}

            {activeView === "logs" && <LogsView accent={accent} />}

            {activeView === "settings" && (
              <Settings accent={accent} onAccentChange={setAccent} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* JARVIS Sidebar */}
      <JarvisSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeView={activeView}
        onViewChange={handleViewChange}
        activeChatId={activeChatId}
        onChatChange={setActiveChatId}
        accent={accent}
      />
    </div>
  );
}
