import { motion } from "framer-motion";
import { Cpu } from "lucide-react";

export function ThinkingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="flex w-full mb-5 justify-start"
    >
      {/* AI avatar */}
      <div className="flex-shrink-0 mr-3 mt-1">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="w-8 h-8 rounded-xl flex items-center justify-center liquid-glass-sm"
          style={{ boxShadow: "0 0 14px rgba(0,255,247,0.2), inset 0 1px 0 rgba(255,255,255,0.3)" }}
        >
          <Cpu className="w-4 h-4 text-cyan-400" />
        </motion.div>
      </div>

      <div className="flex flex-col">
        <div className="text-[11px] font-semibold mb-1 px-1 text-white/40">JARVIS</div>
        <div
          className="liquid-glass rounded-2xl rounded-tl-sm px-5 py-3.5 flex items-center gap-3"
        >
          <span className="text-sm text-white/40 font-medium tracking-wide">Thinking</span>

          {/* Animated wave dots */}
          <div className="flex items-end gap-1 h-4">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="w-1 rounded-full bg-cyan-400"
                animate={{ height: ["4px", "14px", "4px"], opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  delay: i * 0.13,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
