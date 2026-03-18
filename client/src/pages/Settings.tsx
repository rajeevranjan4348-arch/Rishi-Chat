import { useState } from "react";
import { motion } from "framer-motion";
import { Palette, Type, Volume2, Monitor, Sparkles, Wand2 } from "lucide-react";

const ACCENT_COLORS = [
  { name: "Cyber Teal",  value: "#00fff7" },
  { name: "Emerald",     value: "#00ff88" },
  { name: "Violet",      value: "#a855f7" },
  { name: "Hot Pink",    value: "#ff0080" },
  { name: "Amber",       value: "#f59e0b" },
  { name: "Sky",         value: "#38bdf8" },
  { name: "Magenta",     value: "#e879f9" },
  { name: "Orange",      value: "#fb923c" },
];

const FONT_SIZES = ["Small", "Default", "Large", "Extra Large"];

export type UIMode = "default" | "hyper";

interface SettingsProps {
  accent: string;
  onAccentChange: (c: string) => void;
  uiMode: UIMode;
  onUiModeChange: (mode: UIMode) => void;
}

function Card({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, ease: [0.22, 1, 0.36, 1] }}
      className="liquid-glass-sm rounded-2xl overflow-hidden"
    >
      {children}
    </motion.div>
  );
}

function CardHeader({ icon: Icon, title, accent }: { icon: React.ElementType; title: string; accent: string }) {
  return (
    <div className="flex items-center gap-3 px-5 py-4 border-b border-white/8">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center"
        style={{ background: `${accent}18`, border: `1px solid ${accent}40`, boxShadow: `0 0 12px ${accent}20, inset 0 1px 0 rgba(255,255,255,0.2)` }}
      >
        <Icon size={17} style={{ color: accent }} />
      </div>
      <h2 className="text-base font-display font-semibold text-white">{title}</h2>
    </div>
  );
}

const UI_MODES: { id: UIMode; label: string; desc: string; preview: string }[] = [
  {
    id: "default",
    label: "Classic JARVIS",
    desc: "Standard HUD with JARVIS boot sequence, orb, and full dashboard panels.",
    preview: "🛡️",
  },
  {
    id: "hyper",
    label: "Hyper Motion",
    desc: "Mobile-first liquid glass UI with aurora backgrounds, particle effects, and hyper animations.",
    preview: "✨",
  },
];

