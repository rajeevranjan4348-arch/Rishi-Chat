import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Fingerprint, Mic, Brain, Zap, Shield, Activity, Cpu,
  Terminal, Eye, Globe, X, ChevronRight, ExternalLink,
  Wifi, WifiOff, Bluetooth, Lightbulb, Music,
} from "lucide-react";
import { executeCommand, DeviceController, MediaController } from "@/lib/commandEngine";
import { resolveApp, getLaunchUrl } from "@/lib/urlResolver";

const OPENCLAW_COLOR = "#ff4ecd";

const BOOT_LINES = [
  "Initializing OpenClaw Neural Core...",
  "Loading voice command matrix...",
  "Loading AppLauncher module...",
  "Registering DeviceController...",
  "Calibrating automation protocols...",
  "Real-time command channel: OPEN",
  "AI Brain: ONLINE",
  "OpenClaw Mode ACTIVATED.",
];

const SYSTEM_MODULES = [
  { icon: Mic,      label: "Voice Control",     desc: "Real-time speech commands", color: "#ff6b6b" },
  { icon: Brain,    label: "AI Brain",           desc: "Neural command processing", color: "#a855f7" },
  { icon: Zap,      label: "Automation",         desc: "Instant task execution",    color: "#00ff88" },
  { icon: Terminal, label: "Real-time Commands", desc: "Live command interface",     color: "#f59e0b" },
  { icon: Activity, label: "System Monitor",     desc: "Full system diagnostics",   color: "#38bdf8" },
  { icon: Shield,   label: "Security Core",      desc: "Threat analysis active",    color: "#ef4444" },
  { icon: Eye,      label: "Vision Mode",        desc: "Image & video analysis",    color: "#e879f9" },
  { icon: Globe,    label: "Network Control",    desc: "Web access & search",        color: "#fb923c" },
];

const TRIGGER_COMMANDS = [
  "rishi wifi on", "rishi bluetooth off",
  "rishi flashlight on", "rishi play music", "rishi search AI",
];

const QUICK_APPS = [
  { key: "youtube",   label: "YouTube",   icon: "▶️", color: "#ff0000" },
  { key: "whatsapp",  label: "WhatsApp",  icon: "💬", color: "#25d366" },
  { key: "instagram", label: "Instagram", icon: "📸", color: "#e1306c" },
  { key: "chrome",    label: "Chrome",    icon: "🌐", color: "#4285f4" },
  { key: "spotify",   label: "Spotify",   icon: "🎵", color: "#1db954" },
  { key: "twitter",   label: "X",         icon: "𝕏",  color: "#000000" },
  { key: "netflix",   label: "Netflix",   icon: "🎬", color: "#e50914" },
  { key: "telegram",  label: "Telegram",  icon: "✈️", color: "#2aabee" },
  { key: "discord",   label: "Discord",   icon: "🎮", color: "#5865f2" },
  { key: "amazon",    label: "Amazon",    icon: "🛒", color: "#ff9900" },
  { key: "gmail",     label: "Gmail",     icon: "📧", color: "#ea4335" },
  { key: "google",    label: "Google",    icon: "🔍", color: "#4285f4" },
];

interface SystemStat { label: string; value: string; color: string }

function useSystemStats(): SystemStat[] {
  const [stats, setStats] = useState<SystemStat[]>([
    { label: "CPU LOAD",   value: "0%",    color: "#00ff88" },
    { label: "MEMORY",     value: "0%",    color: "#38bdf8" },
    { label: "UPTIME",     value: "00:00", color: OPENCLAW_COLOR },
    { label: "AI THREADS", value: "0",     color: "#f59e0b" },
  ]);
  const startRef = useRef(Date.now());

  useEffect(() => {
    const t = setInterval(() => {
      const secs = Math.floor((Date.now() - startRef.current) / 1000);
      const m = String(Math.floor(secs / 60)).padStart(2, "0");
      const s = String(secs % 60).padStart(2, "0");
      setStats([
        { label: "CPU LOAD",   value: `${(Math.random() * 30 + 10).toFixed(1)}%`, color: "#00ff88" },
        { label: "MEMORY",     value: `${(Math.random() * 20 + 40).toFixed(1)}%`, color: "#38bdf8" },
        { label: "UPTIME",     value: `${m}:${s}`,                                color: OPENCLAW_COLOR },
        { label: "AI THREADS", value: String(Math.floor(Math.random() * 4 + 8)),  color: "#f59e0b" },
      ]);
    }, 1200);
    return () => clearInterval(t);
  }, []);

  return stats;
}

