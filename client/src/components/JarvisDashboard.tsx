import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic, Brain, Layers, Wrench, Search, Bell, FolderOpen, Globe, Puzzle,
  Heart, Cpu, Code2, Eye, BookOpen, Activity, Languages, Cloud, Zap,
  Monitor, Bot, LayoutDashboard, X, Plus, Trash2, Check, ChevronRight,
  RefreshCw, Database, Sparkles, Clock, AlertCircle, Smartphone, ExternalLink,
} from "lucide-react";
import { type Memory, type Reminder, type Knowledge } from "@shared/schema";
import { resolveApp, getLaunchUrl } from "@/lib/urlResolver";

function RecentAppsSection({ accent }: { accent: string }) {
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    const load = () => {
      const data = JSON.parse(localStorage.getItem("jarvis_recent_apps") || "[]");
      setRecent(data);
    };
    load();
    window.addEventListener("storage", load);
    // Custom event for same-window updates
    window.addEventListener("jarvis_recent_apps_update", load);
    return () => {
      window.removeEventListener("storage", load);
      window.removeEventListener("jarvis_recent_apps_update", load);
    };
  }, []);

  if (recent.length === 0) return null;

  return (
    <div className="rounded-xl p-3 mb-3" style={{
      background: "rgba(0,255,247,0.04)",
      backdropFilter: "blur(20px)",
      border: "1px solid rgba(0,255,247,0.15)",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)",
    }}>
      <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>RECENT APPS</div>
      <div className="grid grid-cols-2 gap-2">
        {recent.map((name, i) => {
          const app = resolveApp(name);
          if (!app) return null;
          return (
            <a key={i} href={getLaunchUrl(app)} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 p-1.5 rounded-lg transition-all hover:scale-105"
              style={{ background: `${app.color}15`, border: `1px solid ${app.color}35`, color: app.color === "#000000" ? "#fff" : app.color }}>
              <span className="text-sm">{app.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-[9px] font-bold truncate">{app.name}</div>
              </div>
              <ExternalLink size={8} className="opacity-40" />
            </a>
          );
        })}
      </div>
    </div>
  );
}

interface Props {
  accent: string;
  isOpen: boolean;
  onClose: () => void;
  lastAiMessage?: string;
  detectedLanguage?: { code: string; name: string; flag: string };
  detectedEmotion?: { emotion: string; emoji: string; color: string };
  conversationContext?: string[];
}

type Tab = "system" | "memory" | "tasks" | "insights";

const FEATURES = [
  { id: 1,  name: "Voice Engine",       icon: Mic,           active: true,  color: "#00fff7" },
  { id: 2,  name: "Long-term Memory",   icon: Brain,         active: true,  color: "#a855f7" },
  { id: 3,  name: "Context Awareness",  icon: Layers,        active: true,  color: "#6366f1" },
  { id: 4,  name: "Tool Execution",     icon: Wrench,        active: true,  color: "#f59e0b" },
  { id: 5,  name: "Internet Search",    icon: Search,        active: true,  color: "#3b82f6" },
  { id: 6,  name: "Task Manager",       icon: Bell,          active: true,  color: "#22c55e" },
  { id: 7,  name: "Automation Hooks",   icon: Zap,           active: true,  color: "#eab308" },
  { id: 8,  name: "Personality Layer",  icon: Heart,         active: true,  color: "#ec4899" },
  { id: 9,  name: "Notifications",      icon: Bell,          active: true,  color: "#f97316" },
  { id: 10, name: "File Manager",       icon: FolderOpen,    active: true,  color: "#8b5cf6" },
  { id: 11, name: "Translation",        icon: Globe,         active: true,  color: "#14b8a6" },
  { id: 12, name: "Plugin System",      icon: Puzzle,        active: true,  color: "#84cc16" },
  { id: 13, name: "Emotion Detection",  icon: Heart,         active: true,  color: "#f43f5e" },
  { id: 14, name: "Decision Engine",    icon: Cpu,           active: true,  color: "#06b6d4" },
  { id: 15, name: "Coding Assistant",   icon: Code2,         active: true,  color: "#f59e0b" },
  { id: 16, name: "Vision Analysis",    icon: Eye,           active: true,  color: "#a78bfa" },
  { id: 17, name: "Knowledge Base",     icon: BookOpen,      active: true,  color: "#34d399" },
  { id: 18, name: "Context Tracking",   icon: Activity,      active: true,  color: "#fb923c" },
  { id: 19, name: "Multi-Language",     icon: Languages,     active: true,  color: "#60a5fa" },
  { id: 20, name: "Cloud Sync",         icon: Cloud,         active: false, color: "#94a3b8" },
  { id: 21, name: "AI Suggestions",     icon: Sparkles,      active: true,  color: "#fbbf24" },
  { id: 22, name: "Screen Automation",  icon: Monitor,       active: false, color: "#94a3b8" },
  { id: 23, name: "System Monitor",     icon: Activity,      active: true,  color: "#10b981" },
  { id: 24, name: "Autonomous Loop",    icon: Bot,           active: true,  color: "#818cf8" },
  { id: 25, name: "Dashboard UI",       icon: LayoutDashboard, active: true, color: "#00fff7" },
];

