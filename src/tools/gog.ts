import { exec } from 'child_process';
import { promisify } from 'util';
import { config } from '../config.js';

const execAsync = promisify(exec);

/**
 * Ejecuta un comando de la CLI 'gog' y devuelve la salida o el error.
 */
async function runGog(args: string[]): Promise<string> {
  const command = `${config.GOG_PATH} ${args.join(' ')} --no-input`;
  try {
    const { stdout, stderr } = await execAsync(command);
    if (stderr && !stdout) return `Error: ${stderr}`;
    return stdout || "Operación completada exitosamente.";
  } catch (error: any) {
    return `Error ejecutando gog: ${error.message}`;
  }
}

// --- Gmail Search ---
export const gmailSearchDef = {
  type: "function",
  function: {
    name: "gmail_search",
    description: "Busca correos electrónicos en Gmail usando operadores de búsqueda de Google (ej: 'from:someone', 'newer_than:1d').",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Consulta de búsqueda de Gmail." },
        max: { type: "number", description: "Número máximo de resultados (por defecto 10).", default: 10 }
      },
      required: ["query"]
    }
  }
};

export const executeGmailSearch = async (args: any) => {
  return await runGog(['gmail', 'search', `"${args.query}"`, '--max', (args.max || 10).toString(), '--json']);
};

// --- Gmail Send ---
export const gmailSendDef = {
  type: "function",
  function: {
    name: "gmail_send",
    description: "Envía un correo electrónico simple.",
    parameters: {
      type: "object",
      properties: {
        to: { type: "string", description: "Email del destinatario." },
        subject: { type: "string", description: "Asunto del correo." },
        body: { type: "string", description: "Cuerpo del mensaje (texto plano)." }
      },
      required: ["to", "subject", "body"]
    }
  }
};

export const executeGmailSend = async (args: any) => {
  return await runGog(['gmail', 'send', '--to', args.to, '--subject', `"${args.subject}"`, '--body', `"${args.body}"`]);
};

// --- Calendar List Events ---
export const calendarListDef = {
  type: "function",
  function: {
    name: "calendar_list_events",
    description: "Lista eventos del calendario para un ID específico y rango de tiempo.",
    parameters: {
      type: "object",
      properties: {
        calendarId: { type: "string", description: "ID del calendario (ej: 'primary').", default: "primary" },
        from: { type: "string", description: "Fecha inicio en formato ISO (opcional)." },
        to: { type: "string", description: "Fecha fin en formato ISO (opcional)." }
      },
      required: []
    }
  }
};

export const executeCalendarList = async (args: any) => {
  const cmdArgs = ['calendar', 'events', args.calendarId || 'primary'];
  if (args.from) { cmdArgs.push('--from', args.from); }
  if (args.to) { cmdArgs.push('--to', args.to); }
  cmdArgs.push('--json');
  return await runGog(cmdArgs);
};

// --- Calendar Create Event ---
export const calendarCreateDef = {
  type: "function",
  function: {
    name: "calendar_create_event",
    description: "Crea un nuevo evento en el calendario.",
    parameters: {
      type: "object",
      properties: {
        calendarId: { type: "string", description: "ID del calendario.", default: "primary" },
        summary: { type: "string", description: "Título del evento." },
        from: { type: "string", description: "Fecha y hora de inicio (ISO)." },
        to: { type: "string", description: "Fecha y hora de fin (ISO)." }
      },
      required: ["summary", "from", "to"]
    }
  }
};

export const executeCalendarCreate = async (args: any) => {
  return await runGog([
    'calendar', 'create', args.calendarId || 'primary',
    '--summary', `"${args.summary}"`,
    '--from', args.from,
    '--to', args.to
  ]);
};

// --- Drive Search ---
export const driveSearchDef = {
  type: "function",
  function: {
    name: "drive_search",
    description: "Busca archivos en Google Drive.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "Término de búsqueda o nombre de archivo." },
        max: { type: "number", description: "Límite de resultados.", default: 10 }
      },
      required: ["query"]
    }
  }
};

export const executeDriveSearch = async (args: any) => {
  return await runGog(['drive', 'search', `"${args.query}"`, '--max', (args.max || 10).toString(), '--json']);
};
