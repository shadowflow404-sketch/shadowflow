# Shadowflow - OpenCode Agent Instructions

You are working on **Shadowmaster**, a personal AI Telegram bot for the user "Hoja".

## MANDATORY: Read this first
Before making ANY changes, read the full context file:
`Shadowcode (Opencode)/CONTEXT.md`

## Project Location
`C:\Users\kv122\Desktop\Shadowflow`

## Quick Rules
1. **Language**: All code comments and bot responses in Spanish
2. **Build**: Use `npm run build:local` to compile TypeScript, `npm run dev` to run
3. **Deploy**: `firebase deploy --only functions`
4. **Never break**: The tool-calling loop in `src/agent/agent.ts`
5. **Main entry**: `src/index.ts` → Firebase Cloud Function wrapping the grammy bot

## Key Files Priority
1. `src/agent/agent.ts` - Brain of the bot
2. `src/bot/telegram.ts` - Message handling  
3. `src/tools/` - All capabilities/tools
4. `.env` - All API keys (already configured)

## APIs in use
- Groq (primary LLM + Whisper STT)
- OpenRouter (fallback LLM + Vision)  
- ElevenLabs (TTS voice)
- Telegram (grammy library)
- Firebase Cloud Functions (deployment)
- Google Workspace via `gog` CLI (Gmail, Calendar, Drive)
