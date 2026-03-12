import { useEffect, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { useConversation } from "@/hooks/use-conversations";
import { useChatStream } from "@/hooks/use-chat";
import { MessageBubble } from "./MessageBubble";
import { ThinkingIndicator } from "./ThinkingIndicator";
import { ChatInput } from "./ChatInput";
import { Loader2, Sparkles, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useCreateConversation } from "@/hooks/use-conversations";

interface ChatAreaProps {
  chatId: number | null;
}

const SUGGESTIONS = [
  "Write a React custom hook for debouncing",
  "Explain quantum computing simply",
  "How do I optimize PostgreSQL queries?",
  "Generate a stylish tailwind card component"
];

export function ChatArea({ chatId }: ChatAreaProps) {
  const { data: conversation, isLoading } = useConversation(chatId || 0);
  const { sendMessage, streamingMessage, isStreaming, pendingUserMessage } = useChatStream(chatId || 0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const createMutation = useCreateConversation();

  // Scroll to bottom whenever messages, streaming content, or pending message changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation?.messages, streamingMessage, pendingUserMessage]);

  if (!chatId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
        {/* Decorative background orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] opacity-50 animate-pulse pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[128px] opacity-50 animate-pulse pointer-events-none delay-1000" />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 flex flex-col items-center"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mb-6 shadow-2xl shadow-primary/20">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl font-display font-bold text-white mb-4 tracking-tight">How can I help you today?</h2>
          <p className="text-white/60 mb-8 max-w-md">Experience the next generation of AI assistance. Choose a mode, ask a question, and get instant answers.</p>
          
          <button 
            onClick={() => createMutation.mutate({ title: "New Conversation" })}
            disabled={createMutation.isPending}
            className="flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl text-white font-medium transition-all hover:scale-105 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Start a New Conversation
          </button>
        </motion.div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const messages = conversation?.messages || [];
  const showSuggestions = messages.length === 0 && !isStreaming;

  return (
    <div className="flex-1 flex flex-col h-screen relative">
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-background to-transparent z-10 pointer-events-none" />
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 md:px-8 pt-24 pb-4 custom-scrollbar scroll-smooth"
      >
        <div className="max-w-4xl mx-auto w-full">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {/* Optimistic user message — shown immediately on send */}
          <AnimatePresence>
            {pendingUserMessage && (
              <MessageBubble
                key="pending-user"
                message={{ role: "user", content: pendingUserMessage }}
              />
            )}
          </AnimatePresence>

          {/* Thinking dots → then streaming response */}
          <AnimatePresence mode="wait">
            {isStreaming && !streamingMessage && (
              <ThinkingIndicator key="thinking" />
            )}

            {isStreaming && streamingMessage && (
              <MessageBubble
                key="streaming"
                message={{
                  role: "assistant",
                  content: streamingMessage,
                }}
              />
            )}
          </AnimatePresence>

          {showSuggestions && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-20 flex flex-col items-center"
            >
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
                {SUGGESTIONS.map((text, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(text, "chat")}
                    className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-primary/30 text-left text-sm text-white/70 hover:text-white transition-all text-balance"
                  >
                    {text}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="bg-gradient-to-t from-background via-background/90 to-transparent pt-6 pb-2 relative z-20">
        <ChatInput onSend={sendMessage} isStreaming={isStreaming} conversationId={chatId || undefined} />
      </div>
    </div>
  );
}
