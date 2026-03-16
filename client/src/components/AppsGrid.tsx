import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, Smartphone, Clock } from "lucide-react";
import { getAllApps, getLaunchUrl, APP_CATEGORIES, type AppCategory, type ResolvedApp } from "@/lib/urlResolver";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  accent: string;
}

const CATEGORY_ICONS: Record<string, string> = {
  All: "🌐", Google: "🔵", Social: "📱", Messaging: "💬",
  Entertainment: "🎬", Shopping: "🛒", Finance: "💰", Food: "🍕",
  Travel: "✈️", Productivity: "💼", System: "⚙️", Health: "💪",
  Games: "🎮", News: "📰", AI: "🤖",
};

function AppTile({ app, accent }: { app: ResolvedApp; accent: string }) {
  const [pressed, setPressed] = useState(false);
  const url = getLaunchUrl(app);

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        try {
          const recent = JSON.parse(localStorage.getItem("jarvis_recent_apps") || "[]");
          const updated = [app.name, ...recent.filter((n: string) => n !== app.name)].slice(0, 8);
          localStorage.setItem("jarvis_recent_apps", JSON.stringify(updated));
          window.dispatchEvent(new CustomEvent("jarvis_recent_apps_update"));
        } catch (e) {}
      }}
      data-testid={`app-tile-${app.name.toLowerCase().replace(/\s+/g, "-")}`}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      whileTap={{ scale: 0.9 }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      className="flex flex-col items-center gap-1.5 p-2 rounded-2xl cursor-pointer transition-all select-none"
      style={{
        background: pressed ? `${app.color}22` : "rgba(255,255,255,0.03)",
        border: `1px solid ${pressed ? app.color + "66" : "rgba(255,255,255,0.07)"}`,
        boxShadow: pressed ? `0 0 16px ${app.color}44` : "none",
      }}
    >
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
        style={{
          background: `${app.color}18`,
          border: `1px solid ${app.color}33`,
          boxShadow: `0 4px 12px ${app.color}22`,
          fontSize: 24,
        }}
      >
        {app.icon}
      </div>
      <span
        className="text-[9px] font-semibold text-center leading-tight max-w-[56px] truncate"
        style={{ color: "rgba(255,255,255,0.7)" }}
      >
        {app.name}
      </span>
    </motion.a>
  );
}