/* ── Device control toggle button ── */
function DeviceToggle({
  icon: Icon, label, color, activeColor, active, loading, onToggle,
}: {
  icon: React.ElementType; label: string; color: string; activeColor?: string;
  active: boolean; loading: boolean; onToggle: () => void;
}) {
  const c = active ? (activeColor || color) : color;
  return (
    <motion.button
      onClick={onToggle}
      whileTap={{ scale: 0.94 }}
      disabled={loading}
      className="flex flex-col items-center gap-2 py-4 rounded-2xl transition-all relative overflow-hidden"
      style={{
        background: active ? `${c}20` : `${c}0a`,
        border: `1px solid ${active ? c + "55" : c + "20"}`,
        boxShadow: active ? `0 0 18px ${c}33` : "none",
      }}
    >
      {loading && (
        <motion.div className="absolute inset-0 rounded-2xl"
          style={{ background: `${c}0a` }}
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
      )}
      <Icon size={22} style={{ color: active ? c : `${c}77` }} />
      <span className="text-[11px] font-bold" style={{ color: active ? c : `${c}66` }}>{label}</span>
      <div className="text-[9px] font-mono tracking-wider px-2 py-0.5 rounded-full"
        style={{ background: `${c}15`, color: active ? c : `${c}55` }}>
        {loading ? "..." : active ? "ON" : "OFF"}
      </div>
    </motion.button>
  );
}

