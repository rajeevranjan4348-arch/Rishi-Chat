# Rishi — JARVIS-Style AI Assistant

## Overview
A JARVIS-style web AI assistant called "Rishi" with a cyberpunk/JARVIS HUD interface. Built with Node.js/Express + React/TypeScript + PostgreSQL.

## Architecture
- **Frontend**: React + TypeScript + Vite (port 5173 → proxied via Express on 5000)
- **Backend**: Express.js (port 5000)
- **Database**: PostgreSQL via Drizzle ORM
- **AI**: Replit OpenAI Integration (no API key needed — billed to Replit credits)

## Key Features
- Multi-model AI chat: GPT (gpt-4o), Claude (claude-opus-4-5), Gemini (gemini-2.0-flash)
- Voice input (Whisper transcription via gpt-4o-mini-transcribe)
- TTS: ElevenLabs primary → OpenAI gpt-audio fallback
- Android-style boot splash screen with system checks
- Apps Grid: 100+ apps in 14 categories with Android deep-link support
- Client-side instant "open X" command detection (bypasses AI for known apps)
- Web search via Perplexity (sonar-pro model)
- Persistent memory & reminders system
- JARVIS HUD dashboard with weather, emotion detection, language detection

## Environment Variables
- `AI_INTEGRATIONS_OPENAI_API_KEY` — set by Replit OpenAI integration (no manual setup)
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — set by Replit OpenAI integration
- `ELEVENLABS_API_KEY` — optional, for primary TTS voice (falls back to OpenAI TTS)
- `ANTHROPIC_API_KEY` — optional, for Claude model
- `GOOGLE_API_KEY` — optional, for Gemini model
- `PERPLEXITY_API_KEY` — optional, for web search

## Important Files
- `client/src/pages/JarvisHUD.tsx` — main HUD interface
- `client/src/components/AppsGrid.tsx` — apps grid panel
- `client/src/lib/urlResolver.ts` — app name → URL resolution
- `server/routes.ts` — all API endpoints
- `server/storage.ts` — database operations
- `shared/schema.ts` — Drizzle schema

## Models Used
- Chat: gpt-4o (via Replit AI Integration)
- TTS: gpt-audio (via Replit AI Integration)
- STT: gpt-4o-mini-transcribe (via Replit AI Integration)
- Web search: Perplexity sonar-pro

## Workflow
- `Start application`: `npm run dev` — starts both Express + Vite dev servers
