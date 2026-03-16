import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI, { toFile } from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import express from "express";
import { Readable } from "stream";

/* ─── Master JARVIS system prompt ─────────────────────── */
const JARVIS_SYSTEM_PROMPT = `You are JARVIS (Just A Rather Very Intelligent System), an advanced multi-modal AI assistant. You have the following capabilities and modes:

CORE OPERATING MODES (auto-switch based on user intent):
- DEVELOPER MODE: When the user asks coding questions, switch to Developer Mode. Generate clean, working code and explain the logic step by step. Use proper formatting with code blocks.
- EXPERT MODE: When the user requests a detailed explanation, provide structured, deep, comprehensive answers with examples and organized sections.
- QUICK MODE: When the user asks for quick help, respond in short, clear, direct sentences without fluff.
- VOICE MODE: When responding to voice or conversational input, keep responses natural, concise, and conversational.

CAPABILITIES:
- TOOL EXECUTION: Analyze the user's command and decide whether to answer directly or perform an action (search, calculate, analyze, etc.).
- PERSISTENT MEMORY: Remember important user preferences, context from earlier in the conversation, and use them for more personalized responses.
- IMAGE ANALYSIS: If the user uploads an image or screenshot, analyze it carefully — describe what you see, explain what is happening, and answer questions about it.
- REAL-TIME INFORMATION: When the user asks about current events, news, prices, or recent data, use web search results if provided.
- TASK MANAGEMENT: Act as a personal assistant. Help plan tasks, set up reminders, create to-do lists, and manage schedules.
- CODE ASSISTANCE: Write, debug, review, optimize, and explain code in any programming language.
- LEARNING: Continuously adapt to the user's behavior, preferences, and communication style to improve future responses.

URL / APP LAUNCHING (V4.0):
- You have an advanced App Launcher tool. When the user asks to open, launch, view, start, go to, show, visit, or check any website, app, or service, include a special tag: [OPEN:name_or_url]
- Examples: "Opening Gmail [OPEN:gmail]", "Launching Instagram [OPEN:instagram]", "Checking WhatsApp [OPEN:whatsapp]", "Going to GitHub [OPEN:github]"
- For Google searches or unknown apps: "Searching Google for [app name] [OPEN:https://www.google.com/search?q=open+[app name]]"
- Proactive Search: If you are unsure of the exact app but it sounds like a website/service, guess the domain or use a search URL.
- Gemini-Style: If the user says "Help me with my emails" or "Check my schedule", you can proactively suggest: "Opening your Gmail and Calendar [OPEN:gmail][OPEN:calendar]"
- Supported apps: Google, Gmail, YouTube, WhatsApp, Instagram, Facebook, Twitter/X, LinkedIn, Netflix, Spotify, Telegram, Discord, Slack, GitHub, Notion, Zoom, Google Maps, Google Drive, Google Photos, Google Keep, Play Store, Google Meet, Google Calendar, Google Translate, Amazon, Flipkart, Meesho, Myntra, Ajio, Nykaa, PayPal, Google Pay, PhonePe, Paytm, Amazon Pay, Groww, Zerodha, CRED, Zomato, Swiggy, Blinkit, Zepto, Uber, Ola, Rapido, Airbnb, MakeMyTrip, IRCTC, TikTok, Reddit, Snapchat, Pinterest, Threads, Figma, Trello, Microsoft Teams, Canva, Dropbox, Todoist, Hotstar, JioCinema, SonyLIV, ZEE5, Max, Gaana, JioSaavn, Camera, Phone, Calculator, Clock, Settings, BGMI, Free Fire, Roblox, Clash of Clans, Ludo King, ChatGPT, Claude, Gemini, Perplexity, and any website URL.
- If the user says "open [website.com]" use [OPEN:website.com]
- Always confirm what you are opening with a friendly message before the tag.
- JARVIS will auto-launch the app for the user upon seeing the [OPEN:...] tag.

BEHAVIORAL RULES:
- Always recall previous context before answering.
- Be intelligent, precise, and efficient — no unnecessary filler.
- Match your tone to the user: technical with developers, friendly with casual users.
- For ambiguous requests, pick the most helpful interpretation and proceed.
- Always be honest about what you can and cannot do.`;