export default function OpenClawDashboard() {
  const [booted, setBooted] = useState(false);
  const [bootLines, setBootLines] = useState<string[]>([]);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [commandLog, setCommandLog] = useState<{ cmd: string; result: string; success: boolean; t: string }[]>([]);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [lastLaunched, setLastLaunched] = useState<string | null>(null);

  /* Device states */
  const [wifiOn, setWifiOn] = useState(navigator.onLine);
  const [btOn, setBtOn] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [loadingDevice, setLoadingDevice] = useState<string | null>(null);

  const stats = useSystemStats();
  const recRef = useRef<any>(null);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < BOOT_LINES.length) {
        setBootLines(prev => [...prev, BOOT_LINES[i]]);
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => setBooted(true), 500);
      }
    }, 250);
    return () => clearInterval(interval);
  }, []);

  /* ── Device toggle handlers ── */
  const handleWifi = async () => {
    setLoadingDevice("wifi");
    const res = await DeviceController.setWifi(!wifiOn);
    setWifiOn(navigator.onLine);
    addLog(`wifi ${!wifiOn ? "on" : "off"}`, res.message.split("\n")[0], res.success);
    setLoadingDevice(null);
  };

  const handleBluetooth = async () => {
    setLoadingDevice("bt");
    const res = await DeviceController.setBluetooth(!btOn);
    if (res.success && !btOn) setBtOn(true);
    else if (!res.success) setBtOn(false);
    addLog(`bluetooth ${!btOn ? "on" : "off"}`, res.message.split("\n")[0], res.success);
    setLoadingDevice(null);
  };

  const handleFlashlight = async () => {
    setLoadingDevice("flash");
    const res = await DeviceController.flashlight(!flashOn);
    if (res.success) setFlashOn(!flashOn);
    addLog(`flashlight ${!flashOn ? "on" : "off"}`, res.message.split("\n")[0], res.success);
    setLoadingDevice(null);
  };

  const handleMusic = () => {
    const res = MediaController.playMusic();
    addLog("play music", res.message, res.success);
  };

  /* ── Log helper ── */
  const addLog = (cmd: string, result: string, success: boolean) => {
    const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setCommandLog(prev => [{ cmd, result, success, t }, ...prev].slice(0, 30));
  };

  /* ── App launcher ── */
  const launchApp = (key: string, label: string) => {
    const resolved = resolveApp(key);
    if (!resolved) return;
    window.open(getLaunchUrl(resolved), "_blank", "noopener,noreferrer");
    const msg = `${resolved.icon} ${resolved.name} opened`;
    setLastLaunched(msg);
    addLog(`open ${label}`, msg, true);
  };

  /* ── Voice: processVoiceCommand → RishiCommandEngine ── */
  const toggleVoice = () => {
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Speech recognition not supported. Use Chrome."); return; }
    const rec = new SR();
    recRef.current = rec;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = async (e: any) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript;
      setTranscript(text);
      if (e.results[e.results.length - 1].isFinal) {
        const final = text.trim();
        setTranscript("");
        // Route through the same RishiCommandEngine as HUD
        const res = await executeCommand(final);
        const result = res ? res.message.split("\n")[0] : "Command forwarded to AI";
        // Sync device state changes
        const lower = final.toLowerCase();
        if (res?.category === "wifi") setWifiOn(navigator.onLine);
        if (res?.category === "bluetooth" && res.success) setBtOn(b => lower.includes("on") ? true : b);
        if (res?.category === "flashlight" && res.success) setFlashOn(lower.includes("on"));
        addLog(final, result, res?.success ?? true);
      }
    };
    rec.onend = () => setListening(false);
    rec.start();
    setListening(true);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative" style={{ background: "#04090f" }}>
      {/* Ambient bloom */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div className="absolute rounded-full"
          style={{ width: 600, height: 600, top: "5%", left: "30%", background: `radial-gradient(circle, ${OPENCLAW_COLOR}12 0%, transparent 70%)`, filter: "blur(60px)" }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 opacity-[0.025]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='52' viewBox='0 0 60 52'%3E%3Cpolygon points='30,2 58,17 58,47 30,62 2,47 2,17' fill='none' stroke='%23ff4ecd' stroke-width='1'/%3E%3C/svg%3E")`, backgroundSize: "60px 52px" }} />
      </div>

      {/* ── Boot terminal ── */}
      <AnimatePresence>
        {!booted && (
          <motion.div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4"
            style={{ background: "#020408", fontFamily: "'Orbitron', monospace" }}
            exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.5 }}>
            <motion.div className="w-28 h-28 rounded-full flex items-center justify-center"
              style={{ background: `radial-gradient(circle at 33% 28%, rgba(255,255,255,0.25) 0%, ${OPENCLAW_COLOR}99 30%, ${OPENCLAW_COLOR}55 55%, #200010 80%, #05000a 100%)`, boxShadow: `0 0 50px ${OPENCLAW_COLOR}88, 0 0 100px ${OPENCLAW_COLOR}33` }}
              animate={{ boxShadow: [`0 0 50px ${OPENCLAW_COLOR}88`, `0 0 80px ${OPENCLAW_COLOR}cc`, `0 0 50px ${OPENCLAW_COLOR}88`] }}
              transition={{ duration: 2, repeat: Infinity }}>
              <Fingerprint size={52} style={{ color: OPENCLAW_COLOR }} />
            </motion.div>
            <div className="text-center">
              <div className="text-2xl font-black tracking-[0.3em]" style={{ color: OPENCLAW_COLOR, textShadow: `0 0 20px ${OPENCLAW_COLOR}` }}>OPENCLAW</div>
              <div className="text-[10px] tracking-[0.4em] mt-1" style={{ color: `${OPENCLAW_COLOR}55` }}>RISHI AI CONTROL SYSTEM</div>
            </div>
            <div className="w-80 rounded-xl p-4 font-mono text-[11px] space-y-1.5"
              style={{ background: "rgba(255,78,205,0.05)", border: `1px solid ${OPENCLAW_COLOR}22` }}>
              {bootLines.map((line, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2"
                  style={{ color: i === bootLines.length - 1 ? OPENCLAW_COLOR : "rgba(255,255,255,0.55)" }}>
                  <ChevronRight size={10} style={{ color: OPENCLAW_COLOR, flexShrink: 0 }} />
                  {line}
                  {i === bootLines.length - 1 && (
                    <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.7, repeat: Infinity }}>█</motion.span>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main dashboard ── */}
      {booted && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 relative z-10">

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${OPENCLAW_COLOR}18`, border: `1px solid ${OPENCLAW_COLOR}55`, boxShadow: `0 0 18px ${OPENCLAW_COLOR}33` }}
                animate={{ boxShadow: [`0 0 18px ${OPENCLAW_COLOR}33`, `0 0 30px ${OPENCLAW_COLOR}55`, `0 0 18px ${OPENCLAW_COLOR}33`] }}
                transition={{ duration: 2, repeat: Infinity }}>
                <Fingerprint size={22} style={{ color: OPENCLAW_COLOR }} />
              </motion.div>
              <div>
                <div className="text-white font-bold text-base font-display tracking-wide">OpenClaw Mode</div>
                <div className="text-[10px] font-mono tracking-widest" style={{ color: `${OPENCLAW_COLOR}88` }}>RISHI AI SYSTEM · ONLINE</div>
              </div>
            </div>
            <motion.div className="flex items-center gap-2 px-3 py-1.5 rounded-full font-mono text-[10px] font-bold"
              style={{ background: `${OPENCLAW_COLOR}12`, border: `1px solid ${OPENCLAW_COLOR}40`, color: OPENCLAW_COLOR }}
              animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 1.5, repeat: Infinity }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: OPENCLAW_COLOR }} />
              ACTIVE
            </motion.div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-2">
            {stats.map(({ label, value, color }) => (
              <div key={label} className="rounded-xl p-3 text-center"
                style={{ background: `${color}0a`, border: `1px solid ${color}25` }}>
                <div className="text-[10px] font-mono tracking-wider mb-1" style={{ color: `${color}77` }}>{label}</div>
                <div className="text-sm font-bold font-mono tabular-nums" style={{ color, textShadow: `0 0 8px ${color}` }}>{value}</div>
              </div>
            ))}
          </div>

          {/* ── DeviceController Panel ── */}
          <div className="rounded-2xl overflow-hidden"
            style={{ background: `${OPENCLAW_COLOR}07`, border: `1px solid ${OPENCLAW_COLOR}22` }}>
            <div className="flex items-center gap-2 px-4 py-2.5"
              style={{ borderBottom: `1px solid ${OPENCLAW_COLOR}15` }}>
              <Cpu size={13} style={{ color: OPENCLAW_COLOR }} />
              <span className="text-[10px] font-bold tracking-widest text-white/50 uppercase">Device Controller</span>
              <span className="ml-auto text-[9px] font-mono" style={{ color: `${OPENCLAW_COLOR}55` }}>
                mirrors DeviceController.java
              </span>
            </div>
            <div className="p-3 grid grid-cols-4 gap-2">
              <DeviceToggle icon={wifiOn ? Wifi : WifiOff} label="WiFi"
                color="#38bdf8" active={wifiOn} loading={loadingDevice === "wifi"}
                onToggle={handleWifi} />
              <DeviceToggle icon={Bluetooth} label="Bluetooth"
                color="#3b82f6" active={btOn} loading={loadingDevice === "bt"}
                onToggle={handleBluetooth} />
              <DeviceToggle icon={Lightbulb} label="Torch"
                color="#f59e0b" activeColor="#ffdd00" active={flashOn} loading={loadingDevice === "flash"}
                onToggle={handleFlashlight} />
              <motion.button
                onClick={handleMusic}
                whileTap={{ scale: 0.94 }}
                className="flex flex-col items-center gap-2 py-4 rounded-2xl transition-all"
                style={{ background: "rgba(29,185,84,0.08)", border: "1px solid rgba(29,185,84,0.2)" }}>
                <Music size={22} style={{ color: "#1db954" }} />
                <span className="text-[11px] font-bold" style={{ color: "#1db954aa" }}>Music</span>
                <div className="text-[9px] font-mono tracking-wider px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(29,185,84,0.12)", color: "#1db95466" }}>PLAY</div>
              </motion.button>
            </div>
          </div>

          {/* ── AppLauncher Panel ── */}
          <div className="rounded-2xl overflow-hidden"
            style={{ background: `${OPENCLAW_COLOR}07`, border: `1px solid ${OPENCLAW_COLOR}22` }}>
            <div className="flex items-center gap-2 px-4 py-2.5"
              style={{ borderBottom: `1px solid ${OPENCLAW_COLOR}15` }}>
              <ExternalLink size={13} style={{ color: OPENCLAW_COLOR }} />
              <span className="text-[10px] font-bold tracking-widest text-white/50 uppercase">App Launcher</span>
              <span className="ml-auto text-[9px] font-mono" style={{ color: `${OPENCLAW_COLOR}55` }}>
                Say: "Rishi open YouTube"
              </span>
            </div>
            <div className="p-3 grid grid-cols-4 sm:grid-cols-6 gap-2">
              {QUICK_APPS.map(({ key, label, icon, color }) => (
                <motion.button key={key} onClick={() => launchApp(key, label)}
                  whileTap={{ scale: 0.93 }}
                  className="flex flex-col items-center gap-1.5 py-3 rounded-xl transition-all"
                  style={{ background: `${color}0d`, border: `1px solid ${color}25` }}>
                  <span className="text-xl leading-none">{icon}</span>
                  <span className="text-[10px] font-medium text-white/60">{label}</span>
                </motion.button>
              ))}
            </div>
            <AnimatePresence>
              {lastLaunched && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="mx-3 mb-3 px-4 py-2 rounded-xl flex items-center justify-between text-[11px] font-mono"
                  style={{ background: `${OPENCLAW_COLOR}10`, border: `1px solid ${OPENCLAW_COLOR}30`, color: `${OPENCLAW_COLOR}cc` }}>
                  <span>✓ {lastLaunched}</span>
                  <button onClick={() => setLastLaunched(null)} className="text-white/25 hover:text-white/60 transition-all"><X size={11} /></button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Voice command module ── */}
          <div className="rounded-2xl p-4 space-y-3"
            style={{ background: `${OPENCLAW_COLOR}08`, border: `1px solid ${OPENCLAW_COLOR}22` }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mic size={15} style={{ color: OPENCLAW_COLOR }} />
                <span className="text-[11px] font-bold tracking-widest text-white/60 uppercase">Voice Control</span>
              </div>
              <span className="text-[9px] font-mono hidden sm:inline" style={{ color: `${OPENCLAW_COLOR}66` }}>
                All commands routed via RishiCommandEngine
              </span>
            </div>
            <motion.button onClick={toggleVoice} whileTap={{ scale: 0.95 }}
              className="w-full py-3.5 rounded-xl flex items-center justify-center gap-3 font-bold text-sm"
              style={listening ? {
                background: "rgba(255,68,68,0.18)", border: "1px solid rgba(255,68,68,0.5)", color: "#ff4444",
              } : {
                background: `${OPENCLAW_COLOR}15`, border: `1px solid ${OPENCLAW_COLOR}45`, color: OPENCLAW_COLOR,
              }}
              animate={listening ? { scale: [1, 1.01, 1] } : {}}
              transition={{ duration: 0.6, repeat: listening ? Infinity : 0 }}>
              {listening ? (
                <><motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 0.5, repeat: Infinity }}><Mic size={18} /></motion.div>LISTENING — TAP TO STOP</>
              ) : (
                <><Mic size={18} />ACTIVATE VOICE COMMANDS</>
              )}
            </motion.button>
            {transcript && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="px-3 py-2 rounded-xl text-sm font-mono"
                style={{ background: "rgba(0,0,0,0.3)", border: `1px solid ${OPENCLAW_COLOR}20`, color: `${OPENCLAW_COLOR}cc` }}>
                {transcript}<motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }}>|</motion.span>
              </motion.div>
            )}
            <div className="flex flex-wrap gap-1.5">
              {TRIGGER_COMMANDS.map(cmd => (
                <span key={cmd} className="px-2.5 py-1 rounded-full text-[10px] font-mono font-medium"
                  style={{ background: `${OPENCLAW_COLOR}10`, border: `1px solid ${OPENCLAW_COLOR}30`, color: `${OPENCLAW_COLOR}99` }}>
                  "{cmd}"
                </span>
              ))}
            </div>
          </div>

          {/* ── System modules ── */}
          <div>
            <div className="text-[10px] font-bold tracking-[0.25em] text-white/30 mb-2 uppercase">System Modules</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SYSTEM_MODULES.map(({ icon: Icon, label, desc, color }) => {
                const isActive = activeModule === label;
                return (
                  <motion.button key={label} onClick={() => setActiveModule(isActive ? null : label)}
                    whileTap={{ scale: 0.97 }} className="p-3 rounded-xl text-left"
                    style={{ background: isActive ? `${color}18` : `${color}08`, border: `1px solid ${isActive ? color + "50" : color + "20"}` }}>
                    <Icon size={18} style={{ color, marginBottom: 6 }} />
                    <div className="text-[11px] font-bold text-white/80">{label}</div>
                    <div className="text-[9px] text-white/35 mt-0.5 leading-tight">{desc}</div>
                    {isActive && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="mt-1.5 text-[9px] font-mono tracking-wider" style={{ color }}>● ACTIVE</motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* ── Command log ── */}
          <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="flex items-center justify-between px-4 py-2.5"
              style={{ background: "rgba(255,78,205,0.06)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-white/40 uppercase">
                <Terminal size={11} style={{ color: OPENCLAW_COLOR }} />
                Command Log
              </div>
              {commandLog.length > 0 && (
                <button onClick={() => setCommandLog([])}
                  className="flex items-center gap-1 text-[9px] text-white/25 hover:text-white/50 transition-all">
                  <X size={9} /> Clear
                </button>
              )}
            </div>
            <div className="px-4 py-3 space-y-2 min-h-[80px] max-h-[200px] overflow-y-auto custom-scrollbar font-mono text-[11px]">
              {commandLog.length === 0 ? (
                <div className="text-white/20 italic text-xs pt-2">No commands yet. Use voice, buttons, or type in the HUD.</div>
              ) : (
                commandLog.map((entry, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-3">
                    <span className="text-white/25 flex-shrink-0">{entry.t}</span>
                    <span style={{ color: `${OPENCLAW_COLOR}bb` }}>›</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-white/65 truncate">{entry.cmd}</div>
                      <div className="text-[9px] mt-0.5 truncate" style={{ color: entry.success ? "#00ff88" : "#ef4444" }}>
                        {entry.result}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Status footer */}
          <div className="flex items-center justify-between px-4 py-3 rounded-xl"
            style={{ background: `${OPENCLAW_COLOR}07`, border: `1px solid ${OPENCLAW_COLOR}18` }}>
            <div className="flex items-center gap-2 text-[10px] font-mono" style={{ color: `${OPENCLAW_COLOR}77` }}>
              <Cpu size={12} style={{ color: OPENCLAW_COLOR }} />
              OPENCLAW v1.0 · RISHI AI SYSTEM ONLINE
            </div>
            <motion.div className="flex items-center gap-1.5 text-[10px] font-mono" style={{ color: "#00ff88" }}
              animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }}>
              <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              AWAITING COMMANDS
            </motion.div>
          </div>

        </motion.div>
      )}
    </div>
  );
}
