import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Brain, Eye, Code, Search, FileText, Mic, Upload, X, Loader } from "lucide-react";
import { cn } from "@/lib/utils";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { useMediaUpload } from "@/hooks/useMediaUpload";
import { WaveformVisualizer } from "./WaveformVisualizer";

const MODES = [
  { id: 'chat',   label: 'Chat',   icon: Brain,    color: 'text-cyan-400',    bg: 'bg-cyan-400/10' },
  { id: 'vision', label: 'Vision', icon: Eye,       color: 'text-purple-400',  bg: 'bg-purple-400/10' },
  { id: 'code',   label: 'Code',   icon: Code,      color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  { id: 'search', label: 'Search', icon: Search,    color: 'text-amber-400',   bg: 'bg-amber-400/10' },
  { id: 'files',  label: 'Files',  icon: FileText,  color: 'text-pink-400',    bg: 'bg-pink-400/10' },
] as const;

interface ChatInputProps {
  onSend: (content: string, mode: string) => void;
  isStreaming: boolean;
  conversationId?: number;
}

export function ChatInput({ onSend, isStreaming, conversationId }: ChatInputProps) {
  const [content, setContent] = useState("");
  const [mode, setMode] = useState<string>("chat");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const holdingRef = useRef(false);

  const {
    state: recordingState,
    duration,
    audioLevel,
    startRecording,
    stopRecording,
    resetRecording,
  } = useVoiceRecorder();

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

  const transcribeAndSend = useCallback(async (blob: Blob) => {
    if (blob.size === 0) return;
    setIsTranscribing(true);
    try {
      const response = await fetch("/api/voice-transcribe", {
        method: "POST",
        body: blob,
        headers: { "Content-Type": "audio/webm" },
      });

      if (response.ok) {
        const data = await response.json();
        const transcript: string = data.transcript?.trim();
        if (transcript) {
          onSend(transcript, mode);
        }
      }
    } catch (error) {
      console.error("Transcription error:", error);
    } finally {
      setIsTranscribing(false);
      resetRecording();
    }
  }, [conversationId, mode, onSend, resetRecording]);

  const handleMicPointerDown = useCallback(async (e: React.PointerEvent) => {
    e.preventDefault();
    if (isStreaming || isTranscribing) return;
    holdingRef.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    await startRecording();
  }, [isStreaming, isTranscribing, startRecording]);

  const handleMicPointerUp = useCallback(async (e: React.PointerEvent) => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    const blob = await stopRecording();
    await transcribeAndSend(blob);
  }, [stopRecording, transcribeAndSend]);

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

  const isRecording = recordingState === "recording";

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
                  isActive
                    ? cn("text-white shadow-inner", m.bg)
                    : "text-white/40 hover:text-white/80 hover:bg-white/5"
                )}
              >
                <m.icon className={cn("w-3.5 h-3.5", isActive ? m.color : "")} />
                {m.label}
              </button>
            );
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
                <button
                  onClick={() => setMediaItems(prev => prev.filter((_, idx) => idx !== i))}
                  className="ml-1 hover:opacity-70 transition-opacity"
                >
                  <X size={12} />
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Voice Recording / Waveform UI */}
        <AnimatePresence>
          {(isRecording || isTranscribing) && (
            <motion.div
              key="voice-ui"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-2 px-2"
            >
              <div className="flex items-center gap-3 py-2 px-3 bg-red-500/10 border border-red-500/30 rounded-xl">
                {isTranscribing ? (
                  <>
                    <Loader size={16} className="text-red-400 animate-spin flex-shrink-0" />
                    <span className="text-xs text-red-300 font-mono">Transcribing…</span>
                  </>
                ) : (
                  <>
                    <motion.div
                      animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                      className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"
                    />
                    <WaveformVisualizer audioLevel={audioLevel} isRecording={isRecording} />
                    <span className="text-xs text-red-400 font-mono ml-auto flex-shrink-0">
                      {formatDuration(duration)}
                    </span>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Area */}
        <div className="flex items-end gap-2 bg-black/20 rounded-2xl p-2 border border-white/5">
          {/* Media Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isRecording || uploading || isTranscribing}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors disabled:opacity-50"
            title="Upload media"
          >
            {uploading
              ? <Loader size={20} className="animate-spin" />
              : <Upload size={20} className="text-white/60" />
            }
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.txt"
            onChange={handleMediaUpload}
            className="hidden"
          />

          {/* Hold-to-Record Mic Button */}
          <button
            onPointerDown={handleMicPointerDown}
            onPointerUp={handleMicPointerUp}
            onPointerCancel={handleMicPointerUp}
            disabled={isStreaming || isTranscribing}
            className={cn(
              "p-2 rounded-lg transition-all select-none touch-none",
              isRecording
                ? "bg-red-500/30 text-red-400 scale-110 shadow-lg shadow-red-500/20"
                : "hover:bg-white/5 text-white/60 active:scale-95"
            )}
            title="Hold to record"
          >
            <Mic size={20} className={isRecording ? "animate-pulse" : ""} />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-white placeholder-white/30 resize-none outline-none max-h-40 px-3 py-2 text-[15px] custom-scrollbar"
            placeholder={
              isRecording
                ? "Hold mic to record…"
                : `Message ${mode === 'chat' ? 'JARVIS' : mode}… (Shift+Enter for new line)`
            }
            disabled={isStreaming || isRecording || isTranscribing}
          />

          <button
            onClick={handleSend}
            disabled={!content.trim() || isStreaming || isRecording || isTranscribing}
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
        Hold <span className="text-white/50">mic</span> to speak · JARVIS transcribes and replies instantly
      </div>
    </div>
  );
}
