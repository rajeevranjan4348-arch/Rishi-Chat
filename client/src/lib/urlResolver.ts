/* ─────────────────────────────────────────────────────────────
   JARVIS URL Resolver
   Maps app names / keywords → web URL + optional mobile deep link
   ───────────────────────────────────────────────────────────── */

export interface ResolvedApp {
  name: string;
  url: string;
  mobileScheme?: string; // deep-link URI for native app on mobile
  icon: string;          // emoji icon
  color: string;         // brand color
}

const APP_MAP: Record<string, ResolvedApp> = {
  // ── Search / Google ──────────────────────────────────────
  google:      { name: "Google",        url: "https://google.com",                icon: "🔍", color: "#4285f4" },
  gmail:       { name: "Gmail",         url: "https://mail.google.com",           mobileScheme: "googlegmail://", icon: "📧", color: "#ea4335" },
  "google maps": { name: "Google Maps", url: "https://maps.google.com",           mobileScheme: "comgooglemaps://", icon: "🗺", color: "#34a853" },
  maps:        { name: "Google Maps",   url: "https://maps.google.com",           mobileScheme: "comgooglemaps://", icon: "🗺", color: "#34a853" },
  "google drive": { name: "Google Drive", url: "https://drive.google.com",        mobileScheme: "googledrive://", icon: "📂", color: "#0f9d58" },
  drive:       { name: "Google Drive",  url: "https://drive.google.com",          mobileScheme: "googledrive://", icon: "📂", color: "#0f9d58" },
  docs:        { name: "Google Docs",   url: "https://docs.google.com",           icon: "📄", color: "#4285f4" },
  sheets:      { name: "Google Sheets", url: "https://sheets.google.com",         icon: "📊", color: "#34a853" },
  slides:      { name: "Google Slides", url: "https://slides.google.com",         icon: "📽", color: "#fbbc04" },
  meet:        { name: "Google Meet",   url: "https://meet.google.com",           icon: "📹", color: "#00897b" },
  calendar:    { name: "Google Calendar", url: "https://calendar.google.com",     mobileScheme: "calshow://", icon: "📅", color: "#4285f4" },
  "google translate": { name: "Translate", url: "https://translate.google.com",   icon: "🌐", color: "#4285f4" },
  translate:   { name: "Google Translate", url: "https://translate.google.com",   icon: "🌐", color: "#4285f4" },

  // ── Social Media ─────────────────────────────────────────
  youtube:     { name: "YouTube",       url: "https://youtube.com",               mobileScheme: "youtube://", icon: "▶", color: "#ff0000" },
  instagram:   { name: "Instagram",     url: "https://instagram.com",             mobileScheme: "instagram://", icon: "📸", color: "#e1306c" },
  facebook:    { name: "Facebook",      url: "https://facebook.com",              mobileScheme: "fb://", icon: "👥", color: "#1877f2" },
  twitter:     { name: "X (Twitter)",   url: "https://x.com",                     mobileScheme: "twitter://", icon: "𝕏", color: "#000000" },
  x:           { name: "X (Twitter)",   url: "https://x.com",                     mobileScheme: "twitter://", icon: "𝕏", color: "#000000" },
  linkedin:    { name: "LinkedIn",      url: "https://linkedin.com",              mobileScheme: "linkedin://", icon: "💼", color: "#0a66c2" },
  tiktok:      { name: "TikTok",        url: "https://tiktok.com",                mobileScheme: "tiktok://", icon: "🎵", color: "#010101" },
  reddit:      { name: "Reddit",        url: "https://reddit.com",                mobileScheme: "reddit://", icon: "🤖", color: "#ff4500" },
  snapchat:    { name: "Snapchat",      url: "https://snapchat.com",              mobileScheme: "snapchat://", icon: "👻", color: "#fffc00" },
  pinterest:   { name: "Pinterest",     url: "https://pinterest.com",             mobileScheme: "pinterest://", icon: "📌", color: "#e60023" },

  // ── Messaging ────────────────────────────────────────────
  whatsapp:    { name: "WhatsApp",      url: "https://web.whatsapp.com",          mobileScheme: "whatsapp://", icon: "💬", color: "#25d366" },
  telegram:    { name: "Telegram",      url: "https://web.telegram.org",          mobileScheme: "tg://", icon: "✈", color: "#2aabee" },
  discord:     { name: "Discord",       url: "https://discord.com/app",           mobileScheme: "discord://", icon: "🎮", color: "#5865f2" },
  slack:       { name: "Slack",         url: "https://slack.com",                 mobileScheme: "slack://", icon: "⚡", color: "#4a154b" },
  signal:      { name: "Signal",        url: "https://signal.org",                mobileScheme: "sgnl://", icon: "🔒", color: "#3a76f0" },
  messenger:   { name: "Messenger",     url: "https://messenger.com",             mobileScheme: "fb-messenger://", icon: "💬", color: "#0084ff" },

  // ── Entertainment ────────────────────────────────────────
  netflix:     { name: "Netflix",       url: "https://netflix.com",               mobileScheme: "nflx://", icon: "🎬", color: "#e50914" },
  spotify:     { name: "Spotify",       url: "https://open.spotify.com",          mobileScheme: "spotify://", icon: "🎵", color: "#1db954" },
  "amazon prime": { name: "Prime Video", url: "https://primevideo.com",           icon: "🎥", color: "#00a8e0" },
  prime:       { name: "Prime Video",   url: "https://primevideo.com",            icon: "🎥", color: "#00a8e0" },
  "disney plus": { name: "Disney+",     url: "https://disneyplus.com",            icon: "🏰", color: "#0063e5" },
  disney:      { name: "Disney+",       url: "https://disneyplus.com",            icon: "🏰", color: "#0063e5" },
  twitch:      { name: "Twitch",        url: "https://twitch.tv",                 mobileScheme: "twitch://", icon: "🟣", color: "#9146ff" },

  // ── Shopping ─────────────────────────────────────────────
  amazon:      { name: "Amazon",        url: "https://amazon.com",                mobileScheme: "com.amazon.mobile.shopping://", icon: "🛒", color: "#ff9900" },
  flipkart:    { name: "Flipkart",      url: "https://flipkart.com",              mobileScheme: "flipkart://", icon: "🛍", color: "#2874f0" },
  ebay:        { name: "eBay",          url: "https://ebay.com",                  icon: "🏷", color: "#e53238" },
  meesho:      { name: "Meesho",        url: "https://meesho.com",                icon: "🛒", color: "#9b2fae" },

  // ── Productivity ─────────────────────────────────────────
  notion:      { name: "Notion",        url: "https://notion.so",                 mobileScheme: "notion://", icon: "📝", color: "#000000" },
  github:      { name: "GitHub",        url: "https://github.com",                icon: "🐙", color: "#333333" },
  figma:       { name: "Figma",         url: "https://figma.com",                 icon: "🎨", color: "#f24e1e" },
  trello:      { name: "Trello",        url: "https://trello.com",                mobileScheme: "trello://", icon: "📋", color: "#0052cc" },
  zoom:        { name: "Zoom",          url: "https://zoom.us",                   mobileScheme: "zoomus://", icon: "📹", color: "#2d8cff" },
  teams:       { name: "Microsoft Teams", url: "https://teams.microsoft.com",     mobileScheme: "msteams://", icon: "🤝", color: "#6264a7" },

  // ── Finance ──────────────────────────────────────────────
  "google pay":  { name: "Google Pay",  url: "https://pay.google.com",            mobileScheme: "googlepay://", icon: "💳", color: "#4285f4" },
  gpay:          { name: "Google Pay",  url: "https://pay.google.com",            mobileScheme: "googlepay://", icon: "💳", color: "#4285f4" },
  paytm:         { name: "Paytm",       url: "https://paytm.com",                 mobileScheme: "paytmmp://", icon: "💰", color: "#002970" },
  phonepe:       { name: "PhonePe",     url: "https://phonepe.com",               mobileScheme: "phonepe://", icon: "💸", color: "#5f259f" },
  paypal:        { name: "PayPal",      url: "https://paypal.com",                mobileScheme: "paypal://", icon: "💳", color: "#003087" },

  // ── News ─────────────────────────────────────────────────
  "bbc news":  { name: "BBC News",      url: "https://bbc.com/news",              icon: "📰", color: "#bb1919" },
  cnn:         { name: "CNN",           url: "https://cnn.com",                   icon: "📺", color: "#cc0000" },

  // ── Travel ───────────────────────────────────────────────
  uber:        { name: "Uber",          url: "https://uber.com",                  mobileScheme: "uber://", icon: "🚗", color: "#000000" },
  ola:         { name: "Ola",           url: "https://olacabs.com",               icon: "🛺", color: "#1d6b45" },
  airbnb:      { name: "Airbnb",        url: "https://airbnb.com",                mobileScheme: "airbnb://", icon: "🏠", color: "#ff5a5f" },

  // ── Default fallback ─────────────────────────────────────
  settings:    { name: "Settings",      url: "about:blank",                       mobileScheme: "app-settings://", icon: "⚙", color: "#888888" },
};

