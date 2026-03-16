/* ─────────────────────────────────────────────────────────────────────────
   RishiCommandEngine  —  Web equivalent of Android RishiCommandEngine.java
   Handles: WiFi · Bluetooth · Flashlight · Music · Search · AppLauncher
   ───────────────────────────────────────────────────────────────────────── */

import { resolveApp, getLaunchUrl, buildGoogleSearch } from "./urlResolver";

export interface CommandResult {
  success: boolean;
  message: string;
  speak: string;
  category: "wifi" | "bluetooth" | "flashlight" | "music" | "search" | "app" | "unknown";
}

/* ────────────────────────────────────────────────────────────
   DeviceController — mirrors DeviceController.java
   ─────────────────────────────────────────────────────────── */
const DeviceController = {

  /** setWifi() — Web can read network state but cannot toggle WiFi.
   *  Shows live network info instead. */
  async setWifi(state: boolean): Promise<CommandResult> {
    const online = navigator.onLine;
    const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    const type = conn?.type || conn?.effectiveType || "unknown";
    const downlink = conn?.downlink ? `${conn.downlink} Mbps` : "—";

    const statusLines = [
      `**WiFi ${state ? "ON" : "OFF"}** command received.`,
      "",
      `| Property | Value |`,
      `|---|---|`,
      `| Network | ${online ? "🟢 CONNECTED" : "🔴 OFFLINE"} |`,
      `| Type | ${type.toUpperCase()} |`,
      `| Speed | ${downlink} |`,
      "",
      `_Direct WiFi toggle requires native device permissions._`,
    ].join("\n");

    return {
      success: true,
      message: statusLines,
      speak: `WiFi ${state ? "on" : "off"} command received. Network is ${online ? "connected" : "offline"}.`,
      category: "wifi",
    };
  },

  /** setBluetooth() — Uses Web Bluetooth API */
  async setBluetooth(state: boolean): Promise<CommandResult> {
    if (state) {
      if (!("bluetooth" in navigator)) {
        return {
          success: false,
          message: "⚠️ Web Bluetooth API is not available in this browser.\n\n_Use Chrome on Android or desktop for Bluetooth support._",
          speak: "Bluetooth API not available.",
          category: "bluetooth",
        };
      }
      try {
        await (navigator as any).bluetooth.requestDevice({ acceptAllDevices: true });
        return {
          success: true,
          message: "🔵 **Bluetooth ON** — Device picker opened successfully.",
          speak: "Bluetooth activated.",
          category: "bluetooth",
        };
      } catch (err: any) {
        if (err?.name === "NotFoundError") {
          return {
            success: true,
            message: "🔵 **Bluetooth scan complete.** No device was selected.",
            speak: "Bluetooth scan complete.",
            category: "bluetooth",
          };
        }
        return {
          success: false,
          message: `🔵 Bluetooth: ${err?.message || "User cancelled or unavailable."}`,
          speak: "Bluetooth unavailable.",
          category: "bluetooth",
        };
      }
    }
    return {
      success: true,
      message: "🔵 **Bluetooth OFF** command received.\n\n_Disabling Bluetooth requires native device permissions._",
      speak: "Bluetooth off command received.",
      category: "bluetooth",
    };
  },

  /** flashlight() — Uses Camera API torch mode (works on Android Chrome) */
  async flashlight(on: boolean): Promise<CommandResult> {
    try {
      if (on) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        const track = stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities() as any;
        if (!capabilities?.torch) {
          stream.getTracks().forEach(t => t.stop());
          return {
            success: false,
            message: "🔦 Torch not supported on this device/browser.\n\n_Use Android Chrome for flashlight support._",
            speak: "Flashlight not supported on this device.",
            category: "flashlight",
          };
        }
        await track.applyConstraints({ advanced: [{ torch: true } as any] });
        (window as any).__rishibot_flashStream = stream;
        (window as any).__rishibot_flashTrack = track;
        return {
          success: true,
          message: "🔦 **Flashlight ON** — torch activated.",
          speak: "Flashlight on, sir.",
          category: "flashlight",
        };
      } else {
        const stream: MediaStream | undefined = (window as any).__rishibot_flashStream;
        const track: MediaStreamTrack | undefined = (window as any).__rishibot_flashTrack;
        if (track) {
          await (track as any).applyConstraints({ advanced: [{ torch: false }] });
          stream?.getTracks().forEach(t => t.stop());
          (window as any).__rishibot_flashStream = undefined;
          (window as any).__rishibot_flashTrack = undefined;
        }
        return {
          success: true,
          message: "🔦 **Flashlight OFF** — torch deactivated.",
          speak: "Flashlight off, sir.",
          category: "flashlight",
        };
      }
    } catch (err: any) {
      return {
        success: false,
        message: `🔦 Flashlight error: ${err?.message || "Camera access denied."}\n\n_Grant camera permission and try again._`,
        speak: "Flashlight unavailable. Camera access required.",
        category: "flashlight",
      };
    }
  },
};

