import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { type Message } from "@shared/schema";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Code, Eye, Search, FileText, Copy, Check, Cpu } from "lucide-react";

interface MessageBubbleProps {
  message: Partial<Message>;
}

const MODE_ICONS: Record<string, React.ElementType> = {
  chat: Brain,
  vision: Eye,
  code: Code,
  search: Search,
  files: FileText,
};

function formatTime(date?: string | Date | null) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const ModeIcon = message.mode ? MODE_ICONS[message.mode] : null;
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn("flex w-full mb-5", isUser ? "justify-end" : "justify-start")}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* AI avatar */}
      {!isUser && (
        <div className="flex-shrink-0 mr-3 mt-1">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center liquid-glass-sm"
            style={{ boxShadow: "0 0 14px rgba(0,255,247,0.18), inset 0 1px 0 rgba(255,255,255,0.3)" }}
          >
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
        </div>
      )}

      <div className="relative group flex flex-col max-w-[82%] md:max-w-[72%]">
        {/* Sender label */}
        <div className={cn("text-[11px] font-semibold mb-1 px-1", isUser ? "text-right text-cyan-400/70" : "text-left text-white/40")}>
          {isUser ? "You" : "JARVIS"}
        </div>

        {/* Bubble */}
        <div
          className={cn(
            "relative px-5 py-4 rounded-2xl transition-all duration-300",
            isUser
              ? "rounded-tr-sm text-white"
              : "liquid-glass rounded-tl-sm text-white"
          )}
          style={isUser ? {
            background: "linear-gradient(135deg, rgba(0,255,247,0.28) 0%, rgba(0,180,255,0.22) 50%, rgba(120,80,255,0.20) 100%)",
            backdropFilter: "blur(32px) saturate(200%)",
            WebkitBackdropFilter: "blur(32px) saturate(200%)",
            border: "1px solid rgba(0,255,247,0.35)",
            boxShadow: "inset 0 1.5px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.15), 0 8px 32px rgba(0,255,247,0.12)",
          } : {}}
        >
          {/* Mode icon chip — AI only */}
          {!isUser && ModeIcon && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="absolute -top-3 -left-2 flex items-center gap-1 px-2 py-0.5 rounded-full liquid-pill text-[10px] font-semibold text-cyan-400"
              style={{ fontSize: "10px" }}
            >
              <ModeIcon className="w-3 h-3" />
              {message.mode?.toUpperCase()}
            </motion.div>
          )}

          {/* Message content */}
          <div className={cn(
            "prose prose-invert max-w-none break-words text-[15px] leading-relaxed",
            isUser && "text-white/95"
          )}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content || ""}
            </ReactMarkdown>
          </div>
        </div>

        {/* Footer row: timestamp + copy */}
        <div className={cn(
          "flex items-center gap-2 mt-1.5 px-1",
          isUser ? "justify-end" : "justify-start"
        )}>
          <span className="text-[10px] text-white/25 font-mono">
            {formatTime((message as any).createdAt)}
          </span>

          {/* Copy button — visible on hover */}
          <AnimatePresence>
            {hovered && (
              <motion.button
                key="copy"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                onClick={handleCopy}
                className="flex items-center gap-1 px-2 py-0.5 rounded-lg liquid-pill text-[10px] text-white/50 hover:text-white transition-colors"
              >
                {copied
                  ? <><Check className="w-3 h-3 text-green-400" /><span className="text-green-400">Copied</span></>
                  : <><Copy className="w-3 h-3" /><span>Copy</span></>
                }
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="flex-shrink-0 ml-3 mt-1">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-[13px] font-bold"
            style={{
              background: "linear-gradient(135deg, rgba(0,255,247,0.3), rgba(120,80,255,0.3))",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(0,255,247,0.4)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)",
              color: "#00fff7",
            }}
          >
            U
          </div>
        </div>
      )}
    </motion.div>
  );
}
