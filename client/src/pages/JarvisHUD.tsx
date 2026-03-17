import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, Volume2, VolumeX, Globe, Search, Paperclip, Image, X, Square, LayoutDashboard, Sparkles, LayoutGrid } from "lucide-react";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { WaveformVisualizer } from "@/components/WaveformVisualizer";
import { JarvisDashboard } from "@/components/JarvisDashboard";
import { AppsGrid } from "@/components/AppsGrid";
import { detectEmotion } from "@/lib/emotions";
import { detectLanguage, type LangResult } from "@/lib/detectLanguage";
import { resolveApp, getLaunchUrl, extractOpenTags } from "@/lib/urlResolver";
import { executeCommand } from "@/lib/commandEngine";

/* ─── Constants ─────────────────────────────────────────── */
const AI_NAME = "Rishi";
const ELEVENLABS_VOICE_ID = "pNInz6obpgDQGcFmaJgB"; // Adam — deep natural male voice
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
  const playBlob = async (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audioQ.push(audio);
    if (!audioPlaying) playNext();
  };

  try {
    const r = await fetch("/api/elevenlabs-tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 500), voiceId: ELEVENLABS_VOICE_ID }),
    });
    if (!r.ok) throw new Error("EL failed");
    await playBlob(await r.blob());
  } catch {
    try {
      const r = await fetch("/api/voice-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.slice(0, 500) }),
      });
      if (!r.ok) throw new Error("OpenAI TTS failed");
      await playBlob(await r.blob());
    } catch {
      // silent fail — no audio available
    }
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

/* ─── SplashActivity boot checks (mirrors Android pattern) ── */
type CheckStatus = "pending" | "running" | "ok" | "warn" | "fail";

interface BootCheck {
  id: string;
  label: string;
  detail: string;
  status: CheckStatus;
  result?: string;
}

const INITIAL_CHECKS: BootCheck[] = [
  { id: "splash",   label: "SPLASH ACTIVITY",    detail: "Launching application resources",    status: "pending" },
  { id: "internet", label: "CHECK INTERNET",      detail: "Verifying network connectivity",     status: "pending" },
  { id: "userdata", label: "LOAD USER DATA",      detail: "Fetching conversations and memories", status: "pending" },
  { id: "services", label: "INITIALIZE SERVICES", detail: "Starting AI core and voice engine",   status: "pending" },
  { id: "voice",    label: "CALIBRATE VOICE",     detail: "Checking microphone permissions",     status: "pending" },
  { id: "main",     label: "OPEN MAIN ACTIVITY",  detail: "Launching JARVIS HUD interface",      status: "pending" },
];

async function runBootChecks(
  onUpdate: (checks: BootCheck[]) => void,
  onProgress: (p: number) => void,
): Promise<void> {
  const checks = INITIAL_CHECKS.map(c => ({ ...c }));

  const setCheck = (id: string, patch: Partial<BootCheck>) => {
    const idx = checks.findIndex(c => c.id === id);
    if (idx !== -1) Object.assign(checks[idx], patch);
    onUpdate([...checks]);
  };

  const step = (pct: number) => onProgress(pct);

  /* 1 — Splash (instant, just show the screen is alive) */
  setCheck("splash", { status: "running" });
  await new Promise(r => setTimeout(r, 500));
  setCheck("splash", { status: "ok", result: "RESOURCES LOADED" });
  step(16);

  /* 2 — Internet */
  setCheck("internet", { status: "running" });
  await new Promise(r => setTimeout(r, 300));
  let online = navigator.onLine;
  if (online) {
    try {
      await fetch("https://dns.google.com/resolve?name=google.com&type=A", { signal: AbortSignal.timeout(3000) });
      online = true;
    } catch { online = navigator.onLine; }
  }
  setCheck("internet", { status: online ? "ok" : "warn", result: online ? "CONNECTED" : "OFFLINE MODE" });
  step(33);

  /* 3 — Load user data */
  setCheck("userdata", { status: "running" });
  await new Promise(r => setTimeout(r, 200));
  let convCount = 0;
  let memCount = 0;
  try {
    const [convRes, memRes] = await Promise.all([
      fetch("/api/conversations").catch(() => null),
      fetch("/api/memories").catch(() => null),
    ]);
    if (convRes?.ok) { const d = await convRes.json(); convCount = Array.isArray(d) ? d.length : 0; }
    if (memRes?.ok)  { const d = await memRes.json();  memCount = Array.isArray(d) ? d.length : 0; }
    setCheck("userdata", { status: "ok", result: `${convCount} CHATS · ${memCount} MEMORIES` });
  } catch {
    setCheck("userdata", { status: "warn", result: "USING LOCAL CACHE" });
  }
  step(50);

  /* 4 — Initialize services (system status endpoint) */
  setCheck("services", { status: "running" });
  await new Promise(r => setTimeout(r, 250));
  try {
    const res = await fetch("/api/system-status");
    const d = await res.json();
    const activeFeatures = d.features ? Object.values(d.features).filter(Boolean).length : 0;
    setCheck("services", { status: "ok", result: `${activeFeatures}/25 FEATURES ONLINE` });
  } catch {
    setCheck("services", { status: "warn", result: "CORE SERVICES ACTIVE" });
  }
  step(67);

  /* 5 — Voice calibration */
  setCheck("voice", { status: "running" });
  await new Promise(r => setTimeout(r, 300));
  const hasMic = !!(navigator.mediaDevices?.getUserMedia);
  const hasSR  = !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition;
  const hasTTS = !!window.speechSynthesis;
  setCheck("voice", {
    status: hasMic ? "ok" : "warn",
    result: [hasMic && "MIC", hasSR && "SR", hasTTS && "TTS"].filter(Boolean).join(" · ") || "LIMITED",
  });
  step(84);

  /* 6 — Open MainActivity */
  setCheck("main", { status: "running" });
  await new Promise(r => setTimeout(r, 400));
  setCheck("main", { status: "ok", result: "JARVIS HUD READY" });
  step(100);

  await new Promise(r => setTimeout(r, 700));
}

