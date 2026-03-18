/* ─────────────────────────────────────────────────────────────
   JARVIS URL Resolver
   Maps app names / keywords → web URL + optional mobile deep link
   ───────────────────────────────────────────────────────────── */

export interface ResolvedApp {
  name: string;
  url: string;
  mobileScheme?: string;
  androidPackage?: string;
  icon: string;
  color: string;
  category?: string;
}

const APP_MAP: Record<string, ResolvedApp> = {
  // ── Google Suite ──────────────────────────────────────────
  google:            { name: "Google",          url: "https://google.com",                       androidPackage: "com.google.android.googlequicksearchbox", icon: "🔍", color: "#4285f4", category: "Google" },
  gmail:             { name: "Gmail",           url: "https://mail.google.com",                  androidPackage: "com.google.android.gm",                   icon: "📧", color: "#ea4335", category: "Google" },
  "google maps":     { name: "Google Maps",     url: "https://maps.google.com",                  androidPackage: "com.google.android.apps.maps",            icon: "🗺️", color: "#34a853", category: "Google" },
  maps:              { name: "Google Maps",     url: "https://maps.google.com",                  androidPackage: "com.google.android.apps.maps",            icon: "🗺️", color: "#34a853", category: "Google" },
  "google drive":    { name: "Google Drive",   url: "https://drive.google.com",                 androidPackage: "com.google.android.apps.docs",            icon: "📂", color: "#0f9d58", category: "Google" },
  drive:             { name: "Google Drive",   url: "https://drive.google.com",                 androidPackage: "com.google.android.apps.docs",            icon: "📂", color: "#0f9d58", category: "Google" },
  docs:              { name: "Google Docs",    url: "https://docs.google.com",                  androidPackage: "com.google.android.apps.docs",            icon: "📄", color: "#4285f4", category: "Google" },
  sheets:            { name: "Google Sheets",  url: "https://sheets.google.com",                androidPackage: "com.google.android.apps.sheets",          icon: "📊", color: "#34a853", category: "Google" },
  slides:            { name: "Google Slides",  url: "https://slides.google.com",                androidPackage: "com.google.android.apps.presentations",   icon: "📽️", color: "#fbbc04", category: "Google" },
  meet:              { name: "Google Meet",    url: "https://meet.google.com",                  androidPackage: "com.google.android.apps.meetings",        icon: "📹", color: "#00897b", category: "Google" },
  calendar:          { name: "Google Calendar",url: "https://calendar.google.com",              androidPackage: "com.google.android.calendar",             icon: "📅", color: "#4285f4", category: "Google" },
  translate:         { name: "Google Translate",url: "https://translate.google.com",            androidPackage: "com.google.android.apps.translate",       icon: "🌐", color: "#4285f4", category: "Google" },
  "google translate":{ name: "Google Translate",url: "https://translate.google.com",            androidPackage: "com.google.android.apps.translate",       icon: "🌐", color: "#4285f4", category: "Google" },
  photos:            { name: "Google Photos",  url: "https://photos.google.com",                androidPackage: "com.google.android.apps.photos",          icon: "🖼️", color: "#4285f4", category: "Google" },
  "google photos":   { name: "Google Photos",  url: "https://photos.google.com",                androidPackage: "com.google.android.apps.photos",          icon: "🖼️", color: "#4285f4", category: "Google" },
  "play store":      { name: "Play Store",     url: "https://play.google.com",                  androidPackage: "com.android.vending",                     icon: "▶️", color: "#00c853", category: "Google" },
  playstore:         { name: "Play Store",     url: "https://play.google.com",                  androidPackage: "com.android.vending",                     icon: "▶️", color: "#00c853", category: "Google" },
  "google news":     { name: "Google News",    url: "https://news.google.com",                  androidPackage: "com.google.android.apps.magazines",       icon: "📰", color: "#4285f4", category: "Google" },
  "google classroom":{ name: "Google Classroom",url: "https://classroom.google.com",            androidPackage: "com.google.android.apps.classroom",       icon: "🎓", color: "#00796b", category: "Google" },
  "google pay":      { name: "Google Pay",     url: "https://pay.google.com",                  androidPackage: "com.google.android.apps.nbu.paisa.user",  icon: "💳", color: "#4285f4", category: "Finance" },
  gpay:              { name: "Google Pay",     url: "https://pay.google.com",                  androidPackage: "com.google.android.apps.nbu.paisa.user",  icon: "💳", color: "#4285f4", category: "Finance" },
  "google keep":     { name: "Google Keep",    url: "https://keep.google.com",                  androidPackage: "com.google.android.keep",                 icon: "📌", color: "#fbbc04", category: "Productivity" },
  keep:              { name: "Google Keep",    url: "https://keep.google.com",                  androidPackage: "com.google.android.keep",                 icon: "📌", color: "#fbbc04", category: "Productivity" },

  // ── Social Media ─────────────────────────────────────────
  youtube:           { name: "YouTube",        url: "https://youtube.com",                      androidPackage: "com.google.android.youtube",              icon: "▶️", color: "#ff0000", category: "Social" },
  instagram:         { name: "Instagram",      url: "https://instagram.com",                    androidPackage: "com.instagram.android",                   icon: "📸", color: "#e1306c", category: "Social" },
  facebook:          { name: "Facebook",       url: "https://facebook.com",                     androidPackage: "com.facebook.katana",                     icon: "👥", color: "#1877f2", category: "Social" },
  twitter:           { name: "X (Twitter)",    url: "https://x.com",                            androidPackage: "com.twitter.android",                     icon: "𝕏", color: "#000000", category: "Social" },
  x:                 { name: "X (Twitter)",    url: "https://x.com",                            androidPackage: "com.twitter.android",                     icon: "𝕏", color: "#000000", category: "Social" },
  linkedin:          { name: "LinkedIn",       url: "https://linkedin.com",                     androidPackage: "com.linkedin.android",                    icon: "💼", color: "#0a66c2", category: "Social" },
  tiktok:            { name: "TikTok",         url: "https://tiktok.com",                       androidPackage: "com.zhiliaoapp.musically",                 icon: "🎵", color: "#010101", category: "Social" },
  reddit:            { name: "Reddit",         url: "https://reddit.com",                       androidPackage: "com.reddit.frontpage",                    icon: "🤖", color: "#ff4500", category: "Social" },
  snapchat:          { name: "Snapchat",       url: "https://snapchat.com",                     androidPackage: "com.snapchat.android",                    icon: "👻", color: "#fffc00", category: "Social" },
  pinterest:         { name: "Pinterest",      url: "https://pinterest.com",                    androidPackage: "com.pinterest",                           icon: "📌", color: "#e60023", category: "Social" },
  threads:           { name: "Threads",        url: "https://threads.net",                      androidPackage: "com.instagram.barcelona",                  icon: "🧵", color: "#000000", category: "Social" },
  "youtube music":   { name: "YouTube Music",  url: "https://music.youtube.com",                androidPackage: "com.google.android.apps.youtube.music",   icon: "🎵", color: "#ff0000", category: "Entertainment" },
  ytmusic:           { name: "YouTube Music",  url: "https://music.youtube.com",                androidPackage: "com.google.android.apps.youtube.music",   icon: "🎵", color: "#ff0000", category: "Entertainment" },

  // ── Messaging ────────────────────────────────────────────
  whatsapp:          { name: "WhatsApp",       url: "https://web.whatsapp.com",                 androidPackage: "com.whatsapp",                            icon: "💬", color: "#25d366", category: "Messaging" },
  telegram:          { name: "Telegram",       url: "https://web.telegram.org",                 androidPackage: "org.telegram.messenger",                  icon: "✈️", color: "#2aabee", category: "Messaging" },
  discord:           { name: "Discord",        url: "https://discord.com/app",                  androidPackage: "com.discord",                             icon: "🎮", color: "#5865f2", category: "Messaging" },
  slack:             { name: "Slack",          url: "https://slack.com",                        androidPackage: "com.Slack",                               icon: "⚡", color: "#4a154b", category: "Messaging" },
  signal:            { name: "Signal",         url: "https://signal.org",                       androidPackage: "org.thoughtcrime.securesms",              icon: "🔒", color: "#3a76f0", category: "Messaging" },
  messenger:         { name: "Messenger",      url: "https://messenger.com",                    androidPackage: "com.facebook.orca",                       icon: "💬", color: "#0084ff", category: "Messaging" },
  viber:             { name: "Viber",          url: "https://viber.com",                        androidPackage: "com.viber.voip",                          icon: "📞", color: "#7360f2", category: "Messaging" },
  skype:             { name: "Skype",          url: "https://web.skype.com",                    androidPackage: "com.skype.raider",                        icon: "💻", color: "#00aff0", category: "Messaging" },
  "google messages": { name: "Messages",       url: "https://messages.google.com/web",          androidPackage: "com.google.android.apps.messaging",       icon: "💬", color: "#00c853", category: "Messaging" },
  messages:          { name: "Messages",       url: "https://messages.google.com/web",          androidPackage: "com.google.android.apps.messaging",       icon: "💬", color: "#00c853", category: "Messaging" },

  // ── Entertainment ────────────────────────────────────────
  netflix:           { name: "Netflix",        url: "https://netflix.com",                      androidPackage: "com.netflix.mediaclient",                 icon: "🎬", color: "#e50914", category: "Entertainment" },
  spotify:           { name: "Spotify",        url: "https://open.spotify.com",                 androidPackage: "com.spotify.music",                       icon: "🎵", color: "#1db954", category: "Entertainment" },
  "amazon prime":    { name: "Prime Video",    url: "https://primevideo.com",                   androidPackage: "com.amazon.avod.thirdpartyclient",         icon: "🎥", color: "#00a8e0", category: "Entertainment" },
  prime:             { name: "Prime Video",    url: "https://primevideo.com",                   androidPackage: "com.amazon.avod.thirdpartyclient",         icon: "🎥", color: "#00a8e0", category: "Entertainment" },
  "disney plus":     { name: "Disney+",        url: "https://disneyplus.com",                   androidPackage: "com.disney.disneyplus",                    icon: "🏰", color: "#0063e5", category: "Entertainment" },
  disney:            { name: "Disney+",        url: "https://disneyplus.com",                   androidPackage: "com.disney.disneyplus",                    icon: "🏰", color: "#0063e5", category: "Entertainment" },
  twitch:            { name: "Twitch",         url: "https://twitch.tv",                        androidPackage: "tv.twitch.android.app",                   icon: "🟣", color: "#9146ff", category: "Entertainment" },
  hotstar:           { name: "JioCinema",      url: "https://jiocinema.com",                    androidPackage: "in.startv.hotstar",                       icon: "🎬", color: "#1f80e0", category: "Entertainment" },
  "jio cinema":      { name: "JioCinema",      url: "https://jiocinema.com",                    androidPackage: "in.startv.hotstar",                       icon: "🎬", color: "#1f80e0", category: "Entertainment" },
  jiocinema:         { name: "JioCinema",      url: "https://jiocinema.com",                    androidPackage: "in.startv.hotstar",                       icon: "🎬", color: "#1f80e0", category: "Entertainment" },
  "sony liv":        { name: "SonyLIV",        url: "https://sonyliv.com",                      androidPackage: "com.sonyliv",                             icon: "📺", color: "#001dff", category: "Entertainment" },
  sonyliv:           { name: "SonyLIV",        url: "https://sonyliv.com",                      androidPackage: "com.sonyliv",                             icon: "📺", color: "#001dff", category: "Entertainment" },
  "zee5":            { name: "ZEE5",           url: "https://zee5.com",                         androidPackage: "com.graymatrix.did",                      icon: "🎭", color: "#6b2d8b", category: "Entertainment" },
  "hbo max":         { name: "Max",            url: "https://max.com",                          androidPackage: "com.hbo.hbonow",                          icon: "🎬", color: "#5822d0", category: "Entertainment" },
  max:               { name: "Max",            url: "https://max.com",                          androidPackage: "com.hbo.hbonow",                          icon: "🎬", color: "#5822d0", category: "Entertainment" },
  "apple tv":        { name: "Apple TV",       url: "https://tv.apple.com",                     androidPackage: "com.apple.atve.androidtv.appletv",        icon: "🍎", color: "#000000", category: "Entertainment" },
  appletv:           { name: "Apple TV",       url: "https://tv.apple.com",                     androidPackage: "com.apple.atve.androidtv.appletv",        icon: "🍎", color: "#000000", category: "Entertainment" },
  gaana:             { name: "Gaana",          url: "https://gaana.com",                        androidPackage: "com.gaana",                               icon: "🎶", color: "#e72c30", category: "Entertainment" },
  "wynk music":      { name: "Wynk Music",     url: "https://wynk.in",                          androidPackage: "com.bsbportal.music",                     icon: "🎵", color: "#5433ff", category: "Entertainment" },
  "jio saavn":       { name: "JioSaavn",       url: "https://saavn.com",                        androidPackage: "com.jio.media.jiobeats",                  icon: "🎵", color: "#2bc5b4", category: "Entertainment" },
  wynk:              { name: "Wynk Music",     url: "https://wynk.in",                          androidPackage: "com.bsbportal.music",                     icon: "🎵", color: "#5433ff", category: "Entertainment" },
  saavn:             { name: "JioSaavn",       url: "https://saavn.com",                        androidPackage: "com.jio.media.jiobeats",                  icon: "🎵", color: "#2bc5b4", category: "Entertainment" },
  "apple music":     { name: "Apple Music",    url: "https://music.apple.com",                  androidPackage: "com.apple.android.music",                 icon: "🍎", color: "#fa233b", category: "Entertainment" },
  applemusic:        { name: "Apple Music",    url: "https://music.apple.com",                  androidPackage: "com.apple.android.music",                 icon: "🍎", color: "#fa233b", category: "Entertainment" },
  "amazon music":    { name: "Amazon Music",   url: "https://music.amazon.com",                 androidPackage: "com.amazon.mp3",                          icon: "🎵", color: "#00a8e0", category: "Entertainment" },
  amznmusic:         { name: "Amazon Music",   url: "https://music.amazon.com",                 androidPackage: "com.amazon.mp3",                          icon: "🎵", color: "#00a8e0", category: "Entertainment" },
  jiosaavn:          { name: "JioSaavn",       url: "https://saavn.com",                        androidPackage: "com.jio.media.jiobeats",                  icon: "🎵", color: "#2bc5b4", category: "Entertainment" },
  hungama:           { name: "Hungama",        url: "https://hungama.com",                      androidPackage: "com.hungama.myplay.activity",             icon: "🎵", color: "#ff0000", category: "Entertainment" },

  // ── AI Tools ───────────────────────────────────────────
  chatgpt:           { name: "ChatGPT",        url: "https://chatgpt.com",                      androidPackage: "com.openai.chatgpt",                      icon: "🤖", color: "#10a37f", category: "AI" },
  claude:            { name: "Claude",         url: "https://claude.ai",                       androidPackage: "ai.anthropic.claude",                     icon: "🧪", color: "#d97757", category: "AI" },
  gemini:            { name: "Gemini",         url: "https://gemini.google.com",                androidPackage: "com.google.android.apps.bard",            icon: "♊", color: "#4285f4", category: "AI" },
  perplexity:        { name: "Perplexity",     url: "https://perplexity.ai",                   androidPackage: "ai.perplexity.perplexity",                 icon: "🔍", color: "#191919", category: "AI" },
  midjourney:        { name: "Midjourney",     url: "https://midjourney.com",                   androidPackage: "com.midjourney.android",                  icon: "🎨", color: "#ffffff", category: "AI" },
  copilot:           { name: "Microsoft Copilot",url: "https://copilot.microsoft.com",           androidPackage: "com.microsoft.copilot",                   icon: "🤖", color: "#00a8e0", category: "AI" },

  // ── Browsers & Social extras ───────────────────────────────
  brave:             { name: "Brave Browser",  url: "https://brave.com",                        androidPackage: "com.brave.browser",                       icon: "🦁", color: "#ff1b2d", category: "System" },
  opera:             { name: "Opera Browser",  url: "https://opera.com",                        androidPackage: "com.opera.browser",                       icon: "⭕", color: "#ff1b2d", category: "System" },
  edge:              { name: "Edge Browser",   url: "https://microsoft.com/edge",                androidPackage: "com.microsoft.emmx",                      icon: "🌊", color: "#0078d4", category: "System" },
  firefox:           { name: "Firefox Browser",url: "https://firefox.com",                      androidPackage: "org.mozilla.firefox",                     icon: "🦊", color: "#ff9400", category: "System" },
  medium:            { name: "Medium",         url: "https://medium.com",                       androidPackage: "com.medium.reader",                       icon: "Ⓜ️", color: "#000000", category: "News" },
  substack:          { name: "Substack",       url: "https://substack.com",                     androidPackage: "com.substack.substack",                   icon: "🟧", color: "#ff6719", category: "News" },

  // ── Shopping ─────────────────────────────────────────────
  amazon:            { name: "Amazon",         url: "https://amazon.in",                        androidPackage: "in.amazon.mShop.android.shopping",        icon: "🛒", color: "#ff9900", category: "Shopping" },
  flipkart:          { name: "Flipkart",       url: "https://flipkart.com",                     androidPackage: "com.flipkart.android",                    icon: "🛍️", color: "#2874f0", category: "Shopping" },
  ebay:              { name: "eBay",           url: "https://ebay.com",                         androidPackage: "com.ebay.mobile",                         icon: "🏷️", color: "#e53935", category: "Shopping" },
  meesho:            { name: "Meesho",         url: "https://meesho.com",                       androidPackage: "com.meesho.supply",                       icon: "🛒", color: "#9b2fae", category: "Shopping" },
  ajio:              { name: "AJIO",           url: "https://ajio.com",                         androidPackage: "com.ril.ajio",                            icon: "👗", color: "#cc0000", category: "Shopping" },
  myntra:            { name: "Myntra",         url: "https://myntra.com",                       androidPackage: "com.myntra.android",                      icon: "👠", color: "#ff3f6c", category: "Shopping" },
  nykaa:             { name: "Nykaa",          url: "https://nykaa.com",                        androidPackage: "com.fsn.nykaa",                           icon: "💄", color: "#fc2779", category: "Shopping" },
  snapdeal:          { name: "Snapdeal",       url: "https://snapdeal.com",                     androidPackage: "com.snapdeal.main",                       icon: "🏷️", color: "#e40046", category: "Shopping" },
  "jio mart":        { name: "JioMart",        url: "https://jiomart.com",                      androidPackage: "com.jio.jiomart",                         icon: "🛒", color: "#0e6cc4", category: "Shopping" },
  "big basket":      { name: "BigBasket",      url: "https://bigbasket.com",                    androidPackage: "com.bigbasket.grocery",                   icon: "🧺", color: "#84c225", category: "Shopping" },

  // ── Finance ──────────────────────────────────────────────
  paytm:             { name: "Paytm",          url: "https://paytm.com",                        androidPackage: "net.one97.paytm",                         icon: "💰", color: "#002970", category: "Finance" },
  phonepe:           { name: "PhonePe",        url: "https://phonepe.com",                      androidPackage: "com.phonepe.app",                         icon: "💸", color: "#5f259f", category: "Finance" },
  paypal:            { name: "PayPal",         url: "https://paypal.com",                       androidPackage: "com.paypal.android.p2pmobile",            icon: "💳", color: "#003087", category: "Finance" },
  "amazon pay":      { name: "Amazon Pay",     url: "https://pay.amazon.in",                    androidPackage: "in.amazon.mShop.android.shopping",        icon: "💳", color: "#ff9900", category: "Finance" },
  groww:             { name: "Groww",          url: "https://groww.in",                         androidPackage: "com.nextbillion.moneygrow",               icon: "📈", color: "#5367ff", category: "Finance" },
  zerodha:           { name: "Zerodha",        url: "https://kite.zerodha.com",                 androidPackage: "com.zerodha.kite3",                       icon: "📊", color: "#387ed1", category: "Finance" },
  upstox:            { name: "Upstox",         url: "https://upstox.com",                       androidPackage: "in.upstox.caa",                           icon: "📈", color: "#6f42c1", category: "Finance" },
  "cred":            { name: "CRED",           url: "https://cred.club",                        androidPackage: "com.dreamplug.androidapp",                icon: "💎", color: "#121212", category: "Finance" },
  "mobikwik":        { name: "MobiKwik",       url: "https://mobikwik.com",                     androidPackage: "com.mobikwik_new",                        icon: "💵", color: "#0066cc", category: "Finance" },

  // ── Food & Delivery ──────────────────────────────────────
  zomato:            { name: "Zomato",         url: "https://zomato.com",                       androidPackage: "com.application.zomato",                  icon: "🍕", color: "#cb202d", category: "Food" },
  swiggy:            { name: "Swiggy",         url: "https://swiggy.com",                       androidPackage: "in.swiggy.android",                       icon: "🛵", color: "#fc8019", category: "Food" },
  "uber eats":       { name: "Uber Eats",      url: "https://ubereats.com",                     androidPackage: "com.ubercab.eats",                        icon: "🍔", color: "#06c167", category: "Food" },
  ubereats:          { name: "Uber Eats",      url: "https://ubereats.com",                     androidPackage: "com.ubercab.eats",                        icon: "🍔", color: "#06c167", category: "Food" },
  doordash:          { name: "DoorDash",       url: "https://doordash.com",                     androidPackage: "com.dd.doordash",                         icon: "🚀", color: "#ff3008", category: "Food" },
  dunzo:             { name: "Dunzo",          url: "https://dunzo.com",                        androidPackage: "com.dunzo.user",                           icon: "⚡", color: "#00c851", category: "Food" },
  blinkit:           { name: "Blinkit",        url: "https://blinkit.com",                      androidPackage: "com.grofers.customerapp",                  icon: "⚡", color: "#f8e71c", category: "Food" },
  zepto:             { name: "Zepto",          url: "https://zeptonow.com",                     androidPackage: "com.zepto.app",                           icon: "⚡", color: "#8b14ff", category: "Food" },

  // ── Travel ───────────────────────────────────────────────
  uber:              { name: "Uber",           url: "https://uber.com",                         androidPackage: "com.ubercab",                             icon: "🚗", color: "#000000", category: "Travel" },
  ola:               { name: "Ola",            url: "https://olacabs.com",                      androidPackage: "com.olacabs.customer",                    icon: "🛺", color: "#1d6b45", category: "Travel" },
  rapido:            { name: "Rapido",         url: "https://rapido.bike",                      androidPackage: "com.rapido.passenger",                    icon: "🏍️", color: "#f7d000", category: "Travel" },
  airbnb:            { name: "Airbnb",         url: "https://airbnb.com",                       androidPackage: "com.airbnb.android",                      icon: "🏠", color: "#ff5a5f", category: "Travel" },
  makemytrip:        { name: "MakeMyTrip",     url: "https://makemytrip.com",                   androidPackage: "com.makemytrip",                          icon: "✈️", color: "#d02236", category: "Travel" },
  irctc:             { name: "IRCTC",          url: "https://irctc.co.in",                      androidPackage: "cris.org.in.prs.ima",                     icon: "🚂", color: "#0052a5", category: "Travel" },
  "booking.com":     { name: "Booking.com",    url: "https://booking.com",                      androidPackage: "com.booking",                             icon: "🏨", color: "#003580", category: "Travel" },
  "google flights":  { name: "Google Flights", url: "https://flights.google.com",               androidPackage: "com.google.android.apps.travel.deeplink", icon: "✈️", color: "#4285f4", category: "Travel" },
  "red bus":         { name: "RedBus",         url: "https://redbus.in",                        androidPackage: "in.redbus.android",                       icon: "🚌", color: "#d84a47", category: "Travel" },
  yatra:             { name: "Yatra",          url: "https://yatra.com",                        androidPackage: "com.yatra.base",                          icon: "🌏", color: "#ff6600", category: "Travel" },

  // ── Productivity ─────────────────────────────────────────
  notion:            { name: "Notion",         url: "https://notion.so",                        androidPackage: "notion.id",                               icon: "📝", color: "#000000", category: "Productivity" },
  github:            { name: "GitHub",         url: "https://github.com",                       androidPackage: "com.github.android",                      icon: "🐙", color: "#333333", category: "Productivity" },
  figma:             { name: "Figma",          url: "https://figma.com",                        androidPackage: "com.figma.mirror",                        icon: "🎨", color: "#f24e1e", category: "Productivity" },
  trello:            { name: "Trello",         url: "https://trello.com",                       androidPackage: "com.trello",                              icon: "📋", color: "#0052cc", category: "Productivity" },
  zoom:              { name: "Zoom",           url: "https://zoom.us",                          androidPackage: "us.zoom.videomeetings",                   icon: "📹", color: "#2d8cff", category: "Productivity" },
  teams:             { name: "Microsoft Teams",url: "https://teams.microsoft.com",              androidPackage: "com.microsoft.teams",                     icon: "🤝", color: "#6264a7", category: "Productivity" },
  "microsoft teams": { name: "Microsoft Teams",url: "https://teams.microsoft.com",              androidPackage: "com.microsoft.teams",                     icon: "🤝", color: "#6264a7", category: "Productivity" },
  "ms word":         { name: "Word",           url: "https://office.com",                       androidPackage: "com.microsoft.office.word",               icon: "📝", color: "#2b579a", category: "Productivity" },
  word:              { name: "Word",           url: "https://office.com",                       androidPackage: "com.microsoft.office.word",               icon: "📝", color: "#2b579a", category: "Productivity" },
  excel:             { name: "Excel",          url: "https://office.com",                       androidPackage: "com.microsoft.office.excel",              icon: "📊", color: "#217346", category: "Productivity" },
  powerpoint:        { name: "PowerPoint",     url: "https://office.com",                       androidPackage: "com.microsoft.office.powerpoint",         icon: "📽️", color: "#d24726", category: "Productivity" },
  onedrive:          { name: "OneDrive",       url: "https://onedrive.com",                     androidPackage: "com.microsoft.skydrive",                  icon: "☁️", color: "#0078d4", category: "Productivity" },
  outlook:           { name: "Outlook",        url: "https://outlook.com",                      androidPackage: "com.microsoft.office.outlook",            icon: "📧", color: "#0078d4", category: "Productivity" },
  dropbox:           { name: "Dropbox",        url: "https://dropbox.com",                      androidPackage: "com.dropbox.android",                     icon: "📦", color: "#0061ff", category: "Productivity" },
  evernote:          { name: "Evernote",       url: "https://evernote.com",                     androidPackage: "com.evernote",                            icon: "🐘", color: "#00a82d", category: "Productivity" },
  todoist:           { name: "Todoist",        url: "https://todoist.com",                      androidPackage: "com.todoist.android.Todoist",             icon: "✅", color: "#db4035", category: "Productivity" },
  asana:             { name: "Asana",          url: "https://asana.com",                        androidPackage: "com.asana.app",                           icon: "🎯", color: "#fc636b", category: "Productivity" },
  jira:              { name: "Jira",           url: "https://jira.atlassian.com",               androidPackage: "com.atlassian.android.jira.core",         icon: "🔵", color: "#0052cc", category: "Productivity" },
  "canva":           { name: "Canva",          url: "https://canva.com",                        androidPackage: "com.canva.editor",                        icon: "🎨", color: "#7c3af5", category: "Productivity" },

  // ── Android System Apps ───────────────────────────────────
  camera:            { name: "Camera",         url: "about:blank",                              androidPackage: "com.android.camera2",                     icon: "📷", color: "#9aa0a6", category: "System" },
  phone:             { name: "Phone",          url: "tel:",                                      androidPackage: "com.android.dialer",                      icon: "📞", color: "#00c853", category: "System" },
  contacts:          { name: "Contacts",       url: "about:blank",                              androidPackage: "com.android.contacts",                    icon: "👤", color: "#4285f4", category: "System" },
  settings:          { name: "Settings",       url: "about:blank",                              androidPackage: "com.android.settings",                    icon: "⚙️", color: "#9aa0a6", category: "System" },
  calculator:        { name: "Calculator",     url: "about:blank",                              androidPackage: "com.google.android.calculator",           icon: "🔢", color: "#607d8b", category: "System" },
  clock:             { name: "Clock",          url: "about:blank",                              androidPackage: "com.google.android.deskclock",            icon: "⏰", color: "#4db6ac", category: "System" },
  gallery:           { name: "Gallery",        url: "https://photos.google.com",                androidPackage: "com.google.android.apps.photos",          icon: "🖼️", color: "#4285f4", category: "System" },
  files:             { name: "Files",          url: "about:blank",                              androidPackage: "com.google.android.documentsui",          icon: "📁", color: "#607d8b", category: "System" },
  chrome:            { name: "Chrome",         url: "https://google.com",                       androidPackage: "com.android.chrome",                      icon: "🌐", color: "#4285f4", category: "System" },

  // ── Health & Fitness ─────────────────────────────────────
  "health connect":  { name: "Health Connect", url: "about:blank",                              androidPackage: "com.google.android.apps.healthdata",      icon: "💚", color: "#0f9d58", category: "Health" },
  "google fit":      { name: "Google Fit",     url: "https://fit.google.com",                   androidPackage: "com.google.android.apps.fitness",         icon: "🏃", color: "#00c853", category: "Health" },
  strava:            { name: "Strava",         url: "https://strava.com",                       androidPackage: "com.strava",                              icon: "🏅", color: "#fc4c02", category: "Health" },
  "myfitnesspal":    { name: "MyFitnessPal",   url: "https://myfitnesspal.com",                 androidPackage: "com.myfitnesspal.android",                icon: "🥗", color: "#0094cd", category: "Health" },
  healthify:         { name: "HealthifyMe",    url: "https://healthifyme.com",                  androidPackage: "com.healthifyme.basic",                   icon: "💪", color: "#00b86b", category: "Health" },

  // ── Games ────────────────────────────────────────────────
  "pubg mobile":     { name: "BGMI / PUBG",    url: "https://pubgmobile.com",                   androidPackage: "com.pubg.imobile",                        icon: "🎮", color: "#f7941d", category: "Games" },
  bgmi:              { name: "BGMI",           url: "https://battlegroundsmobileindia.com",     androidPackage: "com.pubg.imobile",                        icon: "🎮", color: "#f7941d", category: "Games" },
  "free fire":       { name: "Free Fire",      url: "https://freefire.garena.com",              androidPackage: "com.dts.freefireth",                      icon: "🔥", color: "#ff6600", category: "Games" },
  roblox:            { name: "Roblox",         url: "https://roblox.com",                       androidPackage: "com.roblox.client",                       icon: "🎮", color: "#e20c21", category: "Games" },
  "clash of clans":  { name: "Clash of Clans", url: "https://clashofclans.com",                 androidPackage: "com.supercell.clashofclans",              icon: "⚔️", color: "#0a5c36", category: "Games" },
  "ludo king":       { name: "Ludo King",      url: "https://ludoking.com",                     androidPackage: "com.gametion.ludoking",                   icon: "🎲", color: "#00b3ff", category: "Games" },

  // ── News ─────────────────────────────────────────────────
  "bbc news":        { name: "BBC News",        url: "https://bbc.com/news",                    androidPackage: "bbc.mobile.news.ww",                      icon: "📰", color: "#bb1919", category: "News" },
  cnn:               { name: "CNN",             url: "https://cnn.com",                         androidPackage: "com.cnn.mobile.android.phone.two",        icon: "📺", color: "#cc0000", category: "News" },
  "times of india":  { name: "Times of India",  url: "https://timesofindia.com",                androidPackage: "com.toi.reader.activities",               icon: "📰", color: "#c0392b", category: "News" },
  inshorts:          { name: "Inshorts",        url: "https://inshorts.com",                    androidPackage: "com.nis.app",                             icon: "📰", color: "#e53935", category: "News" },
  "ndtv":            { name: "NDTV",            url: "https://ndtv.com",                        androidPackage: "com.july.ndtv",                           icon: "📺", color: "#c0392b", category: "News" },
};

