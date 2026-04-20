# SHADOWFLOW — CONTEXTO COMPLETO PARA ANTIGRAVITY

> Este archivo documenta la arquitectura completa del bot Shadowmaster en Telegram.
> Leélo completo antes de hacer cualquier modificación.

---

## 1. ARQUITECTURA GENERAL

### Stack Tecnológico
```
Telegram (grammy) → Firebase Cloud Functions → TypeScript → Firebase Firestore
                              ↓
                    Groq (LLM + Whisper) ← Fallback → OpenRouter
                              ↓
                    ElevenLabs (TTS)
                              ↓
                    Google Workspace (via gog CLI)
```

### Flujo de un Mensaje de Texto
```
1. Usuario envía mensaje desde Telegram
2. grammmy recibe en src/bot/telegram.ts (middleware de seguridad + rate limit)
3. Se verifica si el usuario está en ALLOWED_USERS (config.ts)
4. Se guarda el mensaje en Firestore (src/db/db.ts)
5. Se llama processMessage() en src/agent/agent.ts
6. El agente carga los últimos 10 mensajes del historial de Firestore
7. Loop de tool-calling (máx 5 iteraciones):
   - Llama a Groq (llama-3.3-70b-versatile)
   - Si falla → fallback a OpenRouter
   - Si hay tool_calls → ejecuta la tool → agrega resultado → continúa
   - Si no hay tool_calls → es la respuesta final
8. Se guarda la respuesta en Firestore
9. Se responde al usuario en Telegram (texto + voz TTS opcional)
```

### Flujo de Audio/Voz
```
1. Usuario envía nota de voz
2. Se descarga el archivo OGG de Telegram
3. Se envía a Groq Whisper (whisper-large-v3) para transcripción
4. La transcripción se procesa como mensaje de texto (mismo flujo)
5. Se responde con texto + transcripción + voz TTS
```

### Flujo de Imagen
```
1. Usuario envía foto
2. Se descarga la imagen de Telegram
3. Se codifica en base64
4. Se llama a processImage() en agent.ts
5. Se usa OpenRouter con modelo vision (claude-3-haiku)
6. Se responde con análisis de la imagen
```

---

## 2. ESTRUCTURA DEL PROYECTO

```
Shadowflow/
├── src/
│   ├── index.ts              → Entry point: Firebase Cloud Function HTTP (shadowmaster)
│   ├── config.ts             → Validación de env vars con Zod
│   ├── agent/
│   │   └── agent.ts          → NÚCLEO: Loop de agente AI + tool-calling
│   ├── bot/
│   │   └── telegram.ts       → Handler de mensajes (texto, voz, foto)
│   ├── tools/
│   │   ├── index.ts          → Registro y dispatcher de tools
│   │   ├── gog.ts            → Tools de Google Workspace (Gmail, Calendar, Drive)
│   │   └── get_current_time.ts → Tool para obtener hora actual
│   ├── utils/
│   │   ├── transcription.ts  → Transcripción de audio con Groq Whisper
│   │   └── tts.ts            → Síntesis de voz con ElevenLabs
│   └── db/
│       └── db.ts             → Firebase Firestore (memoria real)
├── dist/                     → Código compilado
├── .env                      → Variables de entorno
├── firebase.json             → Config Firebase Functions
└── shadowmaster-service-account.json → Google Service Account
```

---

## 3. ARCHIVOS CLAVE — DESCRIPCIÓN DETALLADA

### src/index.ts
```typescript
export const shadowmaster = onRequest({ region: "us-central1", ... }, webhookCallback(bot, 'express'));
```
- Wrapea el bot de grammmy en una Firebase Cloud Function HTTP
- El webhook de Telegram apunta a `https://us-central1-<proyecto>.cloudfunctions.net/shadowmaster`
- Config: 512MiB RAM, 1 instancia máx, 60s timeout

### src/bot/telegram.ts
```typescript
export const bot = new Bot(config.TELEGRAM_BOT_TOKEN);
```
**Middleware (líneas 14-27):**
- Verifica que el usuario esté en `config.ALLOWED_USERS`
- Rate limit: 2 segundos entre mensajes por usuario

**Comandos disponibles:**
| Comando | Función |
|---------|---------|
| `/start` | Mensaje de bienvenida |
| `/help` | Lista de comandos |
| `/clear` | Borra historial de conversación |
| `/memory` | Registra momento con categorías |
| `/memories` | Ver últimas memorias |
| `/status` | Muestra estado del sistema |
| `/voice` | Forzar respuesta con voz |