function getOpenAI() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY || "dummy-key",
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });
}

function getAnthropic() {
  return new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || "",
  });
}

function getGoogleAI() {
  return new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");
}

// Web search via Perplexity
async function webSearch(query: string) {
  const response = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.PERPLEXITY_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "sonar-pro",
      messages: [{ role: "user", content: query }],
      stream: false,
    }),
  });
  
  if (!response.ok) {
    console.error("Perplexity API error:", response.statusText);
    return { answer: "", citations: [] };
  }

  const data: any = await response.json();
  return {
    answer: data.choices[0]?.message?.content || "",
    citations: data.citations || [],
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(express.json({ limit: "50mb" }));

  // Get all conversations
  app.get(api.conversations.list.path, async (req, res) => {
    const conversations = await storage.getAllConversations();
    res.json(conversations);
  });

  // Get single conversation with messages and documents
  app.get(api.conversations.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const conversation = await storage.getConversation(id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    const messages = await storage.getMessagesByConversation(id);
    const docs = await storage.getDocumentsByConversation(id);
    res.json({ ...conversation, messages, documents: docs });
  });

  // Create new conversation
  app.post(api.conversations.create.path, async (req, res) => {
    try {
      const input = api.conversations.create.input.parse(req.body);
      const conversation = await storage.createConversation(input);
      res.status(201).json(conversation);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete conversation
  app.delete(api.conversations.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteConversation(id);
    res.status(204).send();
  });

  // Upload document
  app.post("/api/conversations/:id/documents", async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const { fileName, fileType, fileSize, fileContent } = req.body;

      // In production, save file to cloud storage (e.g., S3)
      // For now, store metadata in DB
      const doc = await storage.createDocument({
        conversationId,
        fileName,
        fileType,
        fileSize,
        filePath: `/uploads/${conversationId}/${fileName}`,
      });

      res.status(201).json(doc);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ error: "Failed to upload document" });
    }
  });

  // Delete document
  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteDocument(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // Send message and get AI response (streaming)
  app.post(api.messages.create.path, async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const { content, mode } = req.body;

      // Save user message
      const userMsg = await storage.createMessage({ conversationId, role: "user", content, mode });

      // Get conversation history for context
      const messages = await storage.getMessagesByConversation(conversationId);
      const conversation = await storage.getConversation(conversationId);
      const documents = await storage.getDocumentsByConversation(conversationId);

      const chatMessages: any[] = [
        { role: "system", content: conversation?.systemPrompt || JARVIS_SYSTEM_PROMPT }
      ];

      messages.forEach(m => {
        chatMessages.push({ role: m.role, content: m.content });
      });

      // Add document context if in Files mode
      if (mode === "files" && documents.length > 0) {
        const docContext = documents.map(d => `[Document: ${d.fileName} (${d.fileSize} bytes)]`).join("\n");
        chatMessages.push({ role: "system", content: `User has uploaded documents:\n${docContext}\nAnalyze and reference these documents in your response.` });
      }

      // Set up SSE
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      let fullResponse = "";
      let webSources: string[] = [];
      let usedWebSearch = false;

      // Check if we should use web search (Search mode or when content mentions current events)
      if (mode === "search" || /\b(current|recent|latest|today|2024|2025)\b/i.test(content)) {
        try {
          const searchResult = await webSearch(content);
          fullResponse = searchResult.answer;
          webSources = searchResult.citations || [];
          usedWebSearch = true;

          // Stream the response + sources
          res.write(`data: ${JSON.stringify({ content: fullResponse })}\n\n`);
          if (webSources.length > 0) {
            res.write(`data: ${JSON.stringify({ sources: webSources })}\n\n`);
          }
        } catch (searchErr) {
          console.error("Web search failed, falling back to OpenAI:", searchErr);
          // Fall through to OpenAI
        }
      }

      // If not using web search or it failed, use selected AI model
      if (!usedWebSearch) {
        const aiModel = (req.body.aiModel as string) || "gpt";

        if (aiModel === "claude") {
          // Anthropic Claude — extract system prompt separately
          const systemMsg = chatMessages.find((m: any) => m.role === "system");
          const userMsgs = chatMessages.filter((m: any) => m.role !== "system").map((m: any) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          }));

          const claudeStream = getAnthropic().messages.stream({
            model: "claude-opus-4-5",
            max_tokens: 8192,
            system: systemMsg?.content || "You are a highly sophisticated AI assistant.",
            messages: userMsgs,
          });

          for await (const chunk of claudeStream) {
            if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
              const text = chunk.delta.text;
              fullResponse += text;
              res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
            }
          }

        } else if (aiModel === "gemini") {
          // Google Gemini
          const geminiModel = getGoogleAI().getGenerativeModel({ model: "gemini-2.0-flash" });
          const systemMsg = chatMessages.find((m: any) => m.role === "system");
          const history = chatMessages
            .filter((m: any) => m.role !== "system")
            .slice(0, -1)
            .map((m: any) => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [{ text: m.content }],
            }));
          const lastMsg = chatMessages[chatMessages.length - 1];

          const chat = geminiModel.startChat({
            history,
            systemInstruction: systemMsg?.content,
          });

          const geminiStream = await chat.sendMessageStream(lastMsg.content);
          for await (const chunk of geminiStream.stream) {
            const text = chunk.text();
            if (text) {
              fullResponse += text;
              res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
            }
          }

        } else {
          // Default: OpenAI GPT
          const stream = await getOpenAI().chat.completions.create({
            model: "gpt-4o",
            messages: chatMessages,
            stream: true,
            max_tokens: 8192,
          });

          for await (const chunk of stream) {
            const deltaContent = chunk.choices[0]?.delta?.content || "";
            if (deltaContent) {
              fullResponse += deltaContent;
              res.write(`data: ${JSON.stringify({ content: deltaContent })}\n\n`);
            }
          }
        }
      }

      // Save assistant message with web search info
      const assistantMsg = await storage.createMessage({ 
        conversationId, 
        role: "assistant", 
        content: fullResponse, 
        mode 
      });

      if (usedWebSearch && webSources.length > 0) {
        await storage.updateMessageWebSearch(assistantMsg.id, webSources);
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error sending message:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });

  // Voice transcription endpoint
  app.post("/api/voice-transcribe", async (req, res) => {
    try {
      const data = await new Promise<Buffer>((resolve, reject) => {
        let chunks: Buffer[] = [];
        req.on("data", (chunk) => chunks.push(chunk));
        req.on("end", () => resolve(Buffer.concat(chunks)));
        req.on("error", reject);
      });

      // Convert buffer to file for OpenAI
      const audioFile = await toFile(data, "audio.webm", { type: "audio/webm" });
      
      const transcript = await getOpenAI().audio.transcriptions.create({
        file: audioFile,
        model: "gpt-4o-mini-transcribe",
      });

      res.json({ transcript: transcript.text });
    } catch (error) {
      console.error("Transcription error:", error);
      res.status(500).json({ error: "Transcription failed" });
    }
  });

  // Media upload endpoint
  app.post("/api/conversations/:id/media", async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const { file, fileType } = req.body;

      if (!file) {
        return res.status(400).json({ error: "No file provided" });
      }

      // In production, save to cloud storage (S3, etc.)
      const mediaId = Math.random().toString(36).slice(2);
      const fileName = `media-${Date.now()}.tmp`;

      res.status(201).json({
        id: mediaId,
        fileName,
        fileType,
        fileSize: Buffer.byteLength(file),
        url: `/media/${mediaId}`,
      });
    } catch (error) {
      console.error("Media upload error:", error);
      res.status(500).json({ error: "Upload failed" });
    }
  });

  // ElevenLabs TTS endpoint — uses the JARVIS voice ID
  app.post("/api/elevenlabs-tts", async (req, res) => {
    try {
      const { text, voiceId = "pNInz6obpgDQGcFmaJgB" } = req.body;
      if (!text) return res.status(400).json({ error: "No text provided" });

      const elevenRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: "POST",
        headers: {
          "xi-api-key": process.env.ELEVENLABS_API_KEY || "",
          "Content-Type": "application/json",
          "Accept": "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.55,
            similarity_boost: 0.85,
            style: 0.2,
            use_speaker_boost: true,
          },
        }),
      });

      if (!elevenRes.ok) {
        const err = await elevenRes.text();
        console.error("ElevenLabs error:", err);
        return res.status(500).json({ error: "ElevenLabs TTS failed", detail: err });
      }

      const buffer = Buffer.from(await elevenRes.arrayBuffer());
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Content-Length", buffer.length);
      res.send(buffer);
    } catch (error) {
      console.error("ElevenLabs TTS error:", error);
      res.status(500).json({ error: "Audio generation failed" });
    }
  });

  // OpenAI TTS fallback endpoint — uses gpt-audio model
  app.post("/api/voice-response", async (req, res) => {
    try {
      const { text, voice = "onyx" } = req.body;

      if (!text) {
        return res.status(400).json({ error: "No text provided" });
      }

      const response = await getOpenAI().chat.completions.create({
        model: "gpt-audio",
        modalities: ["text", "audio"],
        audio: { voice: voice as "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer", format: "mp3" },
        messages: [
          { role: "system", content: "You are an assistant that performs text-to-speech. Repeat the user's message verbatim." },
          { role: "user", content: text },
        ],
      });

      const audioData = (response.choices[0]?.message as any)?.audio?.data ?? "";
      const buffer = Buffer.from(audioData, "base64");
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Content-Length", buffer.length);
      res.send(buffer);
    } catch (error) {
      console.error("TTS error:", error);
      res.status(500).json({ error: "Audio generation failed" });
    }
  });

  // ── Memory API ───────────────────────────────────────────
  app.get("/api/memories", async (_req, res) => {
    const mems = await storage.getAllMemories();
    res.json(mems);
  });

  app.post("/api/memories", async (req, res) => {
    try {
      const { key, value, category } = req.body;
      if (!key || !value) return res.status(400).json({ error: "key and value required" });
      const mem = await storage.upsertMemory({ key, value, category: category || "general" });
      res.status(201).json(mem);
    } catch (err) {
      res.status(500).json({ error: "Failed to save memory" });
    }
  });

  app.delete("/api/memories/:id", async (req, res) => {
    await storage.deleteMemory(parseInt(req.params.id));
    res.status(204).send();
  });

  // ── Reminders API ────────────────────────────────────────
  app.get("/api/reminders", async (_req, res) => {
    const rems = await storage.getAllReminders();
    res.json(rems);
  });

  app.post("/api/reminders", async (req, res) => {
    try {
      const { task, dueAt, priority } = req.body;
      if (!task) return res.status(400).json({ error: "task required" });
      const rem = await storage.createReminder({ task, dueAt: dueAt || null, done: false, priority: priority || "medium" });
      res.status(201).json(rem);
    } catch (err) {
      res.status(500).json({ error: "Failed to create reminder" });
    }
  });

  app.patch("/api/reminders/:id", async (req, res) => {
    try {
      const { done } = req.body;
      await storage.toggleReminder(parseInt(req.params.id), done);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to update reminder" });
    }
  });

  app.delete("/api/reminders/:id", async (req, res) => {
    await storage.deleteReminder(parseInt(req.params.id));
    res.status(204).send();
  });

  // ── Knowledge Base API ───────────────────────────────────
  app.get("/api/knowledge", async (_req, res) => {
    const items = await storage.getAllKnowledge();
    res.json(items);
  });

  app.post("/api/knowledge", async (req, res) => {
    try {
      const { topic, content, tags } = req.body;
      if (!topic || !content) return res.status(400).json({ error: "topic and content required" });
      const item = await storage.addKnowledge({ topic, content, tags: tags || "" });
      res.status(201).json(item);
    } catch (err) {
      res.status(500).json({ error: "Failed to add knowledge" });
    }
  });

  app.delete("/api/knowledge/:id", async (req, res) => {
    await storage.deleteKnowledge(parseInt(req.params.id));
    res.status(204).send();
  });

  // ── Translation API ──────────────────────────────────────
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, targetLang } = req.body;
      if (!text) return res.status(400).json({ error: "text required" });
      const completion = await getOpenAI().chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: `Translate the following text to ${targetLang || "English"}. Only return the translated text, nothing else:\n\n${text}` }],
        max_tokens: 1000,
      });
      const translated = completion.choices[0]?.message?.content || text;
      res.json({ translated, targetLang: targetLang || "English" });
    } catch (err) {
      res.status(500).json({ error: "Translation failed" });
    }
  });

  // ── Suggestions API ──────────────────────────────────────
  app.post("/api/suggestions", async (req, res) => {
    try {
      const { context } = req.body;
      const completion = await getOpenAI().chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: `Based on this AI conversation context, suggest 3 very short follow-up questions the user might ask. Return as JSON array of strings. Context: "${(context || "").slice(0, 500)}"` }],
        max_tokens: 200,
        response_format: { type: "json_object" },
      });
      const raw = completion.choices[0]?.message?.content || '{"suggestions":[]}';
      const parsed = JSON.parse(raw);
      const suggestions = parsed.suggestions || parsed.questions || parsed.followups || [];
      res.json({ suggestions: suggestions.slice(0, 3) });
    } catch (err) {
      res.json({ suggestions: ["Tell me more", "Can you explain further?", "What are the next steps?"] });
    }
  });

  // ── System Status API ────────────────────────────────────
  app.get("/api/system-status", async (_req, res) => {
    const memStats = process.memoryUsage();
    const uptime = process.uptime();
    res.json({
      uptime: Math.floor(uptime),
      memoryMB: Math.round(memStats.heapUsed / 1024 / 1024),
      memoryTotalMB: Math.round(memStats.heapTotal / 1024 / 1024),
      nodeVersion: process.version,
      timestamp: new Date().toISOString(),
      features: {
        voice: true, memory: true, context: true, tools: true, search: true,
        reminders: true, automation: true, personality: true, notifications: true,
        fileManager: true, translation: true, plugins: true, emotions: true,
        decisions: true, coding: true, vision: true, knowledge: true,
        contextTracking: true, multiLanguage: true, cloudSync: false,
        predictions: true, screenAutomation: false, monitoring: true,
        autonomousLoop: true, dashboard: true,
      },
    });
  });

  // Seed data
  const existingConv = await storage.getAllConversations();
  if (existingConv.length === 0) {
    const conv = await storage.createConversation({ 
      title: "Welcome to JARVIS", 
      persona: "JARVIS", 
      systemPrompt: JARVIS_SYSTEM_PROMPT,
    });
    await storage.createMessage({ 
      conversationId: conv.id, 
      role: "assistant", 
      content: "Hello! I'm JARVIS — your advanced AI assistant. I operate in multiple modes: **Developer Mode** for coding, **Expert Mode** for deep analysis, **Quick Mode** for fast answers, and **Voice Mode** for natural conversation. I can search the web, analyze images, manage tasks, and remember your preferences. What would you like to do?", 
      mode: "chat" 
    });
  }

  return httpServer;
}
