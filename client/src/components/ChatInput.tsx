import { useState, useRef, useEffect } from "react";
import { Send, Brain, Eye, Code, Search, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

const MODES = [
  { id: 'chat', label: 'Chat', icon: Brain, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  { id: 'vision', label: 'Vision', icon: Eye, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  { id: 'code', label: 'Code', icon: Code, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  { id: 'search', label: 'Search', icon: Search, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  { id: 'files', label: 'Files', icon: FileText, color: 'text-pink-400', bg: 'bg-pink-400/10' },
] as const;

interface ChatInputProps {
  onSend: (content: string, mode: string) => void;
  isStreaming: boolean;
}

export function ChatInput({ onSend, isStreaming }: ChatInputProps) {
  const [content, setContent] = useState("");
  const [mode, setMode] = useState<string>("chat");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [content]);

  const handleSend = () => {
    if (content.trim() && !isStreaming) {
      onSend(content.trim(), mode);
      setContent("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative p-4 md:p-6 w-full max-w-4xl mx-auto">
      <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-3 shadow-2xl focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary/50 transition-all duration-300">
        
        {/* Mode Selector */}
        <div className="flex items-center gap-2 mb-2 px-2 overflow-x-auto no-scrollbar">
          {MODES.map(m => {
            const isActive = mode === m.id;
            return (
              <button 
                key={m.id}
                onClick={() => setMode(m.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap", 
                  isActive ? cn("text-white shadow-inner", m.bg) : "text-white/40 hover:text-white/80 hover:bg-white/5"
                )}
              >
                <m.icon className={cn("w-3.5 h-3.5", isActive ? m.color : "")} />
                {m.label}
              </button>
            )
          })}
        </div>
        
        {/* Input Area */}
        <div className="flex items-end gap-3 bg-black/20 rounded-2xl p-2 border border-white/5">
          <textarea 
            ref={textareaRef}
            rows={1}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-white placeholder-white/30 resize-none outline-none max-h-40 px-3 py-2 text-[15px] custom-scrollbar"
            placeholder={`Message ${mode === 'chat' ? 'Rishi' : mode}... (Shift+Enter for new line)`}
            disabled={isStreaming}
          />
          <button 
            onClick={handleSend}
            disabled={!content.trim() || isStreaming}
            className="bg-primary text-primary-foreground p-3 rounded-xl hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all shadow-lg shadow-primary/20 flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="text-center mt-3 text-[11px] text-white/30 font-mono">
        Rishi AI can make mistakes. Consider verifying important information.
      </div>
    </div>
  );
}