export function AppsGrid({ isOpen, onClose, accent }: Props) {
  const [activeCategory, setActiveCategory] = useState<AppCategory>("All");
  const [search, setSearch] = useState("");

  const allApps = useMemo(() => getAllApps(), []);

  const recentApps = useMemo(() => {
    try {
      const names = JSON.parse(localStorage.getItem("jarvis_recent_apps") || "[]");
      return names
        .map((name: string) => allApps.find(a => a.name === name))
        .filter(Boolean) as ResolvedApp[];
    } catch {
      return [];
    }
  }, [allApps, isOpen]);

  const filtered = useMemo(() => {
    let apps = allApps;
    if (activeCategory !== "All") {
      apps = apps.filter(a => a.category === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      apps = apps.filter(a => a.name.toLowerCase().includes(q) || (a.category ?? "").toLowerCase().includes(q));
    }
    return apps;
  }, [allApps, activeCategory, search]);

  const isAndroid = /Android/i.test(navigator.userAgent);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-40"
            style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="absolute bottom-0 left-0 right-0 z-50 flex flex-col overflow-hidden"
            style={{
              height: "82%",
              borderRadius: "24px 24px 0 0",
              background: "linear-gradient(180deg, #001a1a 0%, #000d0d 100%)",
              border: `1px solid ${accent}28`,
              borderBottom: "none",
              boxShadow: `0 -8px 48px rgba(0,0,0,0.8), 0 0 40px ${accent}14`,
            }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full" style={{ background: `${accent}33` }} />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-4 pb-3 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Smartphone size={16} style={{ color: accent }} />
                <span
                  className="text-sm font-bold tracking-widest"
                  style={{ color: accent, fontFamily: "'Orbitron', monospace" }}
                >
                  APPS
                </span>
                {isAndroid && (
                  <span
                    className="text-[8px] px-1.5 py-0.5 rounded-full font-semibold tracking-wider"
                    style={{ background: `${accent}18`, border: `1px solid ${accent}33`, color: `${accent}aa` }}
                  >
                    ANDROID
                  </span>
                )}
              </div>
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={onClose}
                data-testid="button-close-apps"
                className="p-1.5 rounded-xl"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
              >
                <X size={16} />
              </motion.button>
            </div>

            {/* Search bar */}
            <div className="px-4 pb-3 flex-shrink-0">
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${accent}22` }}
              >
                <Search size={13} style={{ color: `${accent}66`, flexShrink: 0 }} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search apps..."
                  data-testid="input-search-apps"
                  className="flex-1 bg-transparent outline-none text-[12px]"
                  style={{ color: "rgba(255,255,255,0.8)", fontFamily: "'Orbitron', monospace", caretColor: accent }}
                />
                {search && (
                  <button onClick={() => setSearch("")} style={{ color: `${accent}55` }}>
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* Category pills */}
            <div className="px-3 pb-3 flex-shrink-0">
              <div className="flex gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
                {APP_CATEGORIES.map(cat => (
                  <motion.button
                    key={cat}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setActiveCategory(cat)}
                    data-testid={`button-category-${cat.toLowerCase()}`}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-full flex-shrink-0 text-[9px] font-bold tracking-wide transition-all"
                    style={{
                      background: activeCategory === cat ? `${accent}22` : "rgba(255,255,255,0.04)",
                      border: `1px solid ${activeCategory === cat ? accent + "55" : "rgba(255,255,255,0.08)"}`,
                      color: activeCategory === cat ? accent : "rgba(255,255,255,0.4)",
                      boxShadow: activeCategory === cat ? `0 0 10px ${accent}28` : "none",
                    }}
                  >
                    <span style={{ fontSize: 10 }}>{CATEGORY_ICONS[cat]}</span>
                    {cat}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Apps grid */}
            <div
              className="flex-1 overflow-y-auto px-3 pb-6"
              style={{ scrollbarWidth: "none" }}
            >
              {search.trim() === "" && activeCategory === "All" && recentApps.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-1.5 mb-3 px-1 text-white/35">
                    <Clock size={10} />
                    <span className="text-[8px] font-bold tracking-[0.2em] uppercase">Recently Opened</span>
                  </div>
                  <div
                    className="grid gap-2"
                    style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
                  >
                    {recentApps.map((app) => (
                      <AppTile key={`recent-${app.name}`} app={app} accent={accent} />
                    ))}
                  </div>
                  <div className="mt-6 border-t border-white/5 pt-4 flex items-center gap-1.5 px-1 text-white/35 mb-3">
                    <span className="text-[8px] font-bold tracking-[0.2em] uppercase">All Applications</span>
                  </div>
                </div>
              )}

              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 gap-2">
                  <span style={{ fontSize: 28 }}>🔍</span>
                  <span className="text-[10px] tracking-widest" style={{ color: `${accent}44` }}>
                    NO APPS FOUND
                  </span>
                </div>
              ) : (
                <motion.div
                  className="grid gap-2"
                  style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
                  layout
                >
                  {filtered.map((app, i) => (
                    <motion.div
                      key={app.name}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: Math.min(i * 0.02, 0.3), duration: 0.2 }}
                      layout
                    >
                      <AppTile app={app} accent={accent} />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Footer tip */}
            <div
              className="flex items-center justify-center gap-1 py-2 flex-shrink-0"
              style={{ borderTop: `1px solid ${accent}12` }}
            >
              <span className="text-[8px] tracking-widest" style={{ color: `${accent}33` }}>
                {isAndroid ? "TAP TO OPEN APP · ANDROID DEEP LINKS ENABLED" : "TAP TO OPEN IN BROWSER"}
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
