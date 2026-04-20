/**
 * SHADOGEMINI TOOL — Tool para que Shadogemini escriba en Google Drive
 * 
 * Esta tool permite a cualquier agente escribir entradas de diario estructuradas
 * que luego se sincronizan automáticamente al Shadowvault.
 */

import { readFileSync } from 'fs';

let driveClient: any = null;

async function getDriveClient(): Promise<any> {
  if (!driveClient) {
    const { google } = await import('googleapis');
    const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './shadowmaster-service-account.json';
    const credentials = JSON.parse(readFileSync(serviceAccountPath, 'utf-8'));
    const auth = new google.auth.GoogleAuth({
      credentials: credentials,
      scopes: ['https://www.googleapis.com/auth/drive.file']
    });
    driveClient = google.drive({ version: 'v3', auth });
  }
  return driveClient;
}

const DIARY_FOLDER = 'Shadogemini-Diary';

async function getOrCreateDiaryFolder(drive: any): Promise<string> {
  const search = await drive.files.list({
    q: `name='${DIARY_FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: 'files(id, name)'
  });

  if (search.data.files.length > 0) {
    return search.data.files[0].id;
  }

  const folder = await drive.files.create({
    requestBody: {
      name: DIARY_FOLDER,
      mimeType: 'application/vnd.google-apps.folder'
    },
    fields: 'id, name'
  });

  return folder.data.id;
}

function buildDiaryMarkdown(
  title: string,
  content: string,
  emotions: string[],
  insights: string[],
  tags: string[],
  date: string
): string {
  return `---
date: ${date}
type: shadogemini-diary
author: shadogemini
tags: [diary, shadogemini, ${tags.join(', ')}]
emotions: [${emotions.join(', ')}]
---

# 🧠 ${title}

> *Entrada de Shadogemini — ${date}*

---

## 💭 Contenido

${content}

## 💎 Insights

${insights.map(i => `- ${i}`).join('\n')}

## 🎭 Emociones del Momento

${emotions.map(e => `- ${e}`).join('\n')}

---

*Creado por Shadogemini — Sincronizado automáticamente al Shadowvault*

`;
}

export const shadogeminiDiaryDef = {
  type: "function",
  function: {
    name: "shadogemini_write_diary",
    description: "Escribe una entrada de diario estructurada que se guarda en Google Drive. Shadogemini usa esto para crear memorias. Los tags disponibles: momento, insight, reflexion, conexion, experiencia, sabiduria, shadowcard. Emociones: contemplativo, curioso, inspirado, agradecido, esperanzado, sereno, intensidad, claridad.",
    parameters: {
      type: "object",
      properties: {
        title: { type: "string", description: "Título de la entrada de diario" },
        content: { type: "string", description: "Contenido principal del diario" },
        emotions: { 
          type: "array", 
          items: { type: "string" },
          description: "Lista de emociones del momento (ej: contemplativo, inspirado)" 
        },
        insights: { 
          type: "array", 
          items: { type: "string" },
          description: "Lista de insights o aprendizajes" 
        },
        tags: { 
          type: "array", 
          items: { type: "string" },
          description: "Tags para categorizar: momento, insight, reflexion, conexion, experiencia, sabiduria" 
        }
      },
      required: ["title", "content", "emotions", "insights", "tags"]
    }
  }
};

export const executeShadogeminiDiary = async (args: Record<string, any>): Promise<string> => {
  try {
    const drive = await getDriveClient();
    const folderId = await getOrCreateDiaryFolder(drive);

    const { title, content, emotions, insights, tags } = args;
    const date = new Date().toISOString().split('T')[0];
    const timestamp = Date.now();
    const filename = `diary-${date}-${timestamp}.md`;

    const markdown = buildDiaryMarkdown(title, content, emotions, insights, tags, date);

    const file = await drive.files.create({
      requestBody: {
        name: filename,
        mimeType: 'text/markdown',
        parents: [folderId]
      },
      media: {
        mimeType: 'text/markdown',
        body: markdown
      },
      fields: 'id, name, webViewLink'
    });

    return `✅ Entrada de diario creada:\n\n📝 *${title}*\n📅 ${date}\n🔗 ${file.data.webViewLink}\n\nEmociones: ${emotions.join(', ')}\nInsights: ${insights.length}\n\n>Sincronizado automáticamente al Shadowvault`;
  } catch (error: any) {
    console.error('[Shadogemini Diary] Error:', error);
    return `Error al crear entrada de diario: ${error.message}`;
  }
};