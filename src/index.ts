import { onRequest } from 'firebase-functions/v2/https';
import { webhookCallback } from 'grammy';
import { bot } from './bot/telegram.js';
import { config } from './config.js'; 

if (!config.TELEGRAM_BOT_TOKEN || config.TELEGRAM_BOT_TOKEN.includes("SUSTITUYE")) {
  console.error("❌ ERROR: El token de Telegram no está configurado.");
}
// Deploy forzado: 30/03/2026 - imagen y voz habilitado

// Webhook de Telegram envuelto en una Firebase HTTP Cloud Function
export const shadowmaster = onRequest(
  {
    region: "us-central1",
    memory: "512MiB",
    maxInstances: 1, 
    timeoutSeconds: 60,
    invoker: 'public'
  },
  webhookCallback(bot, 'express') // 'express' es el framework subyacente de v2 onRequest
);
