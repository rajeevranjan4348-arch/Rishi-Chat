import { useState } from "react";
import { motion } from "framer-motion";
import { Palette, Type, Volume2, Monitor } from "lucide-react";

const ACCENT_COLORS = [
  { name: "Cyber Teal", value: "#00fff7" },
  { name: "Emerald", value: "#00ff88" },
  { name: "Violet", value: "#a855f7" },
  { name: "Hot Pink", value: "#ff0080" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Cyan", value: "#38bdf8" },
  { name: "Magenta", value: "#e879f9" },
  { name: "Orange", value: "#fb923c" },
];

const FONT_SIZES = ["Small", "Default", "Large", "Extra Large"];

interface SettingsProps {
  accent: string;
  onAccentChange: (c: string) => void;
}

export default function Settings({ accent, onAccentChange }: SettingsProps) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [fontSize, setFontSize] = useState("Default");
  const [ttsVoice, setTtsVoice] = useState("System Default");
  const [ttsSpeed, setTtsSpeed] = useState(1);

  return (
    <div
      className="flex-1 overflow-y-auto custom-scrollbar"
      style={{ background: "#060d14", color: "#e0eaf4", fontFamily: "'Inter', sans-serif" }}
    >
      {/* Header */}
      <div className="p-6 border-b border-white/10">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-white/50 mt-1">Manage your preferences, appearance, and audio devices.</p>
      </div>

      <div className="p-6 space-y-6 max-w-2xl">
        {/* Appearance */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/10 overflow-hidden"
          style={{ background: "rgba(255,255,255,0.04)" }}
        >
          <div className="p-5 border-b border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${accent}22`, border: `1px solid ${accent}44` }}>
              <Palette size={18} style={{ color: accent }} />
            </div>
            <h2 className="text-base font-semibold text-white">Appearance</h2>
          </div>

          <div className="p-5 space-y-6">
            {/* Theme Mode */}
            <div>
              <div className="text-sm font-medium text-white mb-1">Theme Mode</div>
              <div className="text-xs text-white/40 mb-3">Toggle light or dark interface</div>
              <div className="flex rounded-xl overflow-hidden border border-white/10 w-fit">
                {(["light", "dark"] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className="px-5 py-2 text-sm font-medium transition-all flex items-center gap-2"
                    style={{
                      background: theme === t ? "#fff" : "transparent",
                      color: theme === t ? "#000" : "rgba(255,255,255,0.5)",
                    }}
                  >
                    {t === "light" ? "☀" : "🌙"} {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-white/10" />

            {/* Accent Color */}
            <div>
              <div className="text-sm font-medium text-white mb-1">Accent Color</div>
              <div className="text-xs text-white/40 mb-3">Choose your HUD and UI accent color</div>
              <div className="flex flex-wrap gap-3">
                {ACCENT_COLORS.map(c => (
                  <button
                    key={c.value}
                    onClick={() => onAccentChange(c.value)}
                    title={c.name}
                    className="w-10 h-10 rounded-full transition-all"
                    style={{
                      background: c.value,
                      boxShadow: accent === c.value ? `0 0 0 3px ${c.value}, 0 0 0 5px rgba(0,0,0,0.8)` : "none",
                      transform: accent === c.value ? "scale(1.15)" : "scale(1)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Typography */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-white/10 overflow-hidden"
          style={{ background: "rgba(255,255,255,0.04)" }}
        >
          <div className="p-5 border-b border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${accent}22`, border: `1px solid ${accent}44` }}>
              <Type size={18} style={{ color: accent }} />
            </div>
            <h2 className="text-base font-semibold text-white">Typography</h2>
          </div>
          <div className="p-5">
            <div className="text-sm font-medium text-white mb-1">Font Size</div>
            <div className="text-xs text-white/40 mb-3">Adjust text size throughout the app</div>
            <div className="flex gap-2 flex-wrap">
              {FONT_SIZES.map(s => (
                <button
                  key={s}
                  onClick={() => setFontSize(s)}
                  className="px-4 py-2 rounded-lg text-sm border transition-all"
                  style={{
                    background: fontSize === s ? `${accent}22` : "transparent",
                    borderColor: fontSize === s ? accent : "rgba(255,255,255,0.15)",
                    color: fontSize === s ? accent : "rgba(255,255,255,0.5)",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Audio / TTS */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-white/10 overflow-hidden"
          style={{ background: "rgba(255,255,255,0.04)" }}
        >
          <div className="p-5 border-b border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${accent}22`, border: `1px solid ${accent}44` }}>
              <Volume2 size={18} style={{ color: accent }} />
            </div>
            <h2 className="text-base font-semibold text-white">Audio & Voice</h2>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <div className="text-sm font-medium text-white mb-1">TTS Speed</div>
              <div className="text-xs text-white/40 mb-3">Speed of text-to-speech playback</div>
              <input
                type="range" min={0.5} max={2} step={0.1}
                value={ttsSpeed}
                onChange={e => setTtsSpeed(parseFloat(e.target.value))}
                className="w-full accent-current"
                style={{ accentColor: accent }}
              />
              <div className="text-xs text-white/40 mt-1">{ttsSpeed.toFixed(1)}x</div>
            </div>
          </div>
        </motion.div>

        {/* Display */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border border-white/10 overflow-hidden"
          style={{ background: "rgba(255,255,255,0.04)" }}
        >
          <div className="p-5 border-b border-white/10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${accent}22`, border: `1px solid ${accent}44` }}>
              <Monitor size={18} style={{ color: accent }} />
            </div>
            <h2 className="text-base font-semibold text-white">Display</h2>
          </div>
          <div className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-white">HUD Animations</div>
                <div className="text-xs text-white/40 mt-0.5">Enable orb and panel animations</div>
              </div>
              <button
                className="w-12 h-6 rounded-full transition-all relative"
                style={{ background: accent }}
              >
                <div className="w-5 h-5 rounded-full bg-white absolute right-0.5 top-0.5 transition-all" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
