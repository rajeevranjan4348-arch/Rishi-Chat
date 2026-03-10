import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { type Message } from "@shared/schema";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Brain, Code, Eye, Search, FileText } from "lucide-react";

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

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const ModeIcon = message.mode ? MODE_ICONS[message.mode] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex w-full mb-6", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "relative group px-5 py-4 max-w-[85%] md:max-w-[75%] shadow-lg",
          isUser 
            ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground rounded-2xl rounded-tr-sm" 
            : "bg-white/5 backdrop-blur-md border border-white/10 text-white rounded-2xl rounded-tl-sm"
        )}
      >
        {!isUser && ModeIcon && (
          <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-card border border-white/10 flex items-center justify-center shadow-lg">
            <ModeIcon className="w-4 h-4 text-primary" />
          </div>
        )}
        
        <div className={cn("prose prose-invert max-w-none break-words", isUser && "text-primary-foreground prose-p:text-primary-foreground prose-strong:text-primary-foreground")}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content || ""}
          </ReactMarkdown>
        </div>
      </div>
    </motion.div>
  );
}
