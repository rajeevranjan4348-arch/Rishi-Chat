import { motion } from "framer-motion";
import { Brain } from "lucide-react";

export function ThinkingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex w-full mb-6 justify-start"
    >
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/40 to-secondary/30 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg flex-shrink-0"
        >
          <Brain className="w-4 h-4 text-primary" />
        </motion.div>

        {/* Thinking bubble */}
        <div className="glass-panel rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-3">
          {/* Label */}
          <span className="text-sm text-white/50 font-medium">JARVIS is thinking</span>

          {/* Animated dots */}
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-primary block"
                animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.18,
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
