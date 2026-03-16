import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, Code2, Droplets, MessageSquare, Zap, Mic, MapPin,
  FileText, Volume2, ScrollText, Settings, X, Plus, Trash2,
  ChevronDown, ChevronUp, PenSquare, Brain, Terminal,
  Globe, ListTodo, Bot, Fingerprint
} from "lucide-react";
import { useConversations, useCreateConversation, useDeleteConversation } from "@/hooks/use-conversations";

export type JarvisView =
  | "hud" | "code" | "liquid" | "pro" | "fast"
  | "voice" | "search" | "transcription" | "tts" | "logs" | "settings" | "openclaw";

interface JarvisSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: JarvisView;
  onViewChange: (v: JarvisView) => void;
  activeChatId: number | null;
  onChatChange: (id: number) => void;
  accent: string;
  onNewChat: () => void;
}

interface NavItem { id: JarvisView; label: string; icon: React.ElementType; badge?: string; color?: string; desc?: string }

const NAV_ITEMS: NavItem[] = [
  { id: "hud",           label: "J.A.R.V.I.S HUD",    icon: Cpu,          color: "#00fff7", desc: "Full HUD + voice" },
  { id: "openclaw",      label: "OpenClaw Mode",       icon: Fingerprint,  badge: "AI",  color: "#ff4ecd", desc: "Advanced AI control center" },
  { id: "liquid",        label: "Liquid Chat",         icon: Droplets,     badge: "AI",  color: "#38bdf8", desc: "Rich markdown chat" },
  { id: "pro",           label: "Pro Chat",            icon: MessageSquare,badge: "GPT", color: "#a855f7", desc: "Advanced AI chat" },
  { id: "fast",          label: "Fast Chat",           icon: Zap,          color: "#00ff88", desc: "Quick responses" },
  { id: "code",          label: "AI Coder",            icon: Terminal,     color: "#f59e0b", desc: "Dev mode + code gen" },
  { id: "voice",         label: "Voice (Live)",        icon: Mic,          color: "#ff6b6b", desc: "Voice recognition" },
  { id: "search",        label: "Search & Maps",       icon: Globe,        color: "#fb923c", desc: "Real-time web search" },
  { id: "transcription", label: "Transcription",       icon: FileText,     color: "#e879f9", desc: "Audio to text" },
  { id: "tts",           label: "Text to Speech",      icon: Volume2,      color: "#06b6d4", desc: "JARVIS voice output" },
  { id: "logs",          label: "System Logs",         icon: ScrollText,   color: "#94a3b8", desc: "Live system status" },
];

/* ─── AI capability chips shown in sidebar header ── */
const CAPABILITIES = [
  { icon: Brain,    label: "Developer Mode",  color: "#f59e0b" },
  { icon: Bot,      label: "Expert Mode",     color: "#a855f7" },
  { icon: Zap,      label: "Quick Mode",      color: "#00ff88" },
  { icon: Mic,      label: "Voice Mode",      color: "#ff6b6b" },
  { icon: Globe,    label: "Web Search",      color: "#fb923c" },
  { icon: FileText, label: "Image Analysis",  color: "#e879f9" },
  { icon: ListTodo, label: "Task Manager",    color: "#06b6d4" },
  { icon: Cpu,      label: "Memory System",   color: "#00fff7" },
];

export function JarvisSidebar({
  isOpen, onClose, activeView, onViewChange, activeChatId, onChatChange, accent, onNewChat,
}: JarvisSidebarProps) {
  const { data: conversations } = useConversations();
  const createMutation = useCreateConversation();
  const deleteMutation = useDeleteConversation();
  const [showChats, setShowChats] = useState(true);
  const [showCaps, setShowCaps] = useState(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
          />

          {/* Sidebar panel */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed left-0 top-0 bottom-0 z-50 w-72 flex flex-col liquid-glass-dark"
            style={{ borderRight: `1px solid rgba(255,255,255,0.10)`, boxShadow: `8px 0 48px rgba(0,0,0,0.6), 2px 0 0 ${accent}18` }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${accent}33, ${accent}11)`,
                    border: `1px solid ${accent}55`,
                    boxShadow: `0 0 16px ${accent}44, inset 0 1px 0 rgba(255,255,255,0.3)`,
                  }}
                >
                  <Cpu size={18} style={{ color: accent }} />
                </motion.div>
                <div>
                  <div className="font-bold text-white text-base tracking-wide font-display">OmniChat AI</div>
                  <div className="text-[10px] text-white/30 font-mono tracking-wider">SYSTEMS ONLINE</div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-white/8 text-white/40 hover:text-white transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* New Chat CTA */}
            <div className="px-3 pt-3 pb-2">
              <button
                onClick={() => { onNewChat(); onClose(); }}
                disabled={createMutation.isPending}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all hover:-translate-y-0.5 active:scale-98 disabled:opacity-60"
                style={{
                  background: `linear-gradient(135deg, ${accent}25, ${accent}12)`,
                  border: `1px solid ${accent}50`,
                  color: accent,
                  boxShadow: `0 0 20px ${accent}20, inset 0 1px 0 rgba(255,255,255,0.15)`,
                }}
              >
                <PenSquare size={15} />
                New Chat
              </button>
            </div>

            {/* Scrollable nav area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar py-2 px-3 space-y-0.5">

              {/* Nav items */}
              {NAV_ITEMS.map((item, i) => {
                const isActive = activeView === item.id;
                const color = item.color || accent;
                return (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => { onViewChange(item.id); onClose(); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-left transition-all duration-200 group relative overflow-hidden"
                    style={{
                      background: isActive ? `${color}15` : "transparent",
                      border: isActive ? `1px solid ${color}30` : "1px solid transparent",
                      color: isActive ? color : "rgba(255,255,255,0.55)",
                      boxShadow: isActive ? `0 0 16px ${color}18, inset 0 1px 0 rgba(255,255,255,0.08)` : "none",
                    }}
                  >
                    {isActive && (
                      <div className="absolute inset-x-0 top-0 h-px"
                        style={{ background: `linear-gradient(90deg, transparent, ${color}50, transparent)` }} />
                    )}
                    <item.icon size={16} style={{ color: isActive ? color : "rgba(255,255,255,0.35)", flexShrink: 0 }} />
                    <div className="flex-1 min-w-0">
                      <div className="truncate">{item.label}</div>
                      {item.desc && (
                        <div className="text-[10px] text-white/25 truncate mt-0.5 font-normal">{item.desc}</div>
                      )}
                    </div>
                    {item.badge && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md flex-shrink-0"
                        style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
                        {item.badge}
                      </span>
                    )}
                    {isActive && (
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
                    )}
                  </motion.button>
                );
              })}

              {/* AI Capabilities section */}
              <div className="mt-3 pt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <button
                  onClick={() => setShowCaps(!showCaps)}
                  className="w-full flex items-center justify-between px-3.5 py-2 text-[11px] font-bold text-white/30 hover:text-white/60 transition-all tracking-widest uppercase"
                >
                  <span>AI Capabilities</span>
                  {showCaps ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
                <AnimatePresence>
                  {showCaps && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-wrap gap-1.5 px-1 pb-2 pt-1">
                        {CAPABILITIES.map(({ icon: CIcon, label, color }) => (
                          <div
                            key={label}
                            className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium"
                            style={{ background: `${color}12`, border: `1px solid ${color}28`, color: `${color}cc` }}
                          >
                            <CIcon size={10} style={{ color }} />
                            {label}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Conversations section */}
              <div className="mt-2 pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <button
                  onClick={() => setShowChats(!showChats)}
                  className="w-full flex items-center justify-between px-3.5 py-2 text-[11px] font-bold text-white/30 hover:text-white/60 transition-all tracking-widest uppercase"
                >
                  <span>Conversations ({conversations?.length ?? 0})</span>
                  {showChats ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>

                <AnimatePresence>
                  {showChats && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden mt-1 space-y-0.5"
                    >
                      {/* Inline new chat button */}
                      <button
                        onClick={() => { onNewChat(); onClose(); }}
                        disabled={createMutation.isPending}
                        className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm transition-all text-white/50 hover:text-white hover:bg-white/5 disabled:opacity-60"
                        style={{ border: "1px dashed rgba(255,255,255,0.12)" }}
                      >
                        <Plus size={13} style={{ color: accent }} />
                        <span className="text-xs">New Conversation</span>
                      </button>

                      {conversations?.map(chat => (
                        <div key={chat.id} className="group flex items-center gap-1">
                          <button
                            onClick={() => { onChatChange(chat.id); onClose(); }}
                            className="flex-1 px-3.5 py-2 rounded-xl text-xs text-left transition-all truncate"
                            style={{
                              color: activeChatId === chat.id ? accent : "rgba(255,255,255,0.45)",
                              background: activeChatId === chat.id ? `${accent}10` : "transparent",
                              border: activeChatId === chat.id ? `1px solid ${accent}20` : "1px solid transparent",
                            }}
                          >
                            <div className="flex items-center gap-2">
                              {activeChatId === chat.id && (
                                <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: accent }} />
                              )}
                              <span className="truncate">{chat.title}</span>
                            </div>
                          </button>
                          <button
                            onClick={() => { if (confirm("Delete this conversation?")) deleteMutation.mutate(chat.id); }}
                            className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/15 text-red-400/70 hover:text-red-400 transition-all flex-shrink-0"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      ))}

                      {(!conversations || conversations.length === 0) && (
                        <div className="px-4 py-3 text-[11px] text-white/20 italic">No conversations yet</div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Footer: Settings + status */}
            <div className="p-3 space-y-2 border-t border-white/8">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: "rgba(0,255,136,0.06)", border: "1px solid rgba(0,255,136,0.14)" }}>
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className="w-1.5 h-1.5 rounded-full bg-green-400"
                />
                <span className="text-[10px] font-mono text-green-400/80 tracking-wider">AI CORE ONLINE</span>
                <div className="ml-auto flex gap-1">
                  {["GPT","CLD","GMN"].map((m) => (
                    <span key={m} className="text-[9px] font-bold px-1 py-0.5 rounded text-white/30" style={{ background: "rgba(255,255,255,0.05)" }}>{m}</span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => { onViewChange("settings"); onClose(); }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: activeView === "settings" ? `${accent}15` : "transparent",
                  color: activeView === "settings" ? accent : "rgba(255,255,255,0.45)",
                  border: activeView === "settings" ? `1px solid ${accent}30` : "1px solid transparent",
                }}
              >
                <Settings size={16} />
                Settings
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