function StatusDot({ status }: { status: CheckStatus }) {
  const colors: Record<CheckStatus, string> = {
    pending: "#ffffff18", running: "#00fff7", ok: "#00ff88", warn: "#f59e0b", fail: "#ef4444",
  };
  const c = colors[status];
  return (
    <motion.div className="w-2 h-2 rounded-full flex-shrink-0"
      style={{ background: c, boxShadow: status !== "pending" ? `0 0 6px ${c}` : "none" }}
      animate={status === "running" ? { opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] } : {}}
      transition={{ duration: 0.7, repeat: Infinity }}
    />
  );
}

function BootScreen({ onDone, accent }: { onDone: () => void; accent: string }) {
  const [checks, setChecks] = useState<BootCheck[]>(INITIAL_CHECKS);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"splash" | "checks" | "done">("splash");
  const ran = useRef(false);

  /* Show the splash logo for 1 second, then run checks */
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const t = setTimeout(() => {
      setPhase("checks");
      runBootChecks(setChecks, setProgress).then(() => {
        setPhase("done");
        setTimeout(onDone, 600);
      });
    }, 1000);
    return () => clearTimeout(t);
  }, [onDone]);

  const statusLabel: Record<CheckStatus, string> = {
    pending: "", running: "CHECKING...", ok: "OK", warn: "WARN", fail: "FAIL",
  };
  const statusColor: Record<CheckStatus, string> = {
    pending: "transparent", running: accent, ok: "#00ff88", warn: "#f59e0b", fail: "#ef4444",
  };

  return (
    <motion.div
      className="absolute inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 38%, #001a1a 0%, #000d0d 55%, #000508 100%)", fontFamily: "'Orbitron', monospace" }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Ambient bloom */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div className="absolute rounded-full"
          style={{ width: 520, height: 520, top: "50%", left: "50%", transform: "translate(-50%, -58%)", background: `radial-gradient(circle, ${accent}10 0%, transparent 68%)`, filter: "blur(50px)" }}
          animate={{ scale: [1, 1.18, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Hex grid overlay */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='52' viewBox='0 0 60 52'%3E%3Cpolygon points='30,2 58,17 58,47 30,62 2,47 2,17' fill='none' stroke='%2300fff7' stroke-width='1'/%3E%3C/svg%3E")`, backgroundSize: "60px 52px" }} />
      </div>

      {/* ── LOGO ORB ── */}
      <div className="relative flex items-center justify-center mb-2" style={{ width: 200, height: 200 }}>
        {[1, 2, 3].map(i => (
          <motion.div key={i} className="absolute rounded-full"
            style={{ width: 56 + i * 44, height: 56 + i * 44, border: `1px solid ${accent}${i === 1 ? "44" : i === 2 ? "22" : "10"}` }}
            animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
            transition={{ duration: 6 + i * 2.5, repeat: Infinity, ease: "linear" }}
          />
        ))}
        <motion.div className="relative rounded-full flex items-center justify-center overflow-hidden"
          style={{ width: 110, height: 110, background: `radial-gradient(circle at 33% 28%, rgba(255,255,255,0.35) 0%, ${accent}cc 22%, ${accent}88 50%, #003040 75%, #000a10 100%)`, boxShadow: `0 0 40px ${accent}88, 0 0 80px ${accent}40, inset 0 2px 0 rgba(255,255,255,0.5)` }}
          animate={{ boxShadow: [`0 0 40px ${accent}88, 0 0 80px ${accent}40, inset 0 2px 0 rgba(255,255,255,0.5)`, `0 0 65px ${accent}bb, 0 0 120px ${accent}55, inset 0 2px 0 rgba(255,255,255,0.65)`, `0 0 40px ${accent}88, 0 0 80px ${accent}40, inset 0 2px 0 rgba(255,255,255,0.5)`], scale: [1, 1.04, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="absolute rounded-full" style={{ width: 44, height: 28, top: 10, left: 14, background: "radial-gradient(ellipse, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 100%)", filter: "blur(4px)" }} />
          <motion.div className="absolute w-full" style={{ height: 1.5, background: `linear-gradient(90deg, transparent, ${accent}, transparent)`, opacity: 0.7 }}
            animate={{ top: ["8%", "92%", "8%"] }} transition={{ duration: 1.8, repeat: Infinity }} />
          <span className="relative z-10 font-black tracking-widest" style={{ color: "rgba(0,0,0,0.75)", fontSize: 11 }}>{AI_NAME.slice(0, 1)}</span>
        </motion.div>
      </div>

      {/* App title */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5 }}
        className="text-center mb-6">
        <div className="text-lg font-black tracking-[0.22em]" style={{ color: accent, textShadow: `0 0 20px ${accent}88` }}>{AI_NAME.toUpperCase()}</div>
        <div className="text-[9px] tracking-[0.35em] mt-0.5" style={{ color: `${accent}55` }}>J.A.R.V.I.S NEURAL INTERFACE</div>
      </motion.div>

      {/* ── BOOT CHECKS PANEL (shows after 1 s splash delay) ── */}
      <AnimatePresence>
        {phase !== "splash" && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-5 px-5 py-4 rounded-2xl"
            style={{ width: 310, background: "rgba(0,255,247,0.04)", backdropFilter: "blur(28px) saturate(200%)", WebkitBackdropFilter: "blur(28px) saturate(200%)", border: `1px solid ${accent}28`, boxShadow: `0 0 28px ${accent}12, inset 0 1px 0 rgba(255,255,255,0.11), inset 0 -1px 0 rgba(0,0,0,0.15)` }}
          >
            {/* Panel header */}
            <div className="flex items-center justify-between mb-3 pb-2" style={{ borderBottom: `1px solid ${accent}15` }}>
              <span className="text-[8px] tracking-[0.25em]" style={{ color: `${accent}66` }}>BOOT SEQUENCE</span>
              <motion.span className="text-[8px] font-bold" style={{ color: accent }}
                animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }}>
                {progress < 100 ? "INITIALIZING..." : "COMPLETE"}
              </motion.span>
            </div>

            {/* Check rows */}
            <div className="space-y-2.5">
              {checks.map((check, i) => (
                <motion.div key={check.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: check.status === "pending" ? 0.35 : 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  className="flex items-start gap-3"
                >
                  {/* Status dot */}
                  <StatusDot status={check.status} />

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-bold tracking-wide truncate"
                        style={{ color: check.status === "pending" ? `${accent}30` : check.status === "running" ? accent : "rgba(255,255,255,0.75)" }}>
                        {check.label}
                      </span>
                      {check.status !== "pending" && (
                        <motion.span initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
                          className="text-[7px] font-bold tracking-widest flex-shrink-0"
                          style={{ color: statusColor[check.status] }}>
                          {check.result || statusLabel[check.status]}
                        </motion.span>
                      )}
                    </div>
                    {check.status === "running" && (
                      <motion.div className="text-[7px] mt-0.5 truncate" style={{ color: `${accent}55` }}
                        animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity }}>
                        {check.detail}
                      </motion.div>
                    )}
                  </div>

                  {/* Right icon */}
                  {check.status === "running" && (
                    <motion.div className="w-3 h-3 rounded-full flex-shrink-0 mt-0.5"
                      style={{ border: `1.5px solid ${accent}44`, borderTopColor: accent }}
                      animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                  {check.status === "ok"   && <span className="text-[9px] flex-shrink-0 mt-0.5" style={{ color: "#00ff88" }}>✓</span>}
                  {check.status === "warn" && <span className="text-[9px] flex-shrink-0 mt-0.5" style={{ color: "#f59e0b" }}>⚠</span>}
                  {check.status === "fail" && <span className="text-[9px] flex-shrink-0 mt-0.5" style={{ color: "#ef4444" }}>✕</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── PROGRESS BAR ── */}
      <div style={{ width: 310 }}>
        <div className="relative h-1.5 rounded-full overflow-hidden"
          style={{ background: `${accent}15`, boxShadow: `inset 0 1px 0 rgba(0,0,0,0.25)` }}>
          <motion.div className="h-full rounded-full relative overflow-hidden"
            style={{ background: `linear-gradient(90deg, ${accent}bb, ${accent}, rgba(255,255,255,0.85), ${accent})`, boxShadow: `0 0 10px ${accent}` }}
            animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <motion.div className="absolute inset-0"
              style={{ background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)" }}
              animate={{ x: ["-100%", "200%"] }} transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        </div>
        <div className="flex justify-between mt-1.5">
          <motion.span className="text-[8px] tracking-widest" style={{ color: `${accent}44` }}
            animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}>
            {progress < 100 ? "BOOTING..." : "LAUNCHING..."}
          </motion.span>
          <span className="text-[8px] font-bold tabular-nums" style={{ color: `${accent}77` }}>{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Version footer */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="absolute bottom-5 text-[7px] tracking-[0.3em]" style={{ color: `${accent}25` }}>
        {AI_NAME.toUpperCase()} v4.0 · ULTRA AI SYSTEM
      </motion.div>
    </motion.div>
  );
}

/* ─── Glowing orb (liquid glass) ─────────────────────────── */
export function GlowingOrb({ listening, thinking, accent, containerSize = 160, orbSize = 88 }: { listening: boolean; thinking: boolean; accent: string; containerSize?: number; orbSize?: number }) {
  const activeColor = listening ? "#ff4444" : accent;
  const glowSize = containerSize - 20;
  const ring1 = orbSize + 12, ring2 = orbSize + 30, ring3 = orbSize + 48;
  const highlightW = Math.round(orbSize * 0.38), highlightH = Math.round(orbSize * 0.23);
  const highlightTop = Math.round(orbSize * 0.09), highlightLeft = Math.round(orbSize * 0.14);
  return (
    <div className="relative flex items-center justify-center" style={{ width: containerSize, height: containerSize }}>
      {/* Ambient glow blob */}
      <motion.div className="absolute rounded-full pointer-events-none"
        style={{ width: glowSize, height: glowSize, background: `radial-gradient(circle, ${activeColor}22 0%, transparent 70%)`, filter: "blur(18px)" }}
        animate={{ scale: listening ? [1, 1.4, 1] : thinking ? [1, 1.18, 1] : [1, 1.06, 1], opacity: listening ? [0.7, 1, 0.7] : [0.5, 0.9, 0.5] }}
        transition={{ duration: listening ? 0.38 : thinking ? 1.2 : 2.5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Orbit rings */}
      {[ring1, ring2, ring3].map((sz, i) => (
        <motion.div key={i} className="absolute rounded-full"
          style={{
            width: sz, height: sz,
            border: `1px solid ${activeColor}${thinking ? (i === 0 ? "60" : i === 1 ? "35" : "18") : (i === 0 ? "38" : i === 1 ? "20" : "0e")}`,
            boxShadow: i === 0 && thinking ? `0 0 8px ${activeColor}30` : "none",
          }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: (thinking ? 2.5 : 5) + i * 1.5, repeat: Infinity, ease: "linear" }}
        />
      ))}

      {/* Liquid glass orb body */}
      <motion.div
        className="relative rounded-full overflow-hidden flex items-center justify-center"
        style={{
          width: orbSize, height: orbSize,
          background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,0.42) 0%, ${activeColor}cc 20%, ${activeColor}77 48%, #002030 74%, #000810 100%)`,
          boxShadow: `0 0 36px ${activeColor}99, 0 0 70px ${activeColor}44, inset 0 2px 0 rgba(255,255,255,0.55), inset 0 -1px 0 rgba(0,0,0,0.25)`,
        }}
        animate={{
          boxShadow: listening
            ? [`0 0 40px ${activeColor}cc, 0 0 80px ${activeColor}55, inset 0 2px 0 rgba(255,255,255,0.6)`, `0 0 60px ${activeColor}, 0 0 120px ${activeColor}77, inset 0 2px 0 rgba(255,255,255,0.7)`, `0 0 40px ${activeColor}cc, 0 0 80px ${activeColor}55, inset 0 2px 0 rgba(255,255,255,0.6)`]
            : [`0 0 36px ${activeColor}99, 0 0 70px ${activeColor}44, inset 0 2px 0 rgba(255,255,255,0.55)`, `0 0 52px ${activeColor}bb, 0 0 100px ${activeColor}66, inset 0 2px 0 rgba(255,255,255,0.65)`, `0 0 36px ${activeColor}99, 0 0 70px ${activeColor}44, inset 0 2px 0 rgba(255,255,255,0.55)`],
          scale: [1, 1.025, 1],
        }}
        transition={{ duration: listening ? 0.4 : 2.5, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Glass specular highlight */}
        <div className="absolute rounded-full pointer-events-none" style={{ width: highlightW, height: highlightH, top: highlightTop, left: highlightLeft, background: "radial-gradient(ellipse, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0) 100%)", filter: "blur(3px)" }} />

        {/* Thinking scan line */}
        {thinking && (
          <motion.div className="absolute w-full pointer-events-none" style={{ height: 1.5, background: `linear-gradient(90deg, transparent, ${accent}cc, transparent)`, opacity: 0.8 }}
            animate={{ top: ["6%", "94%", "6%"] }}
            transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        {/* Liquid ripple for listening */}
        {listening && (
          <motion.div className="absolute inset-0 rounded-full pointer-events-none"
            style={{ border: "2px solid rgba(255,68,68,0.5)" }}
            animate={{ scale: [1, 1.6], opacity: [0.7, 0] }}
            transition={{ duration: 0.7, repeat: Infinity, ease: "easeOut" }}
          />
        )}

        <span className="relative z-10 font-black tracking-widest" style={{ color: "rgba(0,0,0,0.72)", fontSize: Math.round(orbSize * 0.075), fontFamily: "'Orbitron', monospace" }}>
          {listening ? "REC" : thinking ? "···" : AI_NAME.toUpperCase()}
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

/* ─── Main HUD ───────────────────────────────────────────── */
export default function JarvisHUD({ conversationId }: { conversationId: number }) {
  const [booting, setBooting] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [persona, setPersona] = useState("Witty");
  const [aiModel, setAiModel] = useState<AIModel>("gpt");
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);
  const [thinking, setThinking] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [clock, setClock] = useState(new Date());
  const [mediaPreview, setMediaPreview] = useState<{ url: string; name: string; type: "image" | "file" } | null>(null);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [appsOpen, setAppsOpen] = useState(false);
  const [lastAiMessage, setLastAiMessage] = useState("");
  const [detectedEmotion, setDetectedEmotion] = useState<ReturnType<typeof detectEmotion> | undefined>(undefined);
  const [detectedLanguage, setDetectedLanguage] = useState<LangResult | undefined>(undefined);
  const [conversationContext, setConversationContext] = useState<string[]>([]);
  const [inlineSuggestions, setInlineSuggestions] = useState<string[]>([]);
  const chatboxRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false);

  const hud = (window as any).__jarvisAccent || "#00fff7";

  /* ── Voice recorder ── */
  const {
    state: recordingState,
    duration,
    audioLevel,
    startRecording,
    stopRecording,
    resetRecording,
  } = useVoiceRecorder();

  const isRecording = recordingState === "recording";

  const handleMicClick = useCallback(async () => {
    if (isTranscribing || thinking) return;

    if (isRecording) {
      // Stop and transcribe
      const blob = await stopRecording();
      if (blob.size === 0) { resetRecording(); return; }

      setIsTranscribing(true);
      try {
        const resp = await fetch("/api/voice-transcribe", {
          method: "POST",
          body: blob,
          headers: { "Content-Type": "audio/webm" },
        });
        if (resp.ok) {
          const data = await resp.json();
          const transcript: string = data.transcript?.trim();
          if (transcript) {
            setInput(transcript);
            // Auto-send after short delay so user sees it
            setTimeout(() => {
              sendMessage(transcript);
            }, 200);
          }
        }
      } catch (err) {
        console.error("Transcription error:", err);
      } finally {
        setIsTranscribing(false);
        resetRecording();
      }
    } else {
      // Start recording
      await startRecording();
    }
  }, [isRecording, isTranscribing, thinking, startRecording, stopRecording, resetRecording]);

  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  useEffect(() => { const t = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(t); }, []);

  useEffect(() => {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=20.5937&longitude=78.9629&current_weather=true")
      .then(r => r.json()).then(d => setWeather(d.current_weather)).catch(() => {});
  }, []);

  useEffect(() => {
    if (chatboxRef.current) chatboxRef.current.scrollTop = chatboxRef.current.scrollHeight;
  }, [messages, thinking]);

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

    // ── OpenClaw voice command interception ───────────────────
    const lower = text.trim().toLowerCase();
    const openClawTriggers = [
      "open claw",
      "rishi activate system",
      "rishi start ai mode",
      "rishi open control center",
    ];
    if (!media && openClawTriggers.some(trigger => lower.includes(trigger))) {
      const reply = "OpenClaw mode activated. Rishi AI system online. Awaiting commands.";
      setMessages(prev => [
        ...prev,
        { role: "user", text: text.trim() },
        { role: "ai", text: reply },
      ]);
      setInput("");
      speak(reply);
      setTimeout(() => window.dispatchEvent(new CustomEvent("openclaw-activate")), 800);
      sendingRef.current = false;
      return;
    }

    // ── RishiCommandEngine: WiFi · Bluetooth · Flashlight · Music · Search · App ──
    // Mirrors Android RishiCommandEngine.execute() — handles all device/system commands
    if (!media) {
      const engineResult = await executeCommand(text.trim());
      if (engineResult) {
        setMessages(prev => [
          ...prev,
          { role: "user", text: text.trim() },
          { role: "ai", text: engineResult.message },
        ]);
        setInput("");
        speak(engineResult.speak);
        sendingRef.current = false;
        return;
      }
    }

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
              if (d.error) throw new Error(d.error);
            } catch (parseErr: any) {
              if (parseErr?.message && !parseErr.message.includes("JSON")) throw parseErr;
            }
          }
        }
        if (buffer.startsWith("data: ")) {
          try {
            const d = JSON.parse(buffer.slice(6));
            if (d.content) aiResponse += d.content;
            if (d.sources?.length) sources = d.sources;
            if (d.error) throw new Error(d.error);
          } catch {}
        }
      }

      let finalReply = aiResponse.trim() || `${AI_NAME} is ready. How may I assist you?`;

      // ── Auto-parse AI tags ──────────────────────────────
      const memMatches = [...finalReply.matchAll(/\[MEMORY:([^=\]]+)=([^\]]+)\]/g)];
      for (const m of memMatches) {
        fetch("/api/memories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: m[1].trim(), value: m[2].trim() }) }).catch(() => {});
      }
      const remMatches = [...finalReply.matchAll(/\[REMINDER:([^\]]+)\]/g)];
      for (const r of remMatches) {
        fetch("/api/reminders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: r[1].trim() }) }).catch(() => {});
      }

      // ── Auto-open Apps ──────────────────────────────────
      const { apps: autoOpenApps } = extractOpenTags(finalReply);
      if (autoOpenApps.length > 0) {
        // Automatically open the first app/url if it's a new AI response
        const appUrl = getLaunchUrl(autoOpenApps[0]);
        setTimeout(() => {
          window.open(appUrl, "_blank", "noopener,noreferrer");
          
          // Track recently opened app
          const recent = JSON.parse(localStorage.getItem("jarvis_recent_apps") || "[]");
          const updated = [autoOpenApps[0].name, ...recent.filter((n: string) => n !== autoOpenApps[0].name)].slice(0, 8);
          localStorage.setItem("jarvis_recent_apps", JSON.stringify(updated));
        }, 800);
      }

      finalReply = finalReply.replace(/\[(MEMORY|REMINDER|OPEN):[^\]]+\]/g, "").trim();

      setLastAiMessage(finalReply);
      setMessages(prev => [...prev, { role: "ai", text: finalReply, sources }]);
      speak(finalReply.slice(0, 280));

      // ── Emotion & language from user message ─────────────
      const emotion = detectEmotion(text);
      setDetectedEmotion(emotion);
      const lang = detectLanguage(text);
      setDetectedLanguage(lang);

      // ── Context tracking ─────────────────────────────────
      const topicSnippet = text.slice(0, 60) + (text.length > 60 ? "..." : "");
      setConversationContext(prev => [...prev, topicSnippet].slice(-8));

      // ── Inline suggestions (non-blocking) ────────────────
      fetch("/api/suggestions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ context: finalReply.slice(0, 400) }) })
        .then(r => r.json()).then(d => setInlineSuggestions(d.suggestions || [])).catch(() => {});
    } catch (err: any) {
      console.error("sendMessage error:", err);
      setMessages(prev => [...prev, { role: "ai", text: `⚠ ${AI_NAME} CORE: ${err?.message || "Connection error. Please retry."}` }]);
    } finally {
      setThinking(false);
      sendingRef.current = false;
    }
  }, [conversationId, persona, aiModel, speak]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMediaPreview({ url, name: file.name, type: file.type.startsWith("image/") ? "image" : "file" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const pad = (n: number) => String(n).padStart(2, "0");
  const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="relative flex flex-col overflow-hidden"
      style={{ background: "#020a0a", fontFamily: "'Orbitron', monospace", color: hud, height: "100%", maxHeight: "100%" }}>

      {/* ── Boot screen ── */}
      <AnimatePresence>
        {booting && <BootScreen key="boot" onDone={handleBootDone} accent={hud} />}
      </AnimatePresence>

      {/* ── HUD panels ── */}
      <div className={`flex ${isMobile ? "gap-1.5 px-2 pt-2 pb-0.5" : "gap-2 px-3 pt-3 pb-1"} flex-shrink-0`}>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className={`flex-1 rounded-xl ${isMobile ? "p-2" : "p-3"} border min-w-0`}
          style={{ background: "rgba(0,255,247,0.05)", borderColor: hud, boxShadow: `0 0 10px ${hud}44, inset 0 0 6px ${hud}11` }}>
          <div className="text-[8px] opacity-50 tracking-widest mb-0.5">SYSTEM</div>
          <div className={`${isMobile ? "text-xs" : "text-sm"} font-bold tabular-nums`} style={{ textShadow: `0 0 10px ${hud}` }}>{pad(clock.getHours())}:{pad(clock.getMinutes())}:{pad(clock.getSeconds())}</div>
          <div className="text-[8px] opacity-40 mt-0.5">IND TIME</div>
          <div className={`${isMobile ? "text-[9px]" : "text-[10px]"} mt-0.5`}>AI: <span style={{ color: "#00ff44" }}>ONLINE</span></div>
          <div className="text-[8px] opacity-40 mt-0.5">🌐 EN</div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className={`flex-1 rounded-xl ${isMobile ? "p-2" : "p-3"} border min-w-0`}
          style={{ background: "rgba(0,255,247,0.05)", borderColor: hud, boxShadow: `0 0 10px ${hud}44, inset 0 0 6px ${hud}11` }}>
          <div className="text-[8px] opacity-50 tracking-widest mb-0.5">WTH (LIVE)</div>
          {weather ? (<>
            <div className="flex items-center gap-1">
              <span className={isMobile ? "text-sm" : "text-base"}>{weatherIcon(weather.weathercode)}</span>
              <span className={`${isMobile ? "text-xs" : "text-sm"} font-bold`} style={{ textShadow: `0 0 10px ${hud}` }}>{weather.temperature}°C</span>
            </div>
            <div className="text-[8px] opacity-60 mt-0.5">{weatherDesc(weather.weathercode)}</div>
            <div className="text-[8px] opacity-40 mt-0.5">💨 {weather.windspeed} km/h</div>
          </>) : (
            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }}>
              <div className="text-[9px] opacity-50 mt-1">SCANNING...</div>
            </motion.div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className={`flex-1 rounded-xl ${isMobile ? "p-2" : "p-3"} border min-w-0`}
          style={{ background: "rgba(0,255,247,0.05)", borderColor: hud, boxShadow: `0 0 10px ${hud}44, inset 0 0 6px ${hud}11` }}>
          <div className="text-[8px] opacity-50 tracking-widest mb-0.5">PERSONA</div>
          {PERSONAS.slice(0, 3).map(p => (
            <div key={p} onClick={() => setPersona(p)}
              className="flex items-center justify-between cursor-pointer px-1 py-0.5 rounded"
              style={{ fontSize: isMobile ? 9 : 10, color: persona === p ? hud : `${hud}55`, fontWeight: persona === p ? 700 : 400, background: persona === p ? `${hud}15` : "transparent" }}>
              {p}{persona === p && <span style={{ fontSize: 7 }}>◀</span>}
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── Feature indicators bar ── */}
      {(detectedEmotion || detectedLanguage) && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 px-3 pb-0.5 flex-shrink-0">
          {detectedEmotion && detectedEmotion.emotion !== "neutral" && (
            <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-bold"
              style={{ background: `${detectedEmotion.color}15`, border: `1px solid ${detectedEmotion.color}35`, color: detectedEmotion.color }}>
              <span>{detectedEmotion.emoji}</span> {detectedEmotion.emotion.toUpperCase()}
            </motion.div>
          )}
          {detectedLanguage && detectedLanguage.code !== "en" && (
            <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-bold"
              style={{ background: "#60a5fa15", border: "1px solid #60a5fa35", color: "#60a5fa" }}>
              <span>{detectedLanguage.flag}</span> {detectedLanguage.name.toUpperCase()}
            </motion.div>
          )}
        </motion.div>
      )}

      {/* ── AI model selector ── */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className={`flex items-center gap-1.5 ${isMobile ? "px-2 pb-1.5" : "px-3 pb-2"}`}>
        <span className="text-[8px] opacity-40 tracking-widest flex-shrink-0">MODEL:</span>
        <div className="flex gap-1 flex-1 min-w-0">
          {AI_MODELS.map(m => (
            <button key={m.id} onClick={() => setAiModel(m.id)}
              className={`flex items-center gap-1 ${isMobile ? "px-2 py-1 text-[8px]" : "px-2.5 py-1.5 text-[10px]"} rounded-lg font-bold tracking-wide transition-all flex-1 justify-center`}
              style={{ background: aiModel === m.id ? `${m.color}25` : "rgba(255,255,255,0.04)", border: `1px solid ${aiModel === m.id ? m.color : "rgba(255,255,255,0.1)"}`, color: aiModel === m.id ? m.color : "rgba(255,255,255,0.35)", boxShadow: aiModel === m.id ? `0 0 10px ${m.color}44` : "none" }}>
              {aiModel === m.id && <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ width: 5, height: 5, borderRadius: "50%", background: m.color, display: "inline-block", flexShrink: 0 }} />}
              {m.badge}
            </button>
          ))}
        </div>
        <div className="flex-shrink-0 flex items-center gap-1">
          <motion.button onClick={() => setAppsOpen(true)} whileTap={{ scale: 0.92 }}
            data-testid="button-open-apps"
            className={`flex items-center gap-0.5 ${isMobile ? "px-1.5 py-1" : "px-2.5 py-1"} rounded-lg text-[8px] font-bold tracking-wide transition-all`}
            style={{ background: `${hud}15`, border: `1px solid ${hud}35`, color: hud, boxShadow: `0 0 10px ${hud}20` }}>
            <LayoutGrid size={9} /> {!isMobile && "APPS"}
          </motion.button>
          <motion.button onClick={() => setDashboardOpen(true)} whileTap={{ scale: 0.92 }}
            className={`flex items-center gap-0.5 ${isMobile ? "px-1.5 py-1" : "px-2.5 py-1"} rounded-lg text-[8px] font-bold tracking-wide transition-all`}
            style={{ background: `${hud}15`, border: `1px solid ${hud}35`, color: hud, boxShadow: `0 0 10px ${hud}20` }}>
            <LayoutDashboard size={9} /> {!isMobile && "HUD"}
          </motion.button>
        </div>
      </motion.div>

      {/* ── Glowing orb ── */}
      <div className="flex justify-center flex-shrink-0 pb-1">
        <GlowingOrb
          listening={isRecording}
          thinking={thinking}
          accent={hud}
          containerSize={isMobile ? 130 : 160}
          orbSize={isMobile ? 72 : 88}
        />
      </div>

      {/* ── Chat box ── */}
      <div ref={chatboxRef}
        className={`flex-1 ${isMobile ? "mx-2 mb-1.5" : "mx-3 mb-2"} rounded-xl border overflow-y-auto custom-scrollbar ${isMobile ? "p-2 space-y-2" : "p-3 space-y-3"}`}
        style={{ background: "rgba(0,255,247,0.02)", borderColor: `${hud}44`, boxShadow: `0 0 10px ${hud}22`, minHeight: 0 }}>

        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-full py-8 text-center"
            style={{ color: `${hud}55`, letterSpacing: 2 }}>
            <div className="text-[11px] font-bold leading-relaxed" style={{ textShadow: `0 0 12px ${hud}44` }}>
              {AI_NAME.toUpperCase()} SYSTEMS FULLY OPERATIONAL
            </div>
            <div className="text-[11px] mt-1" style={{ opacity: 0.7 }}>
              HOW MAY I ASSIST YOU TODAY?
            </div>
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

        <AnimatePresence>
          {thinking && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl self-start"
              style={{
                background: `rgba(0,255,247,0.05)`,
                backdropFilter: "blur(20px) saturate(160%)",
                WebkitBackdropFilter: "blur(20px) saturate(160%)",
                border: `1px solid ${hud}28`,
                boxShadow: `0 0 16px ${hud}14, inset 0 1px 0 rgba(255,255,255,0.1)`,
              }}
            >
              <span style={{ fontSize: 7, color: `${hud}55`, fontFamily: "'Orbitron', monospace", letterSpacing: 2 }}>SYS</span>
              <span style={{ fontSize: 10, color: `${hud}99`, fontFamily: "'Orbitron', monospace", letterSpacing: 1 }}>{AI_NAME} PROCESSING</span>
              <div className="flex items-center gap-1">
                {[0, 1, 2].map(i => (
                  <motion.span key={i}
                    style={{ width: 5, height: 5, borderRadius: "50%", background: hud, display: "inline-block", boxShadow: `0 0 6px ${hud}` }}
                    animate={{ opacity: [0.15, 1, 0.15], scale: [0.7, 1.1, 0.7], y: [0, -3, 0] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.22, ease: "easeInOut" }}
                  />
                ))}
              </div>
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

      {/* ── Voice waveform strip (shown while recording / transcribing) ── */}
      <AnimatePresence>
        {(isRecording || isTranscribing) && (
          <motion.div
            key="wavestrip"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-3 mb-1 overflow-hidden"
          >
            <div
              className="flex items-center gap-3 px-3 py-2 rounded-xl"
              style={{ background: isTranscribing ? `rgba(168,85,247,0.1)` : "rgba(255,68,68,0.08)", border: `1px solid ${isTranscribing ? "rgba(168,85,247,0.4)" : "rgba(255,68,68,0.35)"}` }}
            >
              {isTranscribing ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ border: "2px solid rgba(168,85,247,0.3)", borderTopColor: "#a855f7" }}
                  />
                  <span className="text-[9px] tracking-widest" style={{ color: "#a855f7" }}>TRANSCRIBING AUDIO...</span>
                </>
              ) : (
                <>
                  <motion.div
                    animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: "#ff4444", boxShadow: "0 0 6px #ff4444" }}
                  />
                  <div className="flex-1">
                    <WaveformVisualizer audioLevel={audioLevel} isRecording={isRecording} />
                  </div>
                  <span className="text-[9px] font-mono flex-shrink-0" style={{ color: "#ff6666" }}>
                    {formatDuration(duration)}
                  </span>
                  <span className="text-[8px] opacity-50 tracking-widest flex-shrink-0">TAP ■ TO SEND</span>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Inline suggestions strip ── */}
      <AnimatePresence>
        {inlineSuggestions.length > 0 && !thinking && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
            className="mx-3 mb-1 flex gap-1.5 overflow-x-auto custom-scrollbar flex-shrink-0 pb-0.5">
            <Sparkles size={9} style={{ color: hud, flexShrink: 0, marginTop: 4 }} />
            {inlineSuggestions.map((s, i) => (
              <motion.button key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}
                onClick={() => sendMessage(s)}
                className="flex-shrink-0 px-2.5 py-1 rounded-full text-[8px] font-semibold tracking-wide transition-all hover:brightness-125 whitespace-nowrap"
                style={{ background: `${hud}0c`, border: `1px solid ${hud}25`, color: `${hud}aa` }}>
                {s}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input bar ── */}
      <div className={`flex gap-1.5 ${isMobile ? "px-2 pb-2.5" : "px-3 pb-3"} flex-shrink-0`}>

        {/* Mic button — click to start, click again to stop & transcribe */}
        <motion.button
          onClick={handleMicClick}
          disabled={isTranscribing || thinking}
          whileTap={{ scale: 0.92 }}
          className={`${isMobile ? "p-2" : "p-2.5"} rounded-xl border transition-all flex-shrink-0 relative`}
          style={{
            background: isRecording ? "rgba(255,68,68,0.2)" : `${hud}15`,
            borderColor: isRecording ? "#ff4444" : hud,
            color: isRecording ? "#ff4444" : hud,
            boxShadow: isRecording ? "0 0 16px rgba(255,68,68,0.5)" : `0 0 10px ${hud}44`,
          }}
          title={isRecording ? "Stop recording" : "Start voice input"}
        >
          {isRecording ? (
            <Square size={18} className="fill-current" />
          ) : isTranscribing ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-[18px] h-[18px] rounded-full"
              style={{ border: `2px solid ${hud}44`, borderTopColor: hud }}
            />
          ) : (
            <Mic size={18} />
          )}

          {/* Live green dot when idle */}
          {!isRecording && !isTranscribing && (
            <motion.span
              animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
              style={{ background: "#00ff44" }}
            />
          )}

          {/* Red pulsing ring when recording */}
          {isRecording && (
            <motion.span
              animate={{ scale: [1, 1.6, 1], opacity: [0.8, 0, 0.8] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="absolute inset-0 rounded-xl"
              style={{ border: "2px solid #ff4444", pointerEvents: "none" }}
            />
          )}
        </motion.button>

        {/* File attach */}
        <button onClick={() => fileInputRef.current?.click()}
          className={`${isMobile ? "p-2" : "p-2.5"} rounded-xl border transition-all flex-shrink-0`}
          style={{ background: `${hud}11`, borderColor: `${hud}55`, color: `${hud}88` }}>
          <Image size={isMobile ? 16 : 18} />
        </button>
        <input ref={fileInputRef} type="file" accept="image/*,video/*,.pdf,.txt,.doc,.docx" className="hidden" onChange={handleFileSelect} />

        {/* Text input — hides when recording and shows waveform instead */}
        {!isRecording && !isTranscribing ? (
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input, mediaPreview || undefined); } }}
            placeholder={`Message ${AI_NAME}...`}
            disabled={thinking}
            className={`flex-1 ${isMobile ? "px-2 py-2 text-[11px]" : "px-3 py-2.5 text-[12px]"} rounded-xl border outline-none min-w-0`}
            style={{ background: "#001919", borderColor: hud, color: hud, fontFamily: "'Orbitron', monospace", boxShadow: `inset 0 0 8px ${hud}11`, caretColor: hud }}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center rounded-xl border text-[8px] tracking-widest"
            style={{ background: "#001919", borderColor: isTranscribing ? "rgba(168,85,247,0.5)" : "rgba(255,68,68,0.5)", color: isTranscribing ? "#a855f7" : "#ff6666" }}>
            {isTranscribing ? "PROCESSING..." : "VOICE ACTIVE"}
          </div>
        )}

        {/* Send */}
        <button onClick={() => sendMessage(input, mediaPreview || undefined)}
          disabled={thinking || isRecording || isTranscribing || (!input.trim() && !mediaPreview)}
          className={`${isMobile ? "p-2" : "p-2.5"} rounded-xl border transition-all flex-shrink-0`}
          style={{ background: thinking ? `${hud}08` : `${hud}22`, borderColor: hud, color: hud, boxShadow: `0 0 6px ${hud}33` }}>
          {thinking
            ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}><Search size={isMobile ? 16 : 18} /></motion.div>
            : <Send size={isMobile ? 16 : 18} />}
        </button>

        {/* TTS toggle */}
        <button onClick={() => { if (ttsEnabled) stopAudio(); setTtsEnabled(!ttsEnabled); }}
          className={`${isMobile ? "p-2" : "p-2.5"} rounded-xl border transition-all flex-shrink-0`}
          style={{ background: `${hud}11`, borderColor: ttsEnabled ? hud : `${hud}33`, color: ttsEnabled ? hud : `${hud}33` }}>
          {ttsEnabled ? <Volume2 size={isMobile ? 16 : 18} /> : <VolumeX size={isMobile ? 16 : 18} />}
        </button>
      </div>

      {/* ── JARVIS Dashboard panel ── */}
      <JarvisDashboard
        accent={hud}
        isOpen={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
        lastAiMessage={lastAiMessage}
        detectedLanguage={detectedLanguage}
        detectedEmotion={detectedEmotion}
        conversationContext={conversationContext}
      />

      {/* ── Apps Grid panel ── */}
      <AppsGrid
        accent={hud}
        isOpen={appsOpen}
        onClose={() => setAppsOpen(false)}
      />
    </div>
  );
}