/** Resolve a raw app name or URL string into a ResolvedApp */
export function resolveApp(input: string): ResolvedApp | null {
  if (!input) return null;
  const key = input.toLowerCase().trim().replace(/['"]/g, "");

  // Exact match
  if (APP_MAP[key]) return APP_MAP[key];

  // Partial match: check if any key is contained in the input
  for (const [mapKey, app] of Object.entries(APP_MAP)) {
    if (key.includes(mapKey) || mapKey.includes(key)) return app;
  }

  // If it looks like a bare domain / URL, wrap it
  if (key.includes(".") && !key.includes(" ")) {
    const url = key.startsWith("http") ? key : `https://${key}`;
    const domain = key.replace(/^https?:\/\//, "").replace(/\/.*/, "").replace("www.", "");
    return { name: domain, url, icon: "🌐", color: "#00fff7" };
  }

  return null;
}

/** Parse a Google search URL when the intent is "search X on Google" */
export function buildGoogleSearch(query: string): ResolvedApp {
  const encoded = encodeURIComponent(query);
  return {
    name: `Search: "${query}"`,
    url: `https://www.google.com/search?q=${encoded}`,
    icon: "🔍",
    color: "#4285f4",
  };
}

/** Extract [OPEN:...] tags from AI response text */
export function extractOpenTags(text: string): { cleanText: string; apps: ResolvedApp[] } {
  const regex = /\[OPEN(?::([^\]]+))?\]/gi;
  const apps: ResolvedApp[] = [];
  const cleanText = text.replace(regex, (_, value) => {
    if (!value) return "";
    const resolved = resolveApp(value.trim()) ?? {
      name: value.trim(),
      url: value.trim().startsWith("http") ? value.trim() : `https://${value.trim()}`,
      icon: "🌐",
      color: "#00fff7",
    };
    apps.push(resolved);
    return "";
  }).trim();
  return { cleanText, apps };
}

/** Pick the best URL for the current platform */
export function getLaunchUrl(app: ResolvedApp): string {
  // On mobile (iOS/Android) try deep link first, fall back to web
  const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
  return (isMobile && app.mobileScheme) ? app.mobileScheme : app.url;
}
