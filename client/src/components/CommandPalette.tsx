import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Command, Search, Plus, MessageSquare, Trash2, X } from "lucide-react";
import { useConversations, useDeleteConversation, useCreateConversation } from "@/hooks/use-conversations";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface CommandPaletteProps {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
}

export function CommandPalette({ isOpen, setIsOpen }: CommandPaletteProps) {
  const [search, setSearch] = useState("");
  const [, setLocation] = useLocation();
  const { data: conversations } = useConversations();
  const deleteMutation = useDeleteConversation();
  const createMutation = useCreateConversation();

  useEffect(() => {
    if (isOpen) setSearch("");
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = conversations?.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="relative w-full max-w-lg bg-card/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_32px_80px_rgba(0,0,0,0.8)] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
              <Command className="w-5 h-5 text-primary" />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search commands or chats..."
                className="flex-1 bg-transparent border-none outline-none text-white placeholder-white/40 text-base"
              />
              <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-2">
              <div className="mb-2">
                <div className="px-3 py-1.5 text-xs font-semibold text-white/40 uppercase tracking-wider">
                  Actions
                </div>
                <button
                  onClick={() => {
                    createMutation.mutate({ title: "New Conversation" });
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 text-white/80 hover:text-white transition-colors text-left"
                >
                  <Plus className="w-4 h-4 text-emerald-400" />
                  <span>Start New Chat</span>
                </button>
              </div>

              {filtered.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 text-xs font-semibold text-white/40 uppercase tracking-wider">
                    Recent Chats
                  </div>
                  {filtered.map((chat) => (
                    <div
                      key={chat.id}
                      className="group flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      <button
                        onClick={() => {
                          setLocation(`/chat/${chat.id}`);
                          setIsOpen(false);
                        }}
                        className="flex-1 flex items-center gap-3 text-white/80 group-hover:text-white text-left"
                      >
                        <MessageSquare className="w-4 h-4 text-primary" />
                        <span className="truncate">{chat.title}</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMutation.mutate(chat.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-3 border-t border-white/5 flex justify-center gap-4 text-xs font-mono text-white/30">
              <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1.5 py-0.5 rounded">↑↓</kbd> to navigate</span>
              <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1.5 py-0.5 rounded">ESC</kbd> to close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
