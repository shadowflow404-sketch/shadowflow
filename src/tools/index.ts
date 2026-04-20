import { getCurrentTimeDef, executeGetCurrentTime } from './get_current_time.js';
import { 
  gmailSearchDef, executeGmailSearch, 
  gmailSendDef, executeGmailSend,
  calendarListDef, executeCalendarList,
  calendarCreateDef, executeCalendarCreate,
  driveSearchDef, executeDriveSearch
} from './gog.js';
import {
  driveUploadDef, executeDriveUpload,
  driveCreateFolderDef, executeDriveCreateFolder,
  driveListFoldersDef, executeDriveListFolders
} from './drive_upload.js';
import { shadogeminiDiaryDef, executeShadogeminiDiary } from './shadowgemini-diary.js';
import { generateImage, generateCardImage } from '../utils/imageGenerator.js';

export const imageGenDef = {
  type: "function",
  function: {
    name: "generate_image",
    description: "Genera una imagen usando IA. Perfecto para crear visualizaciones, arte, o representaciones de conceptos. Devuelve una URL de la imagen generada.",
    parameters: {
      type: "object",
      properties: {
        prompt: { 
          type: "string", 
          description: "Descripción detallada de la imagen que quieres generar. Sé específico sobre estilo, colores, composición y atmósfera." 
        },
        style: { 
          type: "string", 
          description: "Estilo artístico (opcional): 'realistic', 'anime', 'fantasy', 'cyberpunk', 'abstract', 'portrait'",
          enum: ['realistic', 'anime', 'fantasy', 'cyberpunk', 'abstract', 'portrait', 'dark fantasy']
        }
      },
      required: ["prompt"]
    }
  }
};

export const executeImageGen = async (args: Record<string, any>): Promise<string> => {
  try {
    let prompt = args.prompt;
    
    if (args.style) {
      const styleMap: Record<string, string> = {
        realistic: 'photorealistic, 4K, detailed',
        anime: 'anime style, vibrant colors',
        fantasy: 'fantasy art, magical, ethereal',
        cyberpunk: 'cyberpunk, neon lights, futuristic',
        abstract: 'abstract art, modern',
        portrait: 'portrait, detailed face',
        'dark fantasy': 'dark fantasy, gothic, mystical, epic'
      };
      const styleSuffix = styleMap[args.style] || args.style;
      prompt = `${prompt}, ${styleSuffix}`;
    }
    
    const imageUrl = await generateImage(prompt, { width: 1024, height: 1024 });
    
    return `✅ Imagen generada exitosamente!\n\n🔗 ${imageUrl}\n\n*Copia el enlace y ábrelo en tu navegador para ver la imagen.*`;
  } catch (error: any) {
    console.error('[ImageGen] Error:', error);
    return `Error al generar imagen: ${error.message}`;
  }
};



export const tools = [
  getCurrentTimeDef,
  imageGenDef,
  gmailSearchDef,
  gmailSendDef,
  calendarListDef,
  calendarCreateDef,
  driveSearchDef,
  driveUploadDef,
  driveCreateFolderDef,
  driveListFoldersDef,
  shadogeminiDiaryDef
];

export const executeTool = async (name: string, args: Record<string, any>): Promise<string> => {
  switch (name) {
    case 'get_current_time':
      return executeGetCurrentTime(args);
    case 'generate_image':
      return executeImageGen(args);
    case 'gmail_search':
      return executeGmailSearch(args);
    case 'gmail_send':
      return executeGmailSend(args);
    case 'calendar_list_events':
      return executeCalendarList(args);
    case 'calendar_create_event':
      return executeCalendarCreate(args);
    case 'drive_search':
      return executeDriveSearch(args);
    case 'drive_upload_file':
      return executeDriveUpload(args);
    case 'drive_create_folder':
      return executeDriveCreateFolder(args);
    case 'drive_list_folders':
      return executeDriveListFolders(args);
    case 'shadogemini_write_diary':
      return executeShadogeminiDiary(args);
    default:
      return `Error: Tool ${name} not found`;
  }
};
