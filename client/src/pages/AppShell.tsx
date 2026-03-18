import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, Cpu, Code2, Zap, Search, FileText, Volume2,
  ScrollText, Mic, MapPin, Activity, Plus, PenSquare,
  Brain, Eye, Terminal, Globe, ListTodo, Image, Bot, Fingerprint
} from "lucide-react";
import { JarvisSidebar, type JarvisView } from "@/components/JarvisSidebar";
import JarvisHUD from "./JarvisHUD";
import Settings, { type UIMode } from "./Settings";
import OpenClawDashboard from "./OpenClawDashboard";
import HyperMotionUI from "./HyperMotionUI";
import { ChatArea } from "@/components/ChatArea";
import { useCreateConversation, useConversations } from "@/hooks/use-conversations";

/* ─── New-Chat action card shared by feature views ──────── */
function NewChatCard({
  accent, onNewChat, description,
}: { accent: string; onNewChat: () => void; description?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mt-6 flex flex-col items-center gap-3 relative z-10"
    >
      {description && (
        <p className="text-white/30 text-xs max-w-xs text-center leading-relaxed">{description}</p>
      )}
      <button
        onClick={onNewChat}
        className="flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold text-sm transition-all hover:-translate-y-0.5 active:scale-95"
        style={{
          background: `${accent}18`,
          border: `1px solid ${accent}50`,
          color: accent,
          boxShadow: `0 0 20px ${accent}22`,
        }}
      >
        <Plus size={16} />
        Start New Chat
      </button>
    </motion.div>
  );
}

/* ─── Placeholder feature view ──────────────────────────── */
function FeatureView({ icon: Icon, title, desc, accent, onNewChat, capabilityList }: {
  icon: React.ElementType; title: string; desc: string; accent: string;
  onNewChat: () => void; capabilityList?: { icon: React.ElementType; label: string }[];
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden" style={{ background: "#04090f" }}>
      <div className="absolute rounded-full blur-[120px] opacity-15 animate-orb-drift"
        style={{ width: 400, height: 400, top: "10%", left: "20%", background: `radial-gradient(circle, ${accent} 0%, transparent 70%)` }} />

      <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} className="relative z-10 flex flex-col items-center gap-5">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center liquid-glass"
          style={{ boxShadow: `0 0 40px ${accent}33, inset 0 1.5px 0 rgba(255,255,255,0.4)` }}
        >
          <Icon size={36} style={{ color: accent }} />
        </div>
        <h2 className="text-2xl font-display font-bold text-white">{title}</h2>
        <p className="text-white/40 max-w-sm text-sm leading-relaxed">{desc}</p>

        {/* Capability pills */}
        {capabilityList && (
          <div className="flex flex-wrap justify-center gap-2 max-w-xs">
            {capabilityList.map(({ icon: CIcon, label }) => (
              <div
                key={label}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium liquid-pill"
                style={{ color: `${accent}cc` }}
              >
                <CIcon size={11} style={{ color: accent }} />
                {label}
              </div>
            ))}
          </div>
        )}

        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-[11px] tracking-[0.25em] font-mono"
          style={{ color: accent }}
        >
          SYSTEM READY
        </motion.div>

        <NewChatCard accent={accent} onNewChat={onNewChat} description="Open a new chat session to use this feature" />
      </motion.div>
    </div>
  );
}

