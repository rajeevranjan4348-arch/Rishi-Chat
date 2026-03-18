import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { extractOpenTags, getLaunchUrl, parseUserCommand } from "@/lib/urlResolver";
import { useConversation, useCreateConversation } from "@/hooks/use-conversations";
import { useChatStream } from "@/hooks/use-chat";
import { MessageBubble } from "./MessageBubble";
import { ThinkingIndicator } from "./ThinkingIndicator";
import { ChatInput } from "./ChatInput";
import { Loader2, Plus, Sparkles, Zap, Code2, Globe, Brain } from "lucide-react";

interface ChatAreaProps {
  chatId: number | null;
}

const SUGGESTIONS = [
  { icon: Code2,  label: "Write code",    text: "Write a React custom hook for debouncing input", color: "#00fff7" },
  { icon: Brain,  label: "Explain",       text: "Explain quantum computing in simple terms",       color: "#a855f7" },
  { icon: Globe,  label: "Search",        text: "What are the latest AI breakthroughs this week?", color: "#f59e0b" },
  { icon: Zap,    label: "Generate",      text: "Generate a stylish Tailwind card component",      color: "#00ff88" },
];

function AmbientOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      <div
        className="absolute rounded-full blur-[120px] opacity-20 animate-orb-drift"
        style={{ width: 480, height: 480, top: "-10%", left: "5%", background: "radial-gradient(circle, #00fff7 0%, transparent 70%)", animationDuration: "18s" }}
      />
      <div
        className="absolute rounded-full blur-[100px] opacity-15 animate-orb-drift"
        style={{ width: 380, height: 380, bottom: "5%", right: "5%", background: "radial-gradient(circle, #a855f7 0%, transparent 70%)", animationDuration: "22s", animationDelay: "-7s" }}
      />
      <div
        className="absolute rounded-full blur-[80px] opacity-10 animate-orb-drift"
        style={{ width: 260, height: 260, top: "40%", right: "20%", background: "radial-gradient(circle, #00ff88 0%, transparent 70%)", animationDuration: "15s", animationDelay: "-3s" }}
      />
    </div>
  );
}

export function ChatArea({ chatId }: ChatAreaProps) {
  const { data: conversation, isLoading } = useConversation(chatId || 0);
  const { sendMessage, streamingMessage, streamingSources, isStreaming, pendingUserMessage } = useChatStream(chatId || 0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const createMutation = useCreateConversation();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation?.messages, streamingMessage, pendingUserMessage]);

  const handleSend = async (text: string, mode: string) => {
    // ── Android-style direct command handler ──────────────────────────────
    // Mirrors handleCommand() + openAppByName() from Android:
    // if the user says "open whatsapp", "launch youtube", etc.,
    // resolve and launch the app immediately — no AI round-trip needed.
    const directApp = parseUserCommand(text);
    if (directApp) {
      const launchUrl = getLaunchUrl(directApp);
      window.open(launchUrl, "_blank", "noopener,noreferrer");
      // Still send to AI so JARVIS can acknowledge the action conversationally
    }

    const response = await sendMessage(text, mode);
    if (response) {
      const { apps } = extractOpenTags(response);
      // Avoid re-opening apps already launched by the direct handler
      const toOpen = directApp
        ? apps.filter(a => a.name !== directApp.name)
        : apps;
      if (toOpen.length > 0) {
        setTimeout(() => {
          toOpen.forEach(app => {
            window.open(getLaunchUrl(app), "_blank", "noopener,noreferrer");
          });
        }, 1000);
      }
    }
  };

  if (!chatId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
        <AmbientOrbs />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col items-center"
        >
          {/* Animated JARVIS logo */}
          <div className="relative mb-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-3xl"
              style={{ background: "conic-gradient(from 0deg, transparent 70%, rgba(0,255,247,0.5) 100%)" }}
            />
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center liquid-glass"
              style={{ boxShadow: "0 0 40px rgba(0,255,247,0.2), inset 0 1.5px 0 rgba(255,255,255,0.4)" }}
            >
              <Sparkles className="w-12 h-12 text-cyan-400 animate-glow" />
            </div>
          </div>

          <h2 className="text-4xl font-display font-bold text-white mb-3 tracking-tight">
            Hey, I'm <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400">JARVIS</span>
          </h2>
          <p className="text-white/50 mb-10 max-w-sm text-sm leading-relaxed">
            Your advanced AI assistant. Chat, code, search the web, and analyze files — all in one place.
          </p>

          {/* Suggestion grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mb-8">
            {SUGGESTIONS.map((s, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => handleSend(s.text, "chat")}
                className="group flex items-start gap-3 p-4 rounded-2xl liquid-glass-sm text-left hover:-translate-y-1 transition-all duration-300"
                style={{ boxShadow: `0 0 0 1px rgba(255,255,255,0.08)` }}
              >
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: `${s.color}18`, border: `1px solid ${s.color}44` }}
                >
                  <s.icon className="w-4 h-4" style={{ color: s.color }} />
                </div>
                <div>
                  <div className="text-[11px] font-semibold mb-0.5" style={{ color: s.color }}>{s.label}</div>
                  <div className="text-xs text-white/60 leading-relaxed group-hover:text-white/80 transition-colors">{s.text}</div>
                </div>
              </motion.button>
            ))}
          </div>

          <button
            onClick={() => createMutation.mutate({ title: "New Conversation" })}
            disabled={createMutation.isPending}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl liquid-pill text-white/70 hover:text-white font-medium transition-all hover:-translate-y-0.5 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            New Conversation
          </button>
        </motion.div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  const messages = conversation?.messages || [];

  return (
    <div className="flex-1 flex flex-col h-screen relative">
      <AmbientOrbs />

      {/* Top fade */}
      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-background to-transparent z-10 pointer-events-none" />

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 md:px-8 pt-20 pb-4 custom-scrollbar scroll-smooth relative z-0"
      >
        <div className="max-w-3xl mx-auto w-full">
          {messages.length === 0 && !isStreaming && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="w-12 h-12 rounded-2xl liquid-glass-sm flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-cyan-400 animate-glow" />
              </div>
              <p className="text-white/30 text-sm">Start the conversation below</p>
            </motion.div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          <AnimatePresence>
            {pendingUserMessage && (
              <MessageBubble key="pending-user" message={{ role: "user", content: pendingUserMessage }} />
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {isStreaming && !streamingMessage && <ThinkingIndicator key="thinking" />}
            {isStreaming && streamingMessage && (
              <MessageBubble key="streaming" message={{ role: "assistant", content: streamingMessage }} streamingSources={streamingSources} />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom input area */}
      <div className="bg-gradient-to-t from-background via-background/95 to-transparent pt-4 pb-2 relative z-20">
        <ChatInput onSend={handleSend} isStreaming={isStreaming} conversationId={chatId || undefined} />
      </div>
    </div>
  );
}
