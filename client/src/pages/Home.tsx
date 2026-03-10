import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Sidebar } from "@/components/Sidebar";
import { ChatArea } from "@/components/ChatArea";
import { CommandPalette } from "@/components/CommandPalette";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const [match, params] = useRoute("/chat/:id");
  const chatId = match && params?.id ? parseInt(params.id) : null;
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Global shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close mobile sidebar when chat changes
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [chatId]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - responsive */}
      <div 
        className={cn(
          "fixed md:relative z-50 h-full w-[80%] max-w-[320px] md:w-72 flex-shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <Sidebar 
          activeId={chatId} 
          onOpenCommand={() => setIsCommandPaletteOpen(true)}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative w-full h-full min-w-0">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 absolute top-0 left-0 right-0 z-30 pointer-events-none">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2.5 bg-black/40 backdrop-blur-xl border border-white/10 rounded-xl pointer-events-auto text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <ChatArea chatId={chatId} />
      </div>

      {/* Command Palette Overlay */}
      <CommandPalette 
        isOpen={isCommandPaletteOpen} 
        setIsOpen={setIsCommandPaletteOpen} 
      />
    </div>
  );
}
