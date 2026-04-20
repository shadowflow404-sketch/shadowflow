import dotenv from 'dotenv';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';

dotenv.config();

// Fix for Google SDK trying to use a missing service-account.json file in the cloud
if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  const credPath = path.isAbsolute(process.env.GOOGLE_APPLICATION_CREDENTIALS) 
    ? process.env.GOOGLE_APPLICATION_CREDENTIALS 
    : path.resolve(process.cwd(), process.env.GOOGLE_APPLICATION_CREDENTIALS);
    
  if (!fs.existsSync(credPath)) {
    console.warn(`[Config] GOOGLE_APPLICATION_CREDENTIALS points to missing file: ${credPath}. Unsetting to use default credentials.`);
    delete process.env.GOOGLE_APPLICATION_CREDENTIALS;
  }
}

const envSchema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().min(1, "El token de Telegram es obligatorio"),
  TELEGRAM_ALLOWED_USER_IDS: z.string().min(1, "Los user IDs permitidos son obligatorios"),
  GROQ_API_KEY: z.string().min(1, "La clave de Groq es obligatoria"),
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODEL: z.string().default('openrouter/free'),
  OPENROUTER_VISION_MODEL: z.string().default('anthropic/claude-3-haiku'),
  DB_PATH: z.string().default('./memory.db'),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
  ELEVENLABS_API_KEY: z.string().min(1, "La clave de ElevenLabs es obligatoria"),
  GOG_PATH: z.string().default('gog'),
  GEMINI_API_KEY: z.string().optional()
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error("❌ Error en las variables de entorno:");
  for (const issue of _env.error.issues) {
    console.error(`- ${issue.path[0]}: ${issue.message}`);
  }
  process.exit(1);
}

export const config = {
  ..._env.data,
  ALLOWED_USERS: _env.data.TELEGRAM_ALLOWED_USER_IDS.split(',').map(id => id.trim())
};
