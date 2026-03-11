import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Brain, Eye, Code, Search, FileText, Mic, Square, Upload, X, Loader } from "lucide-react";
import { cn } from "@/lib/utils";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { useMediaUpload } from "@/hooks/useMediaUpload";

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
  conversationId?: number;
}

export function ChatInput({ onSend, isStreaming, conversationId }: ChatInputProps) {
  const [content, setContent] = useState("");
  const [mode, setMode] = useState<string>("chat");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { state: recordingState, duration, startRecording, stopRecording, resetRecording } = useVoiceRecorder();
  const { uploadFile, uploading, error: uploadError } = useMediaUpload();
  const [mediaItems, setMediaItems] = useState<Array<{ name: string; type: string }>>([]);

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  useEffect(() => {
    autoResizeTextarea();
  }, [content]);

  const handleSend = () => {
    if (content.trim() && !isStreaming) {
      onSend(content.trim(), mode);
      setContent("");
      setMediaItems([]);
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

  const handleVoiceStart = async () => {
    await startRecording();
  };

  const handleVoiceStop = async () => {
    const blob = await stopRecording();
    if (blob.size > 0) {
      const formData = new FormData();
      formData.append("audio", blob);
      formData.append("conversationId", String(conversationId || 0));

      try {
        const response = await fetch("/api/voice-transcribe", {
          method: "POST",
          body: formData,
        });
        
        if (response.ok) {
          const data = await response.json();
          setContent(data.transcript);
          autoResizeTextarea();
        }
      } catch (error) {
        console.error("Transcription error:", error);
      }
    }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files || !conversationId) return;

    for (const file of Array.from(files)) {
      const result = await uploadFile(file, conversationId);
      if (result) {
        setMediaItems(prev => [...prev, { name: result.fileName, type: result.fileType }]);
      }
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="relative p-4 md:p-6 w-full max-w-4xl mx-auto">
      <div className="glass-panel-heavy rounded-3xl p-3 shadow-2xl focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary/30 transition-all duration-300 animate-float">
        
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
        
        {/* Media Previews */}
        {mediaItems.length > 0 && (
          <div className="flex gap-2 mb-2 px-2 flex-wrap animate-slide-in-top">
            {mediaItems.map((item, i) => (
              <motion.div 
                key={i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-1 px-2 py-1 glass-button rounded-lg text-xs text-primary border border-primary/40 hover:border-primary/60 transition-all"
              >
                <Upload size={12} />
                {item.name}
                <button onClick={() => setMediaItems(prev => prev.filter((_, idx) => idx !== i))} className="ml-1 hover:opacity-70 transition-opacity">
                  <X size={12} />
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Voice Recording UI */}
        {recordingState === "recording" && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mb-2 px-2 py-2 bg-red-500/15 border border-red-500/40 rounded-lg animate-pulse glass-button"
          >
            <motion.div 
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.6, repeat: Infinity }}
              className="w-2 h-2 bg-red-500 rounded-full"
            />
            <span className="text-xs text-red-400 font-mono">Recording... {formatDuration(duration)}</span>
          </motion.div>
        )}
        
        {/* Input Area */}
        <div className="flex items-end gap-2 bg-black/20 rounded-2xl p-2 border border-white/5">
          {/* Media Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={recordingState === "recording" || uploading}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors disabled:opacity-50"
            title="Upload media"
          >
            {uploading ? <Loader size={20} className="animate-spin" /> : <Upload size={20} className="text-white/60" />}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.txt"
            onChange={handleMediaUpload}
            className="hidden"
          />

          {/* Voice Recording Button */}
          <button
            onClick={recordingState === "recording" ? handleVoiceStop : handleVoiceStart}
            disabled={isStreaming}
            className={cn(
              "p-2 rounded-lg transition-colors",
              recordingState === "recording" 
                ? "bg-red-500/30 text-red-400 hover:bg-red-500/40" 
                : "hover:bg-white/5 text-white/60"
            )}
            title={recordingState === "recording" ? "Stop recording" : "Start recording"}
          >
            {recordingState === "recording" ? <Square size={20} fill="currentColor" /> : <Mic size={20} />}
          </button>

          <textarea 
            ref={textareaRef}
            rows={1}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-white placeholder-white/30 resize-none outline-none max-h-40 px-3 py-2 text-[15px] custom-scrollbar"
            placeholder={`Message ${mode === 'chat' ? 'JARVIS' : mode}... (Shift+Enter for new line)`}
            disabled={isStreaming || recordingState === "recording"}
          />
          <button 
            onClick={handleSend}
            disabled={!content.trim() || isStreaming || recordingState === "recording"}
            className="bg-primary text-primary-foreground p-3 rounded-xl hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all shadow-lg shadow-primary/20 flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        {uploadError && (
          <div className="text-xs text-red-400 px-2 mt-1">{uploadError}</div>
        )}
      </div>
      <div className="text-center mt-3 text-[11px] text-white/30 font-mono">
        JARVIS AI can make mistakes. Consider verifying important information.
      </div>
    </div>
  );
}
