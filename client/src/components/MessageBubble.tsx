import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { type Message } from "@shared/schema";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Code, Eye, Search, FileText, Copy, Check, Cpu, Globe, ExternalLink } from "lucide-react";
import { extractOpenTags, getLaunchUrl, type ResolvedApp } from "@/lib/urlResolver";

interface MessageBubbleProps {
  message: Partial<Message>;
  streamingSources?: string[];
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

function getDomain(url: string) {
  try { return new URL(url).hostname.replace("www.", ""); } catch { return url; }
}

function AppLaunchCards({ apps }: { apps: ResolvedApp[] }) {
  if (!apps.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mt-3 pt-3 flex flex-col gap-2"
      style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <ExternalLink className="w-3 h-3 text-cyan-400/70" />
        <span className="text-[10px] font-semibold text-white/35 tracking-widest uppercase">
          {apps.length === 1 ? "Open" : "Open Apps"}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {apps.map((app, i) => (
          <motion.a
            key={i}
            href={getLaunchUrl(app)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              try {
                const recent = JSON.parse(localStorage.getItem("jarvis_recent_apps") || "[]");
                const updated = [app.name, ...recent.filter((n: string) => n !== app.name)].slice(0, 8);
                localStorage.setItem("jarvis_recent_apps", JSON.stringify(updated));
                window.dispatchEvent(new CustomEvent("jarvis_recent_apps_update"));
              } catch (e) {}
            }}
            data-testid={`app-launch-${app.name.toLowerCase().replace(/\s+/g, "-")}-${i}`}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.06, duration: 0.25 }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12px] font-semibold transition-all hover:scale-105 hover:brightness-125 group"
            style={{
              background: `${app.color}18`,
              border: `1px solid ${app.color}44`,
              color: app.color === "#000000" || app.color === "#010101" ? "#e0e0e0" : app.color,
              boxShadow: `0 0 12px ${app.color}18`,
            }}
          >
            <span className="text-[16px] leading-none">{app.icon}</span>
            <span>{app.name}</span>
            <ExternalLink
              className="w-3 h-3 opacity-0 group-hover:opacity-70 transition-opacity flex-shrink-0"
            />
          </motion.a>
        ))}
      </div>
    </motion.div>
  );
}

function SourceCards({ sources }: { sources: string[] }) {
  if (!sources.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mt-3 pt-3"
      style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="flex items-center gap-1.5 mb-2">
        <Globe className="w-3 h-3 text-amber-400/70" />
        <span className="text-[10px] font-semibold text-white/35 tracking-widest uppercase">Sources</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {sources.slice(0, 5).map((src, i) => {
          const domain = getDomain(src);
          return (
            <motion.a
              key={i}
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06, duration: 0.25 }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium transition-all hover:scale-105 hover:brightness-110 group"
              style={{
                background: "rgba(245,158,11,0.10)",
                border: "1px solid rgba(245,158,11,0.28)",
                color: "rgba(245,158,11,0.85)",
                boxShadow: "0 0 8px rgba(245,158,11,0.10)",
              }}
            >
              <img
                src={`https://www.google.com/s2/favicons?domain=${domain}&sz=16`}
                alt=""
                className="w-3.5 h-3.5 rounded-sm flex-shrink-0"
                onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
              <span className="max-w-[120px] truncate">{domain}</span>
              <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-70 transition-opacity flex-shrink-0" />
            </motion.a>
          );
        })}
      </div>
    </motion.div>
  );
}

export function MessageBubble({ message, streamingSources }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const ModeIcon = message.mode ? MODE_ICONS[message.mode] : null;
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Parse DB-stored sources or use streaming sources
  let sources: string[] = streamingSources || [];
  if (!sources.length && (message as any).webSources) {
    try { sources = JSON.parse((message as any).webSources); } catch {}
  }

  // Extract [OPEN:...] tags from message content
  const { cleanText, apps } = extractOpenTags(message.content || "");
  const displayContent = apps.length > 0 ? cleanText : (message.content || "");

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
              {displayContent}
            </ReactMarkdown>
          </div>

          {/* App launch cards — shown when JARVIS opens apps/websites */}
          {!isUser && apps.length > 0 && (
            <AppLaunchCards apps={apps} />
          )}

          {/* Source cards — inside bubble, below content */}
          {!isUser && sources.length > 0 && (
            <SourceCards sources={sources} />
          )}
        </div>

        {/* Footer row: timestamp + copy */}
        <div className={cn(
          "flex items-center gap-2 mt-1.5 px-1",
          isUser ? "justify-end" : "justify-start"
        )}>
          <span className="text-[10px] text-white/25 font-mono">
            {formatTime((message as any).createdAt)}
          </span>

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