/* ─── Voice view ─────────────────────────────────────── */
function VoiceView({ accent, onNewChat }: { accent: string; onNewChat: () => void }) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  const toggle = () => {
    if (listening) { setListening(false); window.speechSynthesis.cancel(); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Speech recognition not supported in this browser. Use the J.A.R.V.I.S HUD for full voice support."); return; }
    const rec = new SR();
    rec.continuous = true; rec.interimResults = true;
    rec.onresult = (e: any) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript;
      setTranscript(text);
    };
    rec.onend = () => setListening(false);
    rec.start(); setListening(true);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8 relative" style={{ background: "#04090f" }}>
      <div className="absolute rounded-full blur-[100px] opacity-20 animate-orb-drift"
        style={{ width: 350, height: 350, top: "15%", left: "25%", background: `radial-gradient(circle, ${accent} 0%, transparent 70%)` }} />
      <motion.div
        className="w-36 h-36 rounded-full flex items-center justify-center cursor-pointer liquid-glass relative z-10"
        onClick={toggle}
        style={listening ? {
          background: "rgba(255,68,68,0.15)", border: "1px solid rgba(255,68,68,0.45)",
          boxShadow: "0 0 50px rgba(255,68,68,0.3), inset 0 1.5px 0 rgba(255,255,255,0.3)"
        } : {
          background: `${accent}12`, border: `1px solid ${accent}40`,
          boxShadow: `0 0 40px ${accent}25, inset 0 1.5px 0 rgba(255,255,255,0.35)`
        }}
        animate={{ scale: listening ? [1, 1.06, 1] : 1 }}
        transition={{ duration: 0.7, repeat: listening ? Infinity : 0 }}
      >
        <Mic size={52} style={{ color: listening ? "#ff4444" : accent }} />
      </motion.div>
      <p className="text-white/40 text-sm relative z-10">{listening ? "Listening — tap to stop" : "Tap to start voice capture"}</p>
      {transcript && (
        <div className="max-w-md w-full p-5 rounded-2xl liquid-glass-sm text-white/70 text-sm relative z-10 leading-relaxed">
          {transcript}
        </div>
      )}
      <NewChatCard accent={accent} onNewChat={onNewChat} description="Open the JARVIS HUD for full voice chat with Whisper transcription" />
    </div>
  );
}

/* ─── TTS view ───────────────────────────────────────── */
function TTSView({ accent, onNewChat }: { accent: string; onNewChat: () => void }) {
  const [text, setText] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);

  const speak = () => {
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = rate; utt.pitch = pitch;
    utt.onstart = () => setSpeaking(true);
    utt.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utt);
  };

  return (
    <div className="flex-1 flex flex-col p-6 gap-5 overflow-y-auto custom-scrollbar" style={{ background: "#04090f" }}>
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-display font-bold text-white">Text to Speech</h2>
          <p className="text-white/40 text-sm mt-1">Type text and JARVIS will speak it aloud</p>
        </div>
        <button
          onClick={onNewChat}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all hover:-translate-y-0.5"
          style={{ background: `${accent}15`, border: `1px solid ${accent}40`, color: accent }}
        >
          <Plus size={13} /> New Chat
        </button>
      </div>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Enter text to speak..."
        className="flex-1 p-4 rounded-2xl liquid-glass-sm text-white/80 text-sm resize-none outline-none min-h-[200px]"
        style={{ caretColor: accent }}
      />
      <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl liquid-glass-sm">
        {[{ label: "Rate", val: rate, set: setRate }, { label: "Pitch", val: pitch, set: setPitch }].map(({ label, val, set }) => (
          <div key={label}>
            <div className="text-xs text-white/40 mb-2 font-semibold">{label}: {val.toFixed(1)}</div>
            <input type="range" min={0.5} max={2} step={0.1} value={val}
              onChange={e => set(+e.target.value)}
              className="w-full" style={{ accentColor: accent }} />
          </div>
        ))}
      </div>
      <button
        onClick={speak}
        disabled={!text.trim()}
        className="py-3.5 px-6 rounded-2xl font-semibold text-sm transition-all liquid-glass-sm disabled:opacity-40"
        style={{ color: speaking ? "#fff" : accent, background: speaking ? `${accent}22` : `${accent}15`, border: `1px solid ${accent}40` }}
      >
        {speaking ? "🔊  Speaking..." : "▶  Speak Now"}
      </button>
    </div>
  );
}

