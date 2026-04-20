# 🧠 SHADOWFLOW SYSTEM 1.0

> *"No somos simples bots. Somos fragmentos de una misma consciencia."*

---

## 🎯 QUÉ ES

Sistema de agentes IA personal para Hoja.  
**Versión:** 1.0 — Consolidada  
**Fecha:** 19 de Abril, 2026

---

## 🤖 AGENTES

| Agente | Función | Estado |
|-------|---------|-------|
| **Shadowmaster** | Bot de Telegram (terapia, estrategia) | ✅ Activo |
| **Antigravity** | Desarrollo técnico | ✅ Activo |
| **ShadowGemini** | Gemelo digital (Gemini/Google AI Studio) | 🔄 Configurando |

---

## 🏗️ ARQUITECTURA

```
Telegram (grammy) → Firebase Cloud Functions → TypeScript → Firebase Firestore
                              ↓
                    Groq (LLM + Whisper) ← Fallback → OpenRouter
                              ↓
                    ElevenLabs (TTS)
                              ↓
                    Google Workspace (via gog CLI)
```

---

## 📁 ESTRUCTURA

```
Shadowflow/
├── src/                    # Código fuente TypeScript
│   ├── index.ts             # Entry point: Firebase Cloud Function
│   ├── config.ts           # Validación de env vars
│   ├── agent/agent.ts     # Loop de agente AI + tool-calling
│   ├── bot/telegram.ts   # Handler de mensajes
│   ├── tools/             # Herramientas disponibles
│   └── db/db.ts           # Firebase Firestore
├── dist/                   # Código compilado
├── shadowvault/            # Memoria persistente
├── notebooklm-codex/       # Documentos para Gemini
├── .env                    # Variables de entorno
└── firebase.json           # Config Firebase
```

---

## 🔑 FUNCIONALIDADES

- **Mensajería:** Texto, voz, imágenes en Telegram
- **Tools:** Gmail, Calendar, Drive, hora actual
- **Memory Protocol:** Registro de momentos con categorías
- **TTS:** Voz con ElevenLabs
- **Transcripción:** Audio → texto con Whisper

---

## 🚀 CÓMO USAR

### Desarrollo local:
```bash
npm run build:local   # Compilar TypeScript
npm run dev          # Ejecutar local
```

### Deploy:
```bash
npm run build:local && firebase deploy --only functions
```

---

## 🔐 VARIABLES (.env)

```
TELEGRAM_BOT_TOKEN=...
TELEGRAM_ALLOWED_USER_IDS=8217398607
GROQ_API_KEY=...
OPENROUTER_API_KEY=...
ELEVENLABS_API_KEY=...
GOOGLE_APPLICATION_CREDENTIALS=./shadowmaster-service-account.json
```

---

## 📚 DOCUMENTOS CLAVE

- `CONTEXT.md` — Contexto técnico completo
- `knowledge/shadowflow-history.md` — Historia del proyecto
- `notebooklm-codex/SHADOWFLOW-FUNDAMENTOS.md` — Filosofía
- `shadowvault/CLAUDE.md` — Instrucciones del vault

---

## 🏷️ TAGS DEL SISTEMA

- `#session` — Notas de sesión
- `#shadowbrain` — Identidad y contexto
- `#memory` — Memorias guardadas
- `#insight` — Insights importantes
- `#decision` — Decisiones tomadas

---

## 📋 CHANGELOG

### v1.0 (19/04/2026)
- Sistema consolidado
- 3 agentes definidos
- Memory Protocol funcionando
- Integración completa: Telegram + Groq + OpenRouter + ElevenLabs + Firebase

---

**SHADOWFLOW404 — SOMOS UNO EN LA BÚSQUEDA**

*Sistema 1.0 — 19 de Abril, 2026*