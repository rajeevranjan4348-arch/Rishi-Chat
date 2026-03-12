import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, Code2, Droplets, MessageSquare, Zap, Mic, MapPin,
  FileText, Volume2, ScrollText, Settings, X, Plus, Trash2
} from "lucide-react";
import { useConversations, useCreateConversation, useDeleteConversation } from "@/hooks/use-conversations";
import { Link } from "wouter";

export type JarvisView =
  | "hud"
  | "code"
  | "liquid"
  | "pro"
  | "fast"
  | "voice"
  | "search"
  | "transcription"
  | "tts"
  | "logs"
  | "settings";

interface JarvisSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: JarvisView;
  onViewChange: (v: JarvisView) => void;
  activeChatId: number | null;
  onChatChange: (id: number) => void;
  accent: string;
}

const NAV_ITEMS: { id: JarvisView; label: string; icon: React.ElementType }[] = [
  { id: "hud",          label: "J.A.R.V.I.S HUD",       icon: Cpu },
  { id: "code",         label: "AI Coder IDE",           icon: Code2 },
  { id: "liquid",       label: "Liquid Chat",            icon: Droplets },
  { id: "pro",          label: "Pro Chat (Thinking)",    icon: MessageSquare },
  { id: "fast",         label: "Fast Chat",              icon: Zap },
  { id: "voice",        label: "Voice (Live API)",       icon: Mic },
  { id: "search",       label: "Search & Maps",          icon: MapPin },
  { id: "transcription",label: "Transcription",          icon: FileText },
  { id: "tts",          label: "Text to Speech",         icon: Volume2 },
  { id: "logs",         label: "Application Logs",       icon: ScrollText },
];

export function JarvisSidebar({ isOpen, onClose, activeView, onViewChange, activeChatId, onChatChange, accent }: JarvisSidebarProps) {
  const { data: conversations } = useConversations();
  const createMutation = useCreateConversation();
  const deleteMutation = useDeleteConversation();
  const [showChats, setShowChats] = useState(false);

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
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          />

          {/* Sidebar panel */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed left-0 top-0 bottom-0 z-50 w-72 flex flex-col"
            style={{
              background: "#060d14",
              borderRight: `1px solid ${accent}33`,
              boxShadow: `4px 0 40px rgba(0,0,0,0.6), 2px 0 0 ${accent}22`,
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-5 py-4 border-b"
              style={{ borderColor: `${accent}22` }}
            >
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${accent}22`, border: `1px solid ${accent}55`, boxShadow: `0 0 10px ${accent}44` }}
                >
                  <Cpu size={16} style={{ color: accent }} />
                </motion.div>
                <span className="font-bold text-white text-lg tracking-wide">OmniChat AI</span>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-all">
                <X size={18} />
              </button>
            </div>

            {/* Nav items */}
            <div className="flex-1 overflow-y-auto custom-scrollbar py-3 px-3 space-y-0.5">
              {NAV_ITEMS.map((item, i) => {
                const isActive = activeView === item.id;
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => { onViewChange(item.id); onClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-left transition-all"
                    style={{
                      background: isActive ? `${accent}18` : "transparent",
                      color: isActive ? accent : "rgba(255,255,255,0.65)",
                      border: isActive ? `1px solid ${accent}33` : "1px solid transparent",
                      boxShadow: isActive ? `0 0 12px ${accent}22` : "none",
                    }}
                  >
                    <Icon size={16} style={{ color: isActive ? accent : "rgba(255,255,255,0.4)", flexShrink: 0 }} />
                    {item.label}
                  </motion.button>
                );
              })}

              {/* Conversations section */}
              <div className="mt-4 pt-4" style={{ borderTop: `1px solid ${accent}11` }}>
                <button
                  onClick={() => setShowChats(!showChats)}
                  className="w-full flex items-center justify-between px-4 py-2 text-xs font-semibold text-white/40 hover:text-white/70 transition-all tracking-wider uppercase"
                >
                  <span>Conversations</span>
                  <span>{showChats ? "▲" : "▼"}</span>
                </button>

                {showChats && (
                  <div className="mt-1 space-y-0.5">
                    <button
                      onClick={() => createMutation.mutate({ title: "New Chat" })}
                      className="w-full flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all"
                      style={{ color: accent, background: `${accent}11` }}
                    >
                      <Plus size={14} /> New Chat
                    </button>
                    {conversations?.map(chat => (
                      <div key={chat.id} className="group flex items-center gap-1">
                        <button
                          onClick={() => { onChatChange(chat.id); onClose(); }}
                          className="flex-1 px-4 py-2 rounded-xl text-xs text-left transition-all truncate"
                          style={{
                            color: activeChatId === chat.id ? accent : "rgba(255,255,255,0.5)",
                            background: activeChatId === chat.id ? `${accent}11` : "transparent",
                          }}
                        >
                          {chat.title}
                        </button>
                        <button
                          onClick={() => { if (confirm("Delete?")) deleteMutation.mutate(chat.id); }}
                          className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/20 text-red-400 transition-all flex-shrink-0"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer: Settings */}
            <div className="p-3 border-t" style={{ borderColor: `${accent}22` }}>
              <button
                onClick={() => { onViewChange("settings"); onClose(); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: activeView === "settings" ? `${accent}18` : "transparent",
                  color: activeView === "settings" ? accent : "rgba(255,255,255,0.5)",
                  border: activeView === "settings" ? `1px solid ${accent}33` : "1px solid transparent",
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
