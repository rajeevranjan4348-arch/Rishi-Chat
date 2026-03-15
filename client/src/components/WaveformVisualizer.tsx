import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface WaveformVisualizerProps {
  audioLevel: number;
  isRecording: boolean;
}

const BAR_COUNT = 20;

export function WaveformVisualizer({ audioLevel, isRecording }: WaveformVisualizerProps) {
  const barsRef = useRef<number[]>(Array(BAR_COUNT).fill(0.05));

  useEffect(() => {
    if (!isRecording) {
      barsRef.current = Array(BAR_COUNT).fill(0.05);
    }
  }, [isRecording]);

  const bars = Array.from({ length: BAR_COUNT }, (_, i) => {
    const center = BAR_COUNT / 2;
    const distFromCenter = Math.abs(i - center) / center;
    const envelope = 1 - distFromCenter * 0.6;
    const noise = isRecording ? (Math.random() * 0.4 - 0.2) : 0;
    const height = isRecording
      ? Math.max(0.05, audioLevel * envelope + noise)
      : 0.05;
    return Math.min(1, Math.max(0.04, height));
  });

  return (
    <div className="flex items-center justify-center gap-[3px] h-10 px-2">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          animate={{ scaleY: h, opacity: isRecording ? 0.8 + h * 0.2 : 0.4 }}
          transition={{ duration: 0.08, ease: "easeOut" }}
          className="w-[3px] rounded-full origin-center bg-red-400"
          style={{ height: "100%" }}
        />
      ))}
    </div>
  );
}