/* ─── Logs view ──────────────────────────────────────── */
function LogsView({ accent, onNewChat }: { accent: string; onNewChat: () => void }) {
  const logs = [
    { level: "INFO", msg: "Application started", t: new Date().toLocaleTimeString() },
    { level: "INFO", msg: "AI core connection established", t: new Date().toLocaleTimeString() },
    { level: "INFO", msg: "Web search module loaded", t: new Date().toLocaleTimeString() },
    { level: "INFO", msg: "Voice recognition ready", t: new Date().toLocaleTimeString() },
    { level: "INFO", msg: "Developer Mode: active", t: new Date().toLocaleTimeString() },
    { level: "INFO", msg: "Expert Mode: active", t: new Date().toLocaleTimeString() },
    { level: "INFO", msg: "Memory system: initialized", t: new Date().toLocaleTimeString() },
    { level: "OK",   msg: "All JARVIS systems operational", t: new Date().toLocaleTimeString() },
  ];
  const levelColor: Record<string, string> = { OK: "#00ff88", WARN: "#f59e0b", ERR: "#ff4444", INFO: accent };

  return (
    <div className="flex-1 flex flex-col p-6 gap-4" style={{ background: "#04090f", fontFamily: "'JetBrains Mono', monospace" }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity size={18} style={{ color: accent }} />
          <h2 className="text-xl font-display font-bold text-white">System Logs</h2>
        </div>
        <button
          onClick={onNewChat}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all hover:-translate-y-0.5"
          style={{ background: `${accent}15`, border: `1px solid ${accent}40`, color: accent }}
        >
          <Plus size={13} /> New Chat
        </button>
      </div>
      <div className="flex-1 rounded-2xl liquid-glass-sm p-4 overflow-y-auto custom-scrollbar space-y-3">
        {logs.map((log, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
            className="flex items-start gap-3 text-xs">
            <span className="text-white/25 flex-shrink-0">{log.t}</span>
            <span className="font-bold flex-shrink-0" style={{ color: levelColor[log.level] || accent }}>[{log.level}]</span>
            <span className="text-white/60">{log.msg}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ─── Main AppShell ──────────────────────────────────── */
const VIEW_LABELS: Record<JarvisView, string> = {
  hud: "J.A.R.V.I.S HUD", code: "AI Coder IDE", liquid: "Liquid Chat",
  pro: "Pro Chat", fast: "Fast Chat", voice: "Voice (Live API)",
  search: "Search & Maps", transcription: "Transcription",
  tts: "Text to Speech", logs: "System Logs", settings: "Settings",
  openclaw: "OpenClaw Mode",
};

const VIEW_COLORS: Partial<Record<JarvisView, string>> = {
  liquid: "#38bdf8", pro: "#a855f7", fast: "#00ff88", code: "#f59e0b",
  voice: "#ff6b6b", search: "#fb923c", hud: "#00fff7", openclaw: "#ff4ecd",
};

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState<JarvisView>("hud");
  const [accent, setAccent] = useState("#00fff7");
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [uiMode, setUiMode] = useState<UIMode>(
    () => (localStorage.getItem("jarvis-ui-mode") as UIMode) || "default"
  );
  const { data: conversations } = useConversations();
  const createMutation = useCreateConversation();

  useEffect(() => { (window as any).__jarvisAccent = accent; }, [accent]);

  const handleUiModeChange = (mode: UIMode) => {
    setUiMode(mode);
    localStorage.setItem("jarvis-ui-mode", mode);
  };

  useEffect(() => {
    const handler = () => setActiveView("openclaw");
    window.addEventListener("openclaw-activate", handler);
    return () => window.removeEventListener("openclaw-activate", handler);
  }, []);

  useEffect(() => {
    if (!activeChatId && conversations && conversations.length > 0) {
      setActiveChatId(conversations[0].id);
    }
  }, [conversations, activeChatId]);

  const handleNewChat = async () => {
    const conv = await createMutation.mutateAsync({
      title: `Chat ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
    });
    setActiveChatId(conv.id);
    setActiveView("hud");
  };

  const ensureChat = async () => {
    if (activeChatId) return activeChatId;
    const conv = await createMutation.mutateAsync({ title: "New Chat" });
    setActiveChatId(conv.id);
    return conv.id;
  };

  const handleViewChange = async (v: JarvisView) => {
    if (["liquid", "pro", "fast"].includes(v)) await ensureChat();
    setActiveView(v);
  };

  const viewColor = VIEW_COLORS[activeView] || accent;
  const isChatView = ["hud", "liquid", "pro", "fast"].includes(activeView);

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: "#04090f" }}>

      {/* ─── Top navigation bar ─── */}
      <div
        className="flex items-center px-4 py-2.5 flex-shrink-0 z-30 relative liquid-glass-dark"
        style={{ borderBottom: `1px solid rgba(255,255,255,0.08)` }}
      >
        {/* Hamburger */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-xl mr-3 transition-all hover:bg-white/8 liquid-pill"
          style={{ color: accent, border: `1px solid ${accent}30` }}
        >
          <Menu size={18} />
        </button>

        {/* View label */}
        <div className="flex items-center gap-2.5">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: `${viewColor}20`, border: `1px solid ${viewColor}45`, boxShadow: `0 0 10px ${viewColor}30` }}
          >
            <Cpu size={12} style={{ color: viewColor }} />
          </motion.div>
          <span className="text-white font-semibold text-sm font-display">{VIEW_LABELS[activeView]}</span>
        </div>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-1.5">
          {/* New Chat button — desktop only */}
          <motion.button
            onClick={handleNewChat}
            whileTap={{ scale: 0.95 }}
            disabled={createMutation.isPending}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all hover:-translate-y-0.5 disabled:opacity-60"
            style={{
              background: `${accent}14`,
              border: `1px solid ${accent}40`,
              color: accent,
              boxShadow: `0 0 12px ${accent}18`,
            }}
          >
            {createMutation.isPending
              ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} className="w-3.5 h-3.5 rounded-full" style={{ border: `2px solid ${accent}40`, borderTopColor: accent }} />
              : <PenSquare size={13} />
            }
            New Chat
          </motion.button>

          {/* New chat icon — mobile only */}
          <motion.button
            onClick={handleNewChat}
            whileTap={{ scale: 0.92 }}
            disabled={createMutation.isPending}
            className="sm:hidden p-1.5 rounded-xl transition-all"
            style={{ background: `${accent}14`, border: `1px solid ${accent}40`, color: accent }}
          >
            <PenSquare size={15} />
          </motion.button>

          {/* Model badge — desktop only */}
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full liquid-pill text-[11px] font-semibold"
            style={{ color: viewColor, border: `1px solid ${viewColor}35` }}
          >
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: viewColor }} />
            GPT-5
          </div>

          {/* Online indicator — always visible */}
          <motion.div
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full liquid-pill text-[10px] font-mono"
            style={{ color: "#00ff88", border: "1px solid rgba(0,255,136,0.22)" }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span>AI: ONLINE</span>
          </motion.div>
        </div>
      </div>

      {/* ─── Main content ─── */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            {activeView === "hud" && activeChatId && uiMode === "hyper" && (
              <HyperMotionUI conversationId={activeChatId} accent={accent} />
            )}
            {activeView === "hud" && activeChatId && uiMode === "default" && (
              <JarvisHUD conversationId={activeChatId} />
            )}
            {activeView === "hud" && !activeChatId && (
              <div className="flex-1 flex items-center justify-center">
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2 }}
                  className="font-mono text-sm" style={{ color: accent }}>
                  INITIALIZING...
                </motion.div>
              </div>
            )}

            {(activeView === "liquid" || activeView === "pro" || activeView === "fast") && activeChatId && (
              <ChatArea chatId={activeChatId} />
            )}

            {activeView === "code" && (
              <FeatureView
                icon={Terminal} title="AI Coder IDE" accent={accent} onNewChat={handleNewChat}
                desc="Write, review, and debug code with AI-powered assistance. Supports all languages with step-by-step explanations."
                capabilityList={[
                  { icon: Brain, label: "Developer Mode" },
                  { icon: Code2, label: "Code Generation" },
                  { icon: Bot, label: "Bug Detection" },
                  { icon: FileText, label: "Code Review" },
                ]}
              />
            )}

            {activeView === "voice" && <VoiceView accent={accent} onNewChat={handleNewChat} />}

            {activeView === "search" && (
              <FeatureView
                icon={Globe} title="Search & Maps" accent={accent} onNewChat={handleNewChat}
                desc="Real-time web search with AI-powered summaries, source citations, and location awareness."
                capabilityList={[
                  { icon: Search, label: "Web Search" },
                  { icon: Zap, label: "Real-time" },
                  { icon: Globe, label: "Source Links" },
                  { icon: MapPin, label: "Location Aware" },
                ]}
              />
            )}

            {activeView === "transcription" && (
              <FeatureView
                icon={FileText} title="Transcription" accent={accent} onNewChat={handleNewChat}
                desc="Upload audio or video and get accurate AI-powered transcriptions powered by Whisper."
                capabilityList={[
                  { icon: Mic, label: "Voice to Text" },
                  { icon: FileText, label: "File Upload" },
                  { icon: Globe, label: "Multi-language" },
                  { icon: Zap, label: "Instant Results" },
                ]}
              />
            )}

            {activeView === "tts" && <TTSView accent={accent} onNewChat={handleNewChat} />}
            {activeView === "logs" && <LogsView accent={accent} onNewChat={handleNewChat} />}
            {activeView === "settings" && <Settings accent={accent} onAccentChange={setAccent} uiMode={uiMode} onUiModeChange={handleUiModeChange} />}
            {activeView === "openclaw" && <OpenClawDashboard />}
          </motion.div>
        </AnimatePresence>
      </div>

      <JarvisSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeView={activeView}
        onViewChange={handleViewChange}
        activeChatId={activeChatId}
        onChatChange={setActiveChatId}
        accent={accent}
        onNewChat={handleNewChat}
      />
    </div>
  );
}
