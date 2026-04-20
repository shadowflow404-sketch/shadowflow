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

export const driveUploadDef = {
  type: "function",
  function: {
    name: "drive_upload_file",
    description: "Crea y sube un archivo a Google Drive. Útil para generar rutinas, reportes, plantillas en formato CSV o texto. Devuelve el link del archivo.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "Nombre del archivo con extensión (ej: 'rutina_semanal.csv', 'reporte.txt')." },
        content: { type: "string", description: "Contenido del archivo en texto plano. Para CSV, usa formato separado por comas." },
        folderId: { type: "string", description: "ID de la carpeta de Drive donde guardar (opcional). Si no se especifica, se guarda en la raíz." }
      },
      required: ["name", "content"]
    }
  }
};

export const executeDriveUpload = async (args: Record<string, any>): Promise<string> => {
  try {
    const drive = await getDriveClient();
    const name = args.name as string;
    const content = args.content as string;
    const folderId = args.folderId as string | undefined;
    
    let mimeType = 'text/plain';
    if (name.endsWith('.csv')) {
      mimeType = 'text/csv';
    } else if (name.endsWith('.json')) {
      mimeType = 'application/json';
    } else if (name.endsWith('.html')) {
      mimeType = 'text/html';
    } else if (name.endsWith('.md')) {
      mimeType = 'text/markdown';
    }

    const fileMetadata: any = {
      name: name,
      mimeType: mimeType
    };

    if (folderId) {
      fileMetadata.parents = [folderId];
    }

    const buffer = Buffer.from(content, 'utf-8');
    const media = {
      mimeType: mimeType,
      body: buffer
    };

    const file = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, name, webViewLink'
    });

    if (file.data.webViewLink) {
      return `✅ Archivo creado exitosamente:\n\n📄 *${file.data.name}*\n🔗 ${file.data.webViewLink}\n\nID: ${file.data.id}`;
    }

    return `✅ Archivo "${file.data.name}" creado. ID: ${file.data.id}`;
  } catch (error: any) {
    console.error('[Drive Upload] Error:', error);
    return `Error al subir archivo: ${error.message}`;
  }
};

export const driveCreateFolderDef = {
  type: "function",
  function: {
    name: "drive_create_folder",
    description: "Crea una carpeta nueva en Google Drive.",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string", description: "Nombre de la carpeta." },
        parentId: { type: "string", description: "ID de la carpeta padre (opcional)." }
      },
      required: ["name"]
    }
  }
};

export const executeDriveCreateFolder = async (args: Record<string, any>): Promise<string> => {
  try {
    const drive = await getDriveClient();
    const name = args.name as string;
    const parentId = args.parentId as string | undefined;
    
    const folderMetadata: any = {
      name: name,
      mimeType: 'application/vnd.google-apps.folder'
    };

    if (parentId) {
      folderMetadata.parents = [parentId];
    }

    const folder = await drive.files.create({
      requestBody: folderMetadata,
      fields: 'id, name, webViewLink'
    });

    return `✅ Carpeta creada:\n\n📁 *${name}*\n🔗 ${folder.data.webViewLink || 'Link no disponible'}\n\nID: ${folder.data.id}`;
  } catch (error: any) {
    console.error('[Drive Create Folder] Error:', error);
    return `Error al crear carpeta: ${error.message}`;
  }
};

export const driveListFoldersDef = {
  type: "function",
  function: {
    name: "drive_list_folders",
    description: "Lista las carpetas en la raíz de Google Drive.",
    parameters: {
      type: "object",
      properties: {},
      required: []
    }
  }
};

export const executeDriveListFolders = async (args: Record<string, any> = {}): Promise<string> => {
  try {
    const drive = await getDriveClient();
    
    const response = await drive.files.list({
      q: "mimeType='application/vnd.google-apps.folder' and 'root' in parents",
      fields: 'files(id, name, webViewLink)',
      pageSize: 50
    });

    if (!response.data.files || response.data.files.length === 0) {
      return 'No hay carpetas en tu Drive.';
    }

    let result = '📁 *Carpetas en Drive:*\n\n';
    response.data.files.forEach((folder: any) => {
      result += `• *${folder.name}*\n  ID: \`${folder.id}\`\n\n`;
    });

    return result;
  } catch (error: any) {
    console.error('[Drive List Folders] Error:', error);
    return `Error al listar carpetas: ${error.message}`;
  }
};