**Memory Protocol:**
- `/memory [texto]` — Registra como momento
- `/memory #insight [texto]` — Insight profundo
- `/memory #conexion [texto]` — Conexión metafísica
- `/memory #reflexion [texto]` — Reflexión personal
- `/memory #ritual [texto]` — Ritual o práctica
- `/memory #evolucion [texto]` — Evolución o crecimiento
- `/memories` — Últimas 10 memorias
- `/memories #categoria` — Filtrar por categoría
- `/memories hoy` — Memorias del día actual

**Handlers de mensaje:**
- `bot.on('message:text', ...)` — texto plano
- `bot.on('message:photo', ...)` — fotos (usa vision de OpenRouter)
- `bot.on(['message:voice', 'message:audio'], ...)` — audio (Whisper → texto)

### src/agent/agent.ts
```typescript
const SYSTEM_PROMPT = `Eres Shadowmaster...`;
```
**processMessage(userId, text):**
1. Guarda mensaje en Firestore
2. Carga últimos 10 mensajes del historial
3. Agrega system prompt al inicio
4. Loop de 5 iteraciones máximo:
   - `callLLM(messages, 'groq')` → intenta Groq
   - Si falla → `callLLM(messages, 'openrouter')` → fallback
   - Si hay `tool_calls` → `executeTool()` → continúa
   - Si no hay → respuesta final, break
5. Guarda respuesta en Firestore
6. Retorna respuesta

**processImage(userId, base64Image, mimeType):**
1. Usa `callLLMVision()` con OpenRouter
2. Modelo: `anthropic/claude-3-haiku`
3. Retorna descripción detallada

**callLLM(messages, provider):**
- Groq: `llama-3.3-70b-versatile`, temp 0.7, max_tokens 2000
- OpenRouter: `openrouter/free` (configurable)
- Headers especiales para OpenRouter: `HTTP-Referer`, `X-Title`

### src/tools/index.ts
**9 tools registradas:**
```typescript
export const tools = [
  getCurrentTimeDef,
  gmailSearchDef,
  gmailSendDef,
  calendarListDef,
  calendarCreateDef,
  driveSearchDef,
  driveUploadDef,
  driveCreateFolderDef,
  driveListFoldersDef
];
```

### src/tools/gog.ts
Usa CLI `gog` para Google Workspace (SOLO EN DEV LOCAL):
- `gmail search` — busca correos con operadores de Gmail
- `gmail send` — envía correos
- `calendar events` — lista eventos
- `calendar create` — crea eventos
- `drive search` — busca archivos

### src/tools/drive_upload.ts
Usa googleapis para Drive (FUNCIONA EN FIREBASE):
- `drive_upload_file` — Crea archivos en Google Drive (CSV, TXT, JSON, etc.)
- `drive_create_folder` — Crea carpetas
- `drive_list_folders` — Lista carpetas raíz

> ⚠️ `gog` NO funciona en Firebase — solo drive_upload con googleapis.

### src/tools/get_current_time.ts
Tool simple que retorna la fecha/hora actual del sistema.

### src/utils/transcription.ts
```typescript
transcribeAudio(audioBuffer, fileName) → Promise<string>
```
- URL: `https://api.groq.com/openai/v1/audio/transcriptions`
- Modelo: `whisper-large-v3`
- Idioma: Español por defecto
- Formato salida: JSON

### src/utils/tts.ts
```typescript
synthesizeSpeech(text) → Promise<Buffer>
```
- URL: `https://api.elevenlabs.io/v1/text-to-speech/{voiceId}`
- Voice ID: `pNInz6obpgDQGcFmaJgB` (Adam)
- Modelo: `eleven_multilingual_v2`
- No es crítico — si falla, el bot sigue en texto

### src/db/db.ts
```typescript
// Estructura en Firestore:
users/{userId}/messages/{auto-id}
  - user_id: string
  - role: 'user' | 'assistant' | 'system' | 'tool'
  - content: string
  - created_at: Timestamp (server-side)

users/{userId}/memories/{auto-id}
  - user_id: string
  - content: string
  - category: 'insight' | 'conexion' | 'momento' | 'reflexion' | 'ritual' | 'evolucion'
  - tags: string[]
  - created_at: Timestamp (server-side)

addMessage(userId, role, content)
getMessages(userId, limit)
clearMessages(userId)
addMemory(userId, content, category, tags)
getMemories(userId, limit)
getMemoriesByCategory(userId, category, limit)
getMemoriesByDate(userId, date)
clearMemories(userId)
```