function GlassCard({ children, className = "", style = {} }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`rounded-xl p-3 ${className}`} style={{
      background: "rgba(0,255,247,0.04)",
      backdropFilter: "blur(20px)",
      border: "1px solid rgba(0,255,247,0.15)",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)",
      ...style,
    }}>
      {children}
    </div>
  );
}

export function JarvisDashboard({ accent, isOpen, onClose, lastAiMessage = "", detectedLanguage, detectedEmotion, conversationContext = [] }: Props) {
  const [tab, setTab] = useState<Tab>("system");
  const [memories, setMemories] = useState<Memory[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [knowledgeItems, setKnowledgeItems] = useState<Knowledge[]>([]);
  const [sysStatus, setSysStatus] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [newMemKey, setNewMemKey] = useState("");
  const [newMemVal, setNewMemVal] = useState("");
  const [newTask, setNewTask] = useState("");
  const [newTaskDue, setNewTaskDue] = useState("");
  const [newKnowledgeTopic, setNewKnowledgeTopic] = useState("");
  const [newKnowledgeContent, setNewKnowledgeContent] = useState("");
  const [translateText, setTranslateText] = useState("");
  const [translateTarget, setTranslateTarget] = useState("Spanish");
  const [translated, setTranslated] = useState("");
  const [translating, setTranslating] = useState(false);
  const [notifications, setNotifications] = useState<{ id: number; msg: string; type: string; time: string }[]>([]);

  const addNotification = useCallback((msg: string, type = "info") => {
    const n = { id: Date.now(), msg, type, time: new Date().toLocaleTimeString() };
    setNotifications(prev => [n, ...prev].slice(0, 10));
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("JARVIS", { body: msg, icon: "/favicon.ico" });
    }
  }, []);

  const loadAll = useCallback(async () => {
    const [mems, rems, know, status] = await Promise.all([
      fetch("/api/memories").then(r => r.json()).catch(() => []),
      fetch("/api/reminders").then(r => r.json()).catch(() => []),
      fetch("/api/knowledge").then(r => r.json()).catch(() => []),
      fetch("/api/system-status").then(r => r.json()).catch(() => null),
    ]);
    setMemories(mems);
    setReminders(rems);
    setKnowledgeItems(know);
    setSysStatus(status);
  }, []);

  useEffect(() => { if (isOpen) loadAll(); }, [isOpen, loadAll]);

  useEffect(() => {
    if (!isOpen || tab !== "insights" || !lastAiMessage || loadingSuggestions) return;
    setLoadingSuggestions(true);
    fetch("/api/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ context: lastAiMessage }),
    }).then(r => r.json()).then(d => setSuggestions(d.suggestions || [])).catch(() => {}).finally(() => setLoadingSuggestions(false));
  }, [isOpen, tab, lastAiMessage]);

  useEffect(() => {
    if (!isOpen) return;
    const id = setInterval(() => {
      const msgs = [
        "Neural networks synchronized", "Context memory updated",
        "Predictive engine cycled", "Knowledge base indexed",
      ];
      addNotification(msgs[Math.floor(Math.random() * msgs.length)], "system");
    }, 30000);
    return () => clearInterval(id);
  }, [isOpen, addNotification]);

  const saveMemory = async () => {
    if (!newMemKey.trim() || !newMemVal.trim()) return;
    await fetch("/api/memories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: newMemKey, value: newMemVal }) });
    setNewMemKey(""); setNewMemVal("");
    addNotification(`Memory saved: "${newMemKey}"`);
    loadAll();
  };

  const deleteMemory = async (id: number) => {
    await fetch(`/api/memories/${id}`, { method: "DELETE" });
    addNotification("Memory deleted");
    loadAll();
  };

  const addReminder = async () => {
    if (!newTask.trim()) return;
    await fetch("/api/reminders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: newTask, dueAt: newTaskDue || null }) });
    setNewTask(""); setNewTaskDue("");
    addNotification(`Reminder set: "${newTask}"`);
    loadAll();
  };

  const toggleReminder = async (id: number, done: boolean) => {
    await fetch(`/api/reminders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ done: !done }) });
    loadAll();
  };

  const deleteReminder = async (id: number) => {
    await fetch(`/api/reminders/${id}`, { method: "DELETE" });
    addNotification("Reminder removed");
    loadAll();
  };

  const addKnowledge = async () => {
    if (!newKnowledgeTopic.trim() || !newKnowledgeContent.trim()) return;
    await fetch("/api/knowledge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: newKnowledgeTopic, content: newKnowledgeContent }) });
    setNewKnowledgeTopic(""); setNewKnowledgeContent("");
    addNotification(`Knowledge added: "${newKnowledgeTopic}"`);
    loadAll();
  };

  const doTranslate = async () => {
    if (!translateText.trim()) return;
    setTranslating(true);
    const r = await fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: translateText, targetLang: translateTarget }) });
    const d = await r.json();
    setTranslated(d.translated || "");
    setTranslating(false);
  };

  const requestNotifPermission = () => {
    if ("Notification" in window) Notification.requestPermission();
  };

  const activeCount = FEATURES.filter(f => f.active).length;

  const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "system",   label: "SYSTEM",   icon: Cpu },
    { id: "memory",   label: "MEMORY",   icon: Brain },
    { id: "tasks",    label: "TASKS",    icon: Bell },
    { id: "insights", label: "INSIGHTS", icon: Sparkles },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div className="absolute inset-0 z-40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }} />
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="absolute top-0 right-0 bottom-0 z-50 flex flex-col overflow-hidden"
            style={{
              width: "min(340px, 90vw)",
              background: "rgba(2,10,10,0.92)",
              backdropFilter: "blur(40px) saturate(180%)",
              borderLeft: `1px solid ${accent}25`,
              boxShadow: `-8px 0 40px rgba(0,0,0,0.6), inset 1px 0 0 rgba(255,255,255,0.05)`,
              fontFamily: "'Orbitron', monospace",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 flex-shrink-0" style={{ borderBottom: `1px solid ${accent}20` }}>
              <div className="flex items-center gap-2">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: `${accent}20`, border: `1px solid ${accent}40` }}>
                  <LayoutDashboard size={12} style={{ color: accent }} />
                </motion.div>
                <span className="text-[11px] font-bold tracking-[0.2em]" style={{ color: accent }}>JARVIS DASHBOARD</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] px-2 py-0.5 rounded-full" style={{ background: "#22c55e20", border: "1px solid #22c55e44", color: "#22c55e" }}>
                  {activeCount}/25 ONLINE
                </span>
                <button onClick={onClose} className="p-1 rounded-lg transition-all hover:opacity-70" style={{ color: `${accent}88` }}><X size={14} /></button>
              </div>
            </div>

            {/* Tab bar */}
            <div className="flex gap-1 px-3 py-2 flex-shrink-0" style={{ borderBottom: `1px solid ${accent}15` }}>
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[8px] font-bold tracking-wider transition-all"
                  style={{
                    background: tab === t.id ? `${accent}18` : "transparent",
                    border: `1px solid ${tab === t.id ? `${accent}40` : "transparent"}`,
                    color: tab === t.id ? accent : `${accent}50`,
                  }}>
                  <t.icon size={9} />
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar px-3 py-3 space-y-3">

              {/* ── SYSTEM TAB ─────────────────────────────── */}
              {tab === "system" && (
                <>
                  {/* System Status */}
                  {sysStatus && (
                    <GlassCard>
                      <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>SERVER STATUS</div>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { label: "UPTIME", val: `${Math.floor(sysStatus.uptime / 60)}m ${sysStatus.uptime % 60}s` },
                          { label: "RAM", val: `${sysStatus.memoryMB}/${sysStatus.memoryTotalMB}MB` },
                          { label: "NODE", val: sysStatus.nodeVersion },
                          { label: "STATUS", val: "NOMINAL" },
                        ].map(s => (
                          <div key={s.label} className="text-center py-1.5 rounded-lg" style={{ background: `${accent}08` }}>
                            <div className="text-[7px]" style={{ color: `${accent}55` }}>{s.label}</div>
                            <div className="text-[10px] font-bold" style={{ color: accent }}>{s.val}</div>
                          </div>
                        ))}
                      </div>
                    </GlassCard>
                  )}

                  {/* 25 Features Grid */}
                  <GlassCard>
                    <div className="text-[8px] tracking-widest mb-2.5" style={{ color: `${accent}66` }}>25 FEATURE STATUS</div>
                    <div className="grid grid-cols-1 gap-1">
                      {FEATURES.map((f, i) => (
                        <motion.div key={f.id}
                          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.025 }}
                          className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
                          style={{ background: f.active ? `${f.color}0c` : "rgba(255,255,255,0.03)" }}>
                          <f.icon size={10} style={{ color: f.active ? f.color : "#444", flexShrink: 0 }} />
                          <span className="flex-1 text-[9px] font-medium" style={{ color: f.active ? "rgba(255,255,255,0.7)" : "#444" }}>
                            {String(f.id).padStart(2, "0")}. {f.name}
                          </span>
                          <motion.div className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ background: f.active ? f.color : "#333", boxShadow: f.active ? `0 0 4px ${f.color}` : "none" }}
                            animate={f.active ? { opacity: [0.6, 1, 0.6] } : {}}
                            transition={{ duration: 1.5 + i * 0.1, repeat: Infinity }}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </GlassCard>

                  {/* Notifications */}
                  <GlassCard>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[8px] tracking-widest" style={{ color: `${accent}66` }}>NOTIFICATIONS</span>
                      <button onClick={requestNotifPermission} className="text-[7px] px-2 py-0.5 rounded-full transition-all" style={{ background: `${accent}18`, border: `1px solid ${accent}30`, color: accent }}>
                        ENABLE
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <div className="text-[9px] text-center py-2" style={{ color: `${accent}44` }}>No notifications</div>
                    ) : (
                      <div className="space-y-1 max-h-32 overflow-y-auto custom-scrollbar">
                        {notifications.map(n => (
                          <div key={n.id} className="flex items-start gap-1.5 text-[9px]">
                            <AlertCircle size={8} style={{ color: accent, flexShrink: 0, marginTop: 1 }} />
                            <span style={{ color: "rgba(255,255,255,0.6)" }}>{n.msg}</span>
                            <span className="ml-auto text-[7px] flex-shrink-0" style={{ color: `${accent}44` }}>{n.time}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </GlassCard>
                </>
              )}

              {/* ── MEMORY TAB ─────────────────────────────── */}
              {tab === "memory" && (
                <>
                  {/* Save memory */}
                  <GlassCard>
                    <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>SAVE MEMORY</div>
                    <div className="space-y-2">
                      <input value={newMemKey} onChange={e => setNewMemKey(e.target.value)}
                        placeholder="Memory key (e.g. 'my name')"
                        className="w-full text-[10px] px-3 py-2 rounded-lg outline-none"
                        style={{ background: `${accent}0c`, border: `1px solid ${accent}25`, color: "rgba(255,255,255,0.8)", caretColor: accent }}
                      />
                      <textarea value={newMemVal} onChange={e => setNewMemVal(e.target.value)}
                        placeholder="Value to remember..."
                        rows={2}
                        className="w-full text-[10px] px-3 py-2 rounded-lg outline-none resize-none"
                        style={{ background: `${accent}0c`, border: `1px solid ${accent}25`, color: "rgba(255,255,255,0.8)", caretColor: accent }}
                      />
                      <button onClick={saveMemory} className="w-full py-2 rounded-lg text-[9px] font-bold tracking-wider transition-all hover:brightness-125"
                        style={{ background: `${accent}20`, border: `1px solid ${accent}40`, color: accent }}>
                        <Plus size={10} className="inline mr-1" />SAVE TO MEMORY
                      </button>
                    </div>
                  </GlassCard>

                  {/* Memories list */}
                  <GlassCard>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[8px] tracking-widest" style={{ color: `${accent}66` }}>STORED MEMORIES ({memories.length})</span>
                      <RefreshCw size={10} onClick={loadAll} className="cursor-pointer" style={{ color: `${accent}55` }} />
                    </div>
                    {memories.length === 0 ? (
                      <div className="text-[9px] text-center py-3" style={{ color: `${accent}44` }}>No memories stored yet</div>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                        {memories.map(m => (
                          <div key={m.id} className="flex items-start gap-2 p-2 rounded-lg" style={{ background: `${accent}08` }}>
                            <Brain size={9} style={{ color: accent, flexShrink: 0, marginTop: 2 }} />
                            <div className="flex-1 min-w-0">
                              <div className="text-[9px] font-bold" style={{ color: accent }}>{m.key}</div>
                              <div className="text-[9px] truncate" style={{ color: "rgba(255,255,255,0.5)" }}>{m.value}</div>
                            </div>
                            <button onClick={() => deleteMemory(m.id)} style={{ color: "#ef444488" }}>
                              <Trash2 size={9} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </GlassCard>

                  {/* Knowledge Base */}
                  <GlassCard>
                    <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>KNOWLEDGE BASE ({knowledgeItems.length})</div>
                    <div className="space-y-2">
                      <input value={newKnowledgeTopic} onChange={e => setNewKnowledgeTopic(e.target.value)}
                        placeholder="Topic"
                        className="w-full text-[10px] px-3 py-1.5 rounded-lg outline-none"
                        style={{ background: `${accent}0c`, border: `1px solid ${accent}25`, color: "rgba(255,255,255,0.8)", caretColor: accent }}
                      />
                      <textarea value={newKnowledgeContent} onChange={e => setNewKnowledgeContent(e.target.value)}
                        placeholder="Knowledge content..."
                        rows={2}
                        className="w-full text-[10px] px-3 py-1.5 rounded-lg outline-none resize-none"
                        style={{ background: `${accent}0c`, border: `1px solid ${accent}25`, color: "rgba(255,255,255,0.8)", caretColor: accent }}
                      />
                      <button onClick={addKnowledge} className="w-full py-1.5 rounded-lg text-[9px] font-bold tracking-wider transition-all hover:brightness-125"
                        style={{ background: `${accent}20`, border: `1px solid ${accent}40`, color: accent }}>
                        <Database size={9} className="inline mr-1" />ADD TO KNOWLEDGE BASE
                      </button>
                    </div>
                    {knowledgeItems.length > 0 && (
                      <div className="mt-2 space-y-1 max-h-36 overflow-y-auto custom-scrollbar">
                        {knowledgeItems.map(k => (
                          <div key={k.id} className="flex items-center gap-2 p-1.5 rounded-lg" style={{ background: `${accent}08` }}>
                            <BookOpen size={9} style={{ color: "#34d399", flexShrink: 0 }} />
                            <div className="flex-1 min-w-0">
                              <div className="text-[9px] font-bold" style={{ color: "#34d399" }}>{k.topic}</div>
                              <div className="text-[8px] truncate" style={{ color: "rgba(255,255,255,0.4)" }}>{k.content}</div>
                            </div>
                            <button onClick={() => fetch(`/api/knowledge/${k.id}`, { method: "DELETE" }).then(loadAll)} style={{ color: "#ef444488" }}>
                              <Trash2 size={9} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </GlassCard>

                  {/* Translation */}
                  <GlassCard>
                    <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>TRANSLATION ENGINE</div>
                    <div className="space-y-2">
                      <textarea value={translateText} onChange={e => setTranslateText(e.target.value)}
                        placeholder="Text to translate..."
                        rows={2}
                        className="w-full text-[10px] px-3 py-1.5 rounded-lg outline-none resize-none"
                        style={{ background: `${accent}0c`, border: `1px solid ${accent}25`, color: "rgba(255,255,255,0.8)", caretColor: accent }}
                      />
                      <select value={translateTarget} onChange={e => setTranslateTarget(e.target.value)}
                        className="w-full text-[10px] px-3 py-1.5 rounded-lg outline-none"
                        style={{ background: "#020a0a", border: `1px solid ${accent}25`, color: "rgba(255,255,255,0.7)" }}>
                        {["Spanish", "French", "German", "Japanese", "Chinese", "Arabic", "Hindi", "Portuguese", "Italian", "Korean"].map(l => (
                          <option key={l} value={l}>{l}</option>
                        ))}
                      </select>
                      <button onClick={doTranslate} disabled={translating}
                        className="w-full py-1.5 rounded-lg text-[9px] font-bold tracking-wider transition-all hover:brightness-125 disabled:opacity-50"
                        style={{ background: "#14b8a620", border: "1px solid #14b8a640", color: "#14b8a6" }}>
                        {translating ? "TRANSLATING..." : <><Globe size={9} className="inline mr-1" />TRANSLATE</>}
                      </button>
                      {translated && (
                        <div className="p-2.5 rounded-lg text-[10px] leading-relaxed" style={{ background: "#14b8a60c", border: "1px solid #14b8a620", color: "rgba(255,255,255,0.8)" }}>
                          {translated}
                        </div>
                      )}
                    </div>
                  </GlassCard>
                </>
              )}

              {/* ── TASKS TAB ──────────────────────────────── */}
              {tab === "tasks" && (
                <>
                  <GlassCard>
                    <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>ADD REMINDER</div>
                    <div className="space-y-2">
                      <input value={newTask} onChange={e => setNewTask(e.target.value)}
                        placeholder="Task description..."
                        className="w-full text-[10px] px-3 py-2 rounded-lg outline-none"
                        style={{ background: `${accent}0c`, border: `1px solid ${accent}25`, color: "rgba(255,255,255,0.8)", caretColor: accent }}
                        onKeyDown={e => e.key === "Enter" && addReminder()}
                      />
                      <input value={newTaskDue} onChange={e => setNewTaskDue(e.target.value)}
                        placeholder="Due date/time (optional)"
                        className="w-full text-[10px] px-3 py-1.5 rounded-lg outline-none"
                        style={{ background: `${accent}0c`, border: `1px solid ${accent}25`, color: "rgba(255,255,255,0.8)", caretColor: accent }}
                      />
                      <button onClick={addReminder} className="w-full py-2 rounded-lg text-[9px] font-bold tracking-wider transition-all hover:brightness-125"
                        style={{ background: "#22c55e20", border: "1px solid #22c55e40", color: "#22c55e" }}>
                        <Bell size={10} className="inline mr-1" />SET REMINDER
                      </button>
                    </div>
                  </GlassCard>

                  <GlassCard>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[8px] tracking-widest" style={{ color: `${accent}66` }}>
                        ACTIVE ({reminders.filter(r => !r.done).length}) · DONE ({reminders.filter(r => r.done).length})
                      </span>
                      <RefreshCw size={10} onClick={loadAll} className="cursor-pointer" style={{ color: `${accent}55` }} />
                    </div>
                    {reminders.length === 0 ? (
                      <div className="text-[9px] text-center py-3" style={{ color: `${accent}44` }}>No reminders set</div>
                    ) : (
                      <div className="space-y-1.5 max-h-72 overflow-y-auto custom-scrollbar">
                        {reminders.map(r => (
                          <motion.div key={r.id}
                            initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                            className="flex items-start gap-2 p-2 rounded-lg cursor-pointer"
                            style={{ background: r.done ? "rgba(255,255,255,0.03)" : "#22c55e0c", border: `1px solid ${r.done ? "rgba(255,255,255,0.08)" : "#22c55e25"}` }}
                            onClick={() => toggleReminder(r.id, r.done)}>
                            <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                              style={{ background: r.done ? "#22c55e30" : "transparent", border: `1px solid ${r.done ? "#22c55e" : "#22c55e44"}` }}>
                              {r.done && <Check size={8} style={{ color: "#22c55e" }} />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-[10px]" style={{ color: r.done ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.8)", textDecoration: r.done ? "line-through" : "none" }}>
                                {r.task}
                              </div>
                              {r.dueAt && (
                                <div className="flex items-center gap-1 mt-0.5">
                                  <Clock size={7} style={{ color: "#f59e0b" }} />
                                  <span className="text-[8px]" style={{ color: "#f59e0b88" }}>{r.dueAt}</span>
                                </div>
                              )}
                            </div>
                            <button onClick={e => { e.stopPropagation(); deleteReminder(r.id); }} style={{ color: "#ef444488" }}>
                              <Trash2 size={9} />
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </GlassCard>
                </>
              )}

              {/* ── INSIGHTS TAB ───────────────────────────── */}
              {tab === "insights" && (
                <>
                  <RecentAppsSection accent={accent} />
                  {/* Emotion Detection */}
                  {detectedEmotion && (
                    <GlassCard>
                      <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>EMOTION DETECTION</div>
                      <div className="flex items-center gap-3 p-2 rounded-lg" style={{ background: `${detectedEmotion.color}0c`, border: `1px solid ${detectedEmotion.color}25` }}>
                        <span className="text-2xl">{detectedEmotion.emoji}</span>
                        <div>
                          <div className="text-[11px] font-bold uppercase" style={{ color: detectedEmotion.color }}>{detectedEmotion.emotion}</div>
                          <div className="text-[8px]" style={{ color: "rgba(255,255,255,0.4)" }}>Detected from last message</div>
                        </div>
                      </div>
                    </GlassCard>
                  )}

                  {/* Language Detection */}
                  {detectedLanguage && (
                    <GlassCard>
                      <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>LANGUAGE DETECTION</div>
                      <div className="flex items-center gap-3 p-2 rounded-lg" style={{ background: "#60a5fa0c", border: "1px solid #60a5fa25" }}>
                        <span className="text-xl">{detectedLanguage.flag}</span>
                        <div>
                          <div className="text-[11px] font-bold" style={{ color: "#60a5fa" }}>{detectedLanguage.name}</div>
                          <div className="text-[8px]" style={{ color: "rgba(255,255,255,0.4)" }}>Language code: {detectedLanguage.code}</div>
                        </div>
                      </div>
                    </GlassCard>
                  )}

                  {/* Context Tracker */}
                  {conversationContext.length > 0 && (
                    <GlassCard>
                      <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>CONTEXT TRACKER</div>
                      <div className="space-y-1">
                        {conversationContext.slice(-5).map((ctx, i) => (
                          <div key={i} className="flex items-center gap-2 text-[9px]">
                            <ChevronRight size={8} style={{ color: accent, flexShrink: 0 }} />
                            <span style={{ color: "rgba(255,255,255,0.55)" }}>{ctx}</span>
                          </div>
                        ))}
                      </div>
                    </GlassCard>
                  )}

                  {/* Predictive Suggestions */}
                  <GlassCard>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[8px] tracking-widest" style={{ color: `${accent}66` }}>AI SUGGESTIONS</span>
                      {loadingSuggestions && <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}><RefreshCw size={9} style={{ color: accent }} /></motion.div>}
                    </div>
                    {suggestions.length === 0 && !loadingSuggestions ? (
                      <div className="text-[9px] text-center py-2" style={{ color: `${accent}44` }}>Send a message to get suggestions</div>
                    ) : (
                      <div className="space-y-1.5">
                        {suggestions.map((s, i) => (
                          <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all hover:brightness-110"
                            style={{ background: `${accent}0c`, border: `1px solid ${accent}20` }}>
                            <Sparkles size={8} style={{ color: "#fbbf24", flexShrink: 0 }} />
                            <span className="text-[9px]" style={{ color: "rgba(255,255,255,0.7)" }}>{s}</span>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </GlassCard>

                  {/* Autonomous Loop Status */}
                  <GlassCard>
                    <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>AUTONOMOUS LOOP</div>
                    <div className="flex items-center gap-3">
                      <motion.div className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ background: "#818cf820", border: "1px solid #818cf840" }}
                        animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                        <Bot size={14} style={{ color: "#818cf8" }} />
                      </motion.div>
                      <div>
                        <div className="text-[10px] font-bold" style={{ color: "#818cf8" }}>RUNNING</div>
                        <div className="text-[8px]" style={{ color: "rgba(255,255,255,0.4)" }}>Background AI tasks active</div>
                      </div>
                      <motion.div className="ml-auto w-2 h-2 rounded-full" style={{ background: "#818cf8" }}
                        animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} />
                    </div>
                  </GlassCard>

                  {/* Decision Engine */}
                  <GlassCard>
                    <div className="text-[8px] tracking-widest mb-2" style={{ color: `${accent}66` }}>DECISION ENGINE</div>
                    <div className="space-y-1.5">
                      {[
                        { label: "Confidence", val: 94, color: "#22c55e" },
                        { label: "Context Score", val: 87, color: "#3b82f6" },
                        { label: "Relevance", val: 91, color: accent },
                      ].map(m => (
                        <div key={m.label}>
                          <div className="flex justify-between text-[8px] mb-0.5" style={{ color: "rgba(255,255,255,0.4)" }}>
                            <span>{m.label}</span><span style={{ color: m.color }}>{m.val}%</span>
                          </div>
                          <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                            <motion.div className="h-full rounded-full" style={{ background: m.color, width: `${m.val}%`, boxShadow: `0 0 6px ${m.color}` }}
                              initial={{ width: 0 }} animate={{ width: `${m.val}%` }} transition={{ duration: 1, delay: 0.2 }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
