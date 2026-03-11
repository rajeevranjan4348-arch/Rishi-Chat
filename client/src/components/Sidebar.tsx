import { Link } from "wouter";
import { MessageSquare, Plus, Trash2, Command, Sparkles } from "lucide-react";
import { useConversations, useCreateConversation, useDeleteConversation } from "@/hooks/use-conversations";
import { cn } from "@/lib/utils";

interface SidebarProps {
  activeId?: number | null;
  className?: string;
  onOpenCommand: () => void;
}

export function Sidebar({ activeId, className, onOpenCommand }: SidebarProps) {
  const { data: conversations, isLoading } = useConversations();
  const createMutation = useCreateConversation();
  const deleteMutation = useDeleteConversation();

  return (
    <div className={cn("flex flex-col h-full glass-panel-heavy rounded-none border-r border-white/5 animate-slide-in-top", className)}>
      <div className="p-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary via-secondary/80 to-secondary flex items-center justify-center shadow-lg shadow-primary/30 group-hover:animate-pulse-glow transition-all">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <h1 className="font-display font-bold text-lg text-white tracking-wide group-hover:text-primary transition-colors">JARVIS</h1>
        </div>
      </div>

      <div className="p-3 space-y-2">
        <button
          onClick={() => onOpenCommand()}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl glass-button text-sm text-white/60 hover:text-white transition-all group animate-slide-in-top"
        >
          <div className="flex items-center gap-2">
            <Command className="w-4 h-4 group-hover:text-primary transition-colors" />
            <span>Search commands</span>
          </div>
          <kbd className="hidden sm:inline-block font-mono text-[10px] bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded text-white/40 group-hover:text-white/60 border border-white/10">⌘K</kbd>
        </button>

        <button
          onClick={() => createMutation.mutate({ title: "New Conversation" })}
          disabled={createMutation.isPending}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground font-medium hover:shadow-lg hover:shadow-primary/30 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed animate-bounce-in"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
        <div className="px-2 pb-2 text-xs font-semibold text-white/40 uppercase tracking-wider">
          Conversations
        </div>
        
        {isLoading && (
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded-xl bg-white/5 animate-pulse" />
            ))}
          </div>
        )}

        {conversations?.map((chat) => {
          const isActive = chat.id === activeId;
          return (
            <div key={chat.id} className="group relative">
              <Link 
                href={`/chat/${chat.id}`}
                className={cn(
                  "block px-3 py-2.5 rounded-xl text-sm transition-all pr-10",
                  isActive 
                    ? "bg-white/10 text-white font-medium shadow-inner" 
                    : "text-white/60 hover:bg-white/5 hover:text-white/90"
                )}
              >
                <div className="flex items-center gap-3">
                  <MessageSquare className={cn("w-4 h-4 flex-shrink-0", isActive ? "text-primary" : "text-white/40")} />
                  <span className="truncate">{chat.title}</span>
                </div>
              </Link>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  if (confirm("Delete this conversation?")) {
                    deleteMutation.mutate(chat.id);
                  }
                }}
                className={cn(
                  "absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all",
                  isActive ? "opacity-100 text-white/50 hover:text-red-400 hover:bg-red-400/10" : "opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 hover:bg-red-400/10"
                )}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}

        {conversations?.length === 0 && !isLoading && (
          <div className="text-center p-4 text-sm text-white/40">
            No conversations yet.
          </div>
        )}
      </div>
    </div>
  );
}