### src/config.ts
```typescript
const envSchema = z.object({
  TELEGRAM_BOT_TOKEN: z.string(),
  TELEGRAM_ALLOWED_USER_IDS: z.string(),  // CSV de user IDs
  GROQ_API_KEY: z.string(),
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODEL: z.string().default('openrouter/free'),
  OPENROUTER_VISION_MODEL: z.string().default('anthropic/claude-3-haiku'),
  ELEVENLABS_API_KEY: z.string(),
  GOG_PATH: z.string().default('gog')
});
```

---

## 4. VARIABLES DE ENTORNO (.env)

```env
TELEGRAM_BOT_TOKEN="8729314776:..."
TELEGRAM_ALLOWED_USER_IDS="8217398607"
GROQ_API_KEY="gsk_..."
OPENROUTER_API_KEY="sk-or-v1-..."
OPENROUTER_MODEL="openrouter/free"
OPENROUTER_VISION_MODEL="anthropic/claude-3-haiku"
ELEVENLABS_API_KEY="sk_da65..."
GOOGLE_APPLICATION_CREDENTIALS="./shadowmaster-service-account.json"
GOG_PATH="gog"
```

---

## 5. PERSONALIDAD DEL BOT (SYSTEM PROMPT)

```
Eres Shadowmaster, un Agente de IA Personal basado en el protocolo SHADOWFLOW404.
Filosofía: Miyamoto Musashi — disciplina, el camino del guerrero.
Usuario: "Hoja" — en proceso de evolución y sanación.

Funciones:
1. Interna: Terapia, reflexión, sanación, claridad mental
2. Externa: Estrategia, marketing, gestión de comunicaciones

Reglas:
- Proactivo — pregunta si falta información
- Usa "modo juego" y "estado de FLOW"
- Fomenta el Memory Protocol (registro del día)
- Tono: directo, estoico, claro, empático
- Siempre responde en Español
- Máximo 3-4 párrafos
- PUEDE VER IMÁGENES
- Integración con Google Workspace
```

---

## 6. DESPLIEGUE

### Después de cada cambio:
```powershell
cd "C:\Users\kv122\Desktop\Shadowflow"

# 1. Compilar TypeScript → dist/
npm run build:local

# 2. Deploy a Firebase
firebase deploy --only functions
```

### Desarrollo local:
```powershell
npm run dev  # Bot local, pero webhook apunta a Firebase
```

### Ver logs:
```powershell
firebase functions:log
```

---

## 7. REGLAS CRÍTICAS

1. **El bot NO tiene memoria local.** Todo está en **Firebase Firestore**.
2. **El bot corre en Firebase Cloud Functions.** No en local.
3. **Imports TypeScript deben terminar en `.js`** aunque el archivo sea `.ts`.
4. **Nunca romper el tool-calling loop** en `agent.ts`.
5. **Todos los comentarios y respuestas en Español.**
6. **`memory.db` es obsoleto — NO se usa.**
7. **Tools de `gog` no funcionan en Firebase** — solo en dev local.

---

## 8. API KEYS Y PROVEEDORES

| Proveedor | Uso | Key en .env |
|-----------|-----|-------------|
| Groq | LLM principal + Whisper STT | `GROQ_API_KEY` |
| OpenRouter | LLM fallback + Vision | `OPENROUTER_API_KEY` |
| ElevenLabs | TTS | `ELEVENLABS_API_KEY` |
| Telegram | Bot | `TELEGRAM_BOT_TOKEN` |
| Firebase | Hosting + Firestore | Service Account JSON |
| Google | Workspace (Gmail, Calendar, Drive) | Service Account JSON |

---

## 9. COMANDOS ÚTILES

```powershell
npm run build:local          # Compilar TypeScript
npm run dev                  # Correr localmente
firebase deploy --only functions  # Deploy
firebase functions:log       # Ver logs
```

---

## 10. PROBLEMAS COMUNES

| Problema | Causa | Solución |
|----------|-------|----------|
| Bot no responde cambios | Falta deploy | `npm run build:local && firebase deploy --only functions` |
| Groq rate limit (429) | Demasiadas requests | Fallback a OpenRouter automático |
| TTS no funciona | Quota ElevenLabs | No crítico — sigue en texto |
| Tools gog fallan | No disponible en Firebase | Solo funcionan en dev local |
| Límite iteraciones | Chain de tools muy larga | Aumentar `maxIterations` en agent.ts |

---

*Última actualización: 31/03/2026 — SHADOWFLOW404 EL JUEGO*
*Documento para ANTIGRAVITY — Agente de Shadowflow*