export default function Settings({ accent, onAccentChange, uiMode, onUiModeChange }: SettingsProps) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [fontSize, setFontSize] = useState("Default");
  const [ttsSpeed, setTtsSpeed] = useState(1);
  const [animations, setAnimations] = useState(true);

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar" style={{ background: "#04090f" }}>
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <div className="flex items-center gap-3 mb-1">
          <Sparkles size={20} style={{ color: accent }} />
          <h1 className="text-2xl font-display font-bold text-white">Settings</h1>
        </div>
        <p className="text-sm text-white/40 ml-8">Manage preferences, appearance, and audio</p>
      </div>

      <div className="px-6 pb-10 space-y-4 max-w-2xl">

        {/* ── UI Mode ── */}
        <Card delay={0}>
          <CardHeader icon={Wand2} title="UI Mode" accent={accent} />
          <div className="p-5 space-y-3">
            <div className="text-xs text-white/35 mb-4">Choose between the classic JARVIS interface or the new Hyper Motion mobile UI</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {UI_MODES.map(mode => {
                const selected = uiMode === mode.id;
                return (
                  <motion.button
                    key={mode.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onUiModeChange(mode.id)}
                    className="relative text-left p-4 rounded-2xl transition-all overflow-hidden"
                    style={{
                      background: selected ? `${accent}14` : "rgba(255,255,255,0.04)",
                      border: `1.5px solid ${selected ? accent + "55" : "rgba(255,255,255,0.09)"}`,
                      boxShadow: selected ? `0 0 24px ${accent}18, inset 0 1px 0 rgba(255,255,255,0.12)` : "none",
                    }}
                    data-testid={`button-ui-mode-${mode.id}`}
                  >
                    {/* Selected ring */}
                    {selected && (
                      <motion.div
                        layoutId="ui-mode-selected"
                        className="absolute inset-0 rounded-2xl pointer-events-none"
                        style={{ boxShadow: `inset 0 0 0 1.5px ${accent}55` }}
                      />
                    )}

                    <div className="flex items-start gap-3">
                      <div
                        className="text-2xl flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{
                          background: selected ? `${accent}20` : "rgba(255,255,255,0.06)",
                          border: `1px solid ${selected ? accent + "40" : "rgba(255,255,255,0.08)"}`,
                        }}
                      >
                        {mode.preview}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="text-sm font-semibold"
                            style={{ color: selected ? accent : "rgba(255,255,255,0.8)" }}
                          >
                            {mode.label}
                          </span>
                          {selected && (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.7 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="text-[9px] font-mono px-1.5 py-0.5 rounded-full"
                              style={{
                                background: `${accent}25`,
                                color: accent,
                                border: `1px solid ${accent}40`,
                              }}
                            >
                              ACTIVE
                            </motion.span>
                          )}
                        </div>
                        <p className="text-xs text-white/35 leading-relaxed">{mode.desc}</p>
                      </div>
                    </div>

                    {/* Hyper mode live preview particles */}
                    {mode.id === "hyper" && selected && (
                      <div className="absolute top-2 right-2 flex gap-1">
                        {[accent, "#a855f7", "#00ff88"].map((c, i) => (
                          <motion.div
                            key={i}
                            className="w-1 h-1 rounded-full"
                            style={{ background: c }}
                            animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.5, 1] }}
                            transition={{ duration: 1.2, delay: i * 0.3, repeat: Infinity }}
                          />
                        ))}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Preview hint */}
            {uiMode === "hyper" && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 mt-2 px-3 py-2 rounded-xl text-xs"
                style={{ background: `${accent}10`, border: `1px solid ${accent}25`, color: `${accent}cc` }}
              >
                <Sparkles size={11} style={{ color: accent }} />
                Hyper Motion UI is active — switch to J.A.R.V.I.S HUD to experience it
              </motion.div>
            )}
          </div>
        </Card>

        {/* Appearance */}
        <Card delay={0.06}>
          <CardHeader icon={Palette} title="Appearance" accent={accent} />
          <div className="p-5 space-y-6">
            {/* Theme */}
            <div>
              <div className="text-sm font-semibold text-white mb-1">Theme Mode</div>
              <div className="text-xs text-white/35 mb-3">Choose your interface theme</div>
              <div className="flex rounded-xl overflow-hidden w-fit liquid-glass-input">
                {(["light", "dark"] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className="px-5 py-2 text-sm font-semibold transition-all"
                    style={{
                      background: theme === t ? "rgba(255,255,255,0.15)" : "transparent",
                      color: theme === t ? "#fff" : "rgba(255,255,255,0.35)",
                      borderRight: t === "light" ? "1px solid rgba(255,255,255,0.08)" : "none",
                    }}
                  >
                    {t === "light" ? "☀  Light" : "🌙  Dark"}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/6" />

            {/* Accent Color */}
            <div>
              <div className="text-sm font-semibold text-white mb-1">Accent Color</div>
              <div className="text-xs text-white/35 mb-4">Applied to HUD, highlights, and glow effects</div>
              <div className="flex flex-wrap gap-3">
                {ACCENT_COLORS.map(c => (
                  <button
                    key={c.value}
                    onClick={() => onAccentChange(c.value)}
                    title={c.name}
                    className="w-11 h-11 rounded-full transition-all duration-200"
                    data-testid={`button-accent-${c.name.replace(/\s+/g, "-").toLowerCase()}`}
                    style={{
                      background: c.value,
                      boxShadow: accent === c.value
                        ? `0 0 0 3px rgba(0,0,0,0.8), 0 0 0 5px ${c.value}, 0 0 16px ${c.value}66`
                        : `0 2px 8px ${c.value}44`,
                      transform: accent === c.value ? "scale(1.2)" : "scale(1)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Typography */}
        <Card delay={0.12}>
          <CardHeader icon={Type} title="Typography" accent={accent} />
          <div className="p-5">
            <div className="text-sm font-semibold text-white mb-1">Font Size</div>
            <div className="text-xs text-white/35 mb-4">Adjust text size throughout the app</div>
            <div className="flex gap-2 flex-wrap">
              {FONT_SIZES.map(s => (
                <button
                  key={s}
                  onClick={() => setFontSize(s)}
                  className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{
                    background: fontSize === s ? `${accent}18` : "rgba(255,255,255,0.05)",
                    border: fontSize === s ? `1px solid ${accent}45` : "1px solid rgba(255,255,255,0.08)",
                    color: fontSize === s ? accent : "rgba(255,255,255,0.45)",
                    boxShadow: fontSize === s ? `0 0 12px ${accent}18` : "none",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Audio */}
        <Card delay={0.18}>
          <CardHeader icon={Volume2} title="Audio & Voice" accent={accent} />
          <div className="p-5 space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <div className="text-sm font-semibold text-white">TTS Speed</div>
                <span className="text-sm font-mono" style={{ color: accent }}>{ttsSpeed.toFixed(1)}×</span>
              </div>
              <div className="text-xs text-white/35 mb-3">Speed of text-to-speech playback</div>
              <input
                type="range" min={0.5} max={2} step={0.1}
                value={ttsSpeed}
                onChange={e => setTtsSpeed(parseFloat(e.target.value))}
                className="w-full h-2 rounded-full appearance-none"
                style={{ accentColor: accent, background: `linear-gradient(to right, ${accent} ${((ttsSpeed - 0.5) / 1.5) * 100}%, rgba(255,255,255,0.08) 0%)` }}
              />
              <div className="flex justify-between text-[10px] text-white/25 mt-1 font-mono">
                <span>0.5×</span><span>1.0×</span><span>2.0×</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Display */}
        <Card delay={0.24}>
          <CardHeader icon={Monitor} title="Display" accent={accent} />
          <div className="p-5 space-y-4">
            {[
              { label: "HUD Animations", desc: "Enable orb and panel animations", val: animations, set: setAnimations },
            ].map(({ label, desc, val, set }) => (
              <div key={label} className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-white">{label}</div>
                  <div className="text-xs text-white/35 mt-0.5">{desc}</div>
                </div>
                <button
                  onClick={() => set(!val)}
                  className="relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0"
                  style={{
                    background: val ? accent : "rgba(255,255,255,0.10)",
                    boxShadow: val ? `0 0 12px ${accent}55, inset 0 1px 0 rgba(255,255,255,0.3)` : "inset 0 1px 0 rgba(255,255,255,0.08)",
                    border: `1px solid ${val ? accent + "55" : "rgba(255,255,255,0.12)"}`,
                  }}
                >
                  <motion.div
                    animate={{ x: val ? 24 : 2 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                  />
                </button>
              </div>
            ))}
          </div>
        </Card>

      </div>
    </div>
  );
}
