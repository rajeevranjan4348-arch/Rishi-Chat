import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Cpu } from "lucide-react";

const PHASES = ["Thinking", "Analyzing", "Processing", "Generating"];

export function ThinkingIndicator() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPhase(p => (p + 1) % PHASES.length), 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex w-full mb-5 justify-start"
    >
      {/* AI avatar — pulsing glow */}
      <div className="flex-shrink-0 mr-3 mt-1">
        <motion.div
          animate={{ scale: [1, 1.12, 1], boxShadow: ["0 0 10px rgba(0,255,247,0.15)", "0 0 26px rgba(0,255,247,0.45)", "0 0 10px rgba(0,255,247,0.15)"] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="w-8 h-8 rounded-xl flex items-center justify-center liquid-glass-sm"
        >
          <Cpu className="w-4 h-4 text-cyan-400" />
        </motion.div>
      </div>

      <div className="flex flex-col">
        <div className="text-[11px] font-semibold mb-1 px-1 text-white/40">JARVIS</div>

        <div
          className="liquid-glass rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-4"
          style={{ minWidth: 220 }}
        >
          {/* Neural orb */}
          <div className="relative flex-shrink-0 w-8 h-8">
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(0,255,247,0.5) 0%, transparent 70%)" }}
              animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute inset-1 rounded-full"
              style={{ background: "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.8) 0%, rgba(0,255,247,0.6) 40%, rgba(0,100,200,0.4) 100%)" }}
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
            {/* Scanning line */}
            <motion.div
              className="absolute inset-1 rounded-full overflow-hidden"
            >
              <motion.div
                className="absolute left-0 right-0"
                style={{ height: 1.5, background: "linear-gradient(90deg, transparent, rgba(0,255,247,0.9), transparent)" }}
                animate={{ top: ["0%", "100%", "0%"] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          </div>

          {/* Phase text */}
          <div className="flex flex-col gap-1.5">
            <motion.span
              key={phase}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="text-sm font-semibold text-white/70 tracking-wide"
            >
              {PHASES[phase]}
              <motion.span
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="text-cyan-400"
              >…</motion.span>
            </motion.span>

            {/* Wave bars */}
            <div className="flex items-end gap-0.5 h-4">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <motion.div
                  key={i}
                  className="w-1 rounded-full"
                  style={{
                    background: `linear-gradient(to top, rgba(0,255,247,0.3), rgba(0,255,247,1))`,
                    boxShadow: "0 0 4px rgba(0,255,247,0.5)",
                  }}
                  animate={{
                    height: ["3px", `${10 + Math.sin(i) * 6}px`, "3px"],
                    opacity: [0.3, 1, 0.3],
                  }}
                  transition={{
                    duration: 0.7 + i * 0.05,
                    repeat: Infinity,
                    delay: i * 0.09,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