/** Resolve a raw app name or URL string into a ResolvedApp */
export function resolveApp(input: string): ResolvedApp | null {
  if (!input) return null;
  const key = input.toLowerCase().trim().replace(/['"]/g, "");

  // 1. Exact key match
  if (APP_MAP[key]) return APP_MAP[key];

  // 2. Label-based match (mirrors Android's getApplicationLabel approach)
  for (const app of Object.values(APP_MAP)) {
    if (app.name.toLowerCase() === key) return app;
  }

  // 3. Partial key match (key contains map entry or vice-versa)
  for (const [mapKey, app] of Object.entries(APP_MAP)) {
    if (key.length > 2 && (key.includes(mapKey) || mapKey.includes(key))) return app;
  }

  // 4. Partial label match (mirrors Android fuzzy label search)
  for (const app of Object.values(APP_MAP)) {
    const label = app.name.toLowerCase();
    if (key.length > 2 && (label.includes(key) || key.includes(label))) return app;
  }

  // 5. Word-boundary match — any word in the query matches a key
  const words = key.split(/\s+/).filter(w => w.length > 2);
  for (const word of words) {
    if (APP_MAP[word]) return APP_MAP[word];
    for (const app of Object.values(APP_MAP)) {
      if (app.name.toLowerCase().includes(word)) return app;
    }
  }

  // 6. Domain detection
  if (key.includes(".") && !key.includes(" ")) {
    const url = key.startsWith("http") ? key : `https://${key}`;
    const domain = key.replace(/^https?:\/\//, "").replace(/\/.*/, "").replace("www.", "");
    return { name: domain, url, icon: "🌐", color: "#00fff7" };
  }

  // 7. Single-word fallback → Google search for "open X"
  if (key.length > 0 && !key.includes(" ")) {
    return {
      name: input,
      url: `https://www.google.com/search?q=open+${encodeURIComponent(input)}`,
      icon: "🔍",
      color: "#4285f4"
    };
  }

  return null;
}

/**
 * Android-style direct command parser.
 * Mirrors handleCommand() + openAppByName() from Android.
 * Detects "open X / launch X / go to X / show X / start X" in plain user text
 * and returns the resolved app — without needing AI to generate an [OPEN:] tag.
 */
const OPEN_COMMAND_PATTERN = /^(?:open|launch|go\s+to|show|start|load|run|check|visit)\s+(.+)$/i;

export function parseUserCommand(text: string): ResolvedApp | null {
  const trimmed = text.trim();
  const match = trimmed.match(OPEN_COMMAND_PATTERN);
  if (!match) return null;

  const target = match[1].trim();

  // Direct URL pasted by user
  if (/^https?:\/\//i.test(target)) {
    const domain = target.replace(/^https?:\/\//, "").replace(/\/.*/, "").replace("www.", "");
    return { name: domain, url: target, icon: "🌐", color: "#00fff7" };
  }

  return resolveApp(target);
}

/** Build Google search URL */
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

/** Pick the best URL for the current platform.
 *  On Android, builds a proper intent:// URI so the system can launch the
 *  native app — exactly like Android's PackageManager.getLaunchIntentForPackage().
 *  Falls back to the web URL when the app is not installed (via S.browser_fallback_url).
 */
export function getLaunchUrl(app: ResolvedApp): string {
  const ua = navigator.userAgent;
  const isAndroid = /Android/i.test(ua);

  if (isAndroid && app.androidPackage) {
    const fallback = encodeURIComponent(app.url);
    // Full intent URI: action=MAIN, category=LAUNCHER, package, fallback URL
    return (
      `intent://#Intent;` +
      `action=android.intent.action.MAIN;` +
      `category=android.intent.category.LAUNCHER;` +
      `package=${app.androidPackage};` +
      `S.browser_fallback_url=${fallback};` +
      `end`
    );
  }

  if (app.mobileScheme && /iPhone|iPad/i.test(ua)) {
    return app.mobileScheme;
  }

  return app.url;
}

/** Get all apps as a flat array */
export function getAllApps(): ResolvedApp[] {
  const seen = new Set<string>();
  return Object.values(APP_MAP).filter(app => {
    if (seen.has(app.name)) return false;
    seen.add(app.name);
    return true;
  });
}

/** Get all unique categories */
export const APP_CATEGORIES = [
  "All", "Google", "Social", "Messaging", "Entertainment",
  "Shopping", "Finance", "Food", "Travel", "Productivity",
  "AI", "System", "Health", "Games", "News",
] as const;

export type AppCategory = typeof APP_CATEGORIES[number];