/* ────────────────────────────────────────────────────────────
   MediaController — mirrors MediaController.java
   ─────────────────────────────────────────────────────────── */
const MediaController = {
  playMusic(): CommandResult {
    window.open("https://open.spotify.com", "_blank", "noopener,noreferrer");
    return {
      success: true,
      message: "🎵 **Music playing** — Opening Spotify for you, sir.",
      speak: "Opening music, sir.",
      category: "music",
    };
  },
};

/* ────────────────────────────────────────────────────────────
   InternetController — mirrors InternetController.java
   ─────────────────────────────────────────────────────────── */
const InternetController = {
  search(query: string): CommandResult {
    const q = query.trim();
    const s = buildGoogleSearch(q);
    window.open(s.url, "_blank", "noopener,noreferrer");
    return {
      success: true,
      message: `🔍 **Searching Google** for: "${q}"`,
      speak: `Searching for ${q}, sir.`,
      category: "search",
    };
  },
};

/* ────────────────────────────────────────────────────────────
   AppController — mirrors AppController.java
   ─────────────────────────────────────────────────────────── */
const AppController = {
  openApp(name: string): CommandResult | null {
    const resolved = resolveApp(name);
    if (!resolved) return null;
    const url = getLaunchUrl(resolved);
    window.open(url, "_blank", "noopener,noreferrer");
    
    // Track recently opened app
    try {
      const recent = JSON.parse(localStorage.getItem("jarvis_recent_apps") || "[]");
      const updated = [resolved.name, ...recent.filter((n: string) => n !== resolved.name)].slice(0, 8);
      localStorage.setItem("jarvis_recent_apps", JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("jarvis_recent_apps_update"));
    } catch {}

    const isAndroid = /Android/i.test(navigator.userAgent);
    return {
      success: true,
      message: isAndroid && resolved.androidPackage
        ? `${resolved.icon} **${resolved.name}** launching on your device.\n\n\`${resolved.androidPackage}\``
        : `${resolved.icon} **${resolved.name}** opened for you, sir.`,
      speak: `Opening ${resolved.name}, sir.`,
      category: "app",
    };
  },
};

/* ────────────────────────────────────────────────────────────
   RishiCommandEngine.execute() — central dispatcher
   Strips "Rishi / Jarvis / hey" prefix, then routes command.
   ─────────────────────────────────────────────────────────── */
export async function executeCommand(raw: string): Promise<CommandResult | null> {
  const lower = raw.toLowerCase().trim();

  // Strip assistant name prefix (mirrors Android command.toLowerCase())
  const cmd = lower.replace(/^(?:rishi|jarvis|hey jarvis|ok jarvis|hey|ok)\s+/, "").trim();

  /* ── WiFi ── */
  if (/\bwifi\s*on\b|\bwi-?fi\s*on\b|\bturn\s+on\s+wi-?fi\b|\benable\s+wi-?fi\b/.test(cmd))
    return DeviceController.setWifi(true);
  if (/\bwifi\s*off\b|\bwi-?fi\s*off\b|\bturn\s+off\s+wi-?fi\b|\bdisable\s+wi-?fi\b/.test(cmd))
    return DeviceController.setWifi(false);

  /* ── Bluetooth ── */
  if (/\bbluetooth\s*on\b|\bturn\s+on\s+bluetooth\b|\benable\s+bluetooth\b/.test(cmd))
    return DeviceController.setBluetooth(true);
  if (/\bbluetooth\s*off\b|\bturn\s+off\s+bluetooth\b|\bdisable\s+bluetooth\b/.test(cmd))
    return DeviceController.setBluetooth(false);

  /* ── Flashlight / Torch ── */
  if (/\b(flashlight|torch)\s*on\b|\bturn\s+on\s+(flashlight|torch)\b|\b(flashlight|torch)\s+please\b/.test(cmd))
    return DeviceController.flashlight(true);
  if (/\b(flashlight|torch)\s*off\b|\bturn\s+off\s+(flashlight|torch)\b/.test(cmd))
    return DeviceController.flashlight(false);

  /* ── Music ── */
  if (/\bplay\s+(music|song|songs|audio)\b|\bstart\s+music\b|\bmusic\s+play\b/.test(cmd))
    return MediaController.playMusic();

  /* ── Search ── */
  const searchMatch = cmd.match(/^search(?:\s+for)?\s+(.+)$/) || cmd.match(/\bsearch\s+(.+)/);
  if (searchMatch && searchMatch[1]?.trim())
    return InternetController.search(searchMatch[1]);

  /* ── App open (last resort, mirrors AppController.openApp) ── */
  const openMatch = cmd.match(/^(?:open|launch|start|go to|show|visit|check|view|run)\s+(.+)$/);
  if (openMatch && openMatch[1]) {
    const result = AppController.openApp(openMatch[1].trim());
    if (result) return result;
  }

  return null; // Not a device/system command — let AI handle it
}

/* ─── Helpers exposed for UI components ─── */
export { DeviceController, MediaController, InternetController, AppController };
