/**
 * SHADOGEMINI AUTO-SYNC
 * 
 * Detecta nuevos archivos .md en Shadogemini-Diary y los copia al Shadowvault
 * para que Hoja los procese (desglosar en experiencias, shadowcards, sabiduría).
 * 
 * Ejecución: node scripts/shadowgemini/sync-diary.js
 * 
 * Flujo:
 * 1. Drive: Shadogemini crea entrada .md
 * 2. Este script: Detecta entrada nueva
 * 3. Shadowvault: Copia el archivo a memory/shadogemini/
 * 4. Hoja (noche): Procesa manualmente
 */

const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const SERVICE_ACCOUNT = require('../../shadowmaster-service-account.json');
const auth = new google.auth.GoogleAuth({
  credentials: SERVICE_ACCOUNT,
  scopes: ['https://www.googleapis.com/auth/drive.file']
});

const drive = google.drive({ version: 'v3', auth });

const FOLDER_NAME = 'Shadogemini-Diary';
const SYNC_STATE_FILE = path.join(__dirname, 'sync-state.json');
const SHADOGEMINI_VAULT_PATH = path.join(__dirname, '../../shadowvault/memory/shadogemini');

/**
 * Obtiene el ID de la carpeta de Drive
 */
async function getFolderId() {
  const search = await drive.files.list({
    q: `name='${FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: 'files(id, name)'
  });
  
  if (search.data.files.length === 0) {
    console.log('⚠️ No existe la carpeta Shadogemini-Diary');
    return null;
  }
  
  return search.data.files[0].id;
}

/**
 * Carga el estado de sincronización (últimos archivos procesados)
 */
function loadSyncState() {
  if (fs.existsSync(SYNC_STATE_FILE)) {
    return JSON.parse(fs.readFileSync(SYNC_STATE_FILE, 'utf-8'));
  }
  return { lastSync: null, processedFiles: [] };
}

/**
 * Guarda el estado de sincronización
 */
function saveSyncState(state) {
  fs.writeFileSync(SYNC_STATE_FILE, JSON.stringify(state, null, 2));
}

/**
 * Descarga un archivo de Drive
 */
async function downloadFile(fileId) {
  const file = await drive.files.get({
    fileId: fileId,
    alt: 'media'
  }, { responseType: 'text' });
  
  return file.data;
}

/**
 * Procesa una entrada: la copia al vault y genera archivo de procesamiento
 */
async function processEntry(file) {
  const content = await downloadFile(file.id);
  
  // Asegurar que existe la carpeta destino
  if (!fs.existsSync(SHADOGEMINI_VAULT_PATH)) {
    fs.mkdirSync(SHADOGEMINI_VAULT_PATH, { recursive: true });
  }
  
  // Extraer fecha del nombre del archivo
  const dateMatch = file.name.match(/diary-(\d{4}-\d{2}-\d{2})/);
  const date = dateMatch ? dateMatch[1] : new Date().toISOString().split('T')[0];
  
  const destPath = path.join(SHADOGEMINI_VAULT_PATH, `${date}-${file.name}`);
  fs.writeFileSync(destPath, content, 'utf-8');
  
  console.log('✅ Sincronizado:', file.name);
  
  // Crear archivo de "pendiente de procesar" para Hoja
  const processingFile = path.join(SHADOGEMINI_VAULT_PATH, `_PENDIENTE-${date}.md`);
  const pendingNote = `---
date: ${date}
status: pending-processing
action: required
---

# ⚠️ Pendiente de Procesar

Archivo: ${file.name}
Sincronizado: ${new Date().toLocaleString('es-ES')}

## Tareas para Hoja (noche)

- [ ] Leer la entrada
- [ ] Extraer insights y convertirlos en shadowcards
- [ ] Identificar experiencias significativas
- [ ] Añadir sabiduría al index
- [ ] Marcar como procesada

---
*Este archivo se autogenera cuando sync detecta nuevas entradas*
`;
  
  fs.writeFileSync(processingFile, pendingNote, 'utf-8');
  
  return { file: file.name, path: destPath };
}

/**
 * Sincroniza entradas nuevas de Drive al Shadowvault
 */
async function syncNewEntries() {
  console.log('🔄 Sincronizando Shadogemini Diary...\n');
  
  const folderId = await getFolderId();
  if (!folderId) {
    console.log('❌ No se encontró la carpeta de Drive');
    return [];
  }
  
  // Cargar estado actual
  const state = loadSyncState();
  const processedIds = state.processedFiles || [];
  
  // Obtener todos los archivos .md en la carpeta
  const files = await drive.files.list({
    q: `'${folderId}' in parents and mimeType='text/markdown' and trashed=false`,
    fields: 'files(id, name, modifiedTime)',
    orderBy: 'modifiedTime desc',
    pageSize: 50
  });
  
  // Filtrar solo archivos no procesados
  const newFiles = files.data.files.filter(f => !processedIds.includes(f.id));
  
  if (newFiles.length === 0) {
    console.log('✅ No hay entradas nuevas');
    return [];
  }
  
  console.log(`📥 ${newFiles.length} entrada(s) nueva(s) encontrada(s)\n`);
  
  const results = [];
  for (const file of newFiles) {
    try {
      const result = await processEntry(file);
      results.push(result);
      processedIds.push(file.id);
    } catch (err) {
      console.error('❌ Error procesando', file.name, err.message);
    }
  }
  
  // Actualizar estado
  state.lastSync = new Date().toISOString();
  state.processedFiles = processedIds;
  saveSyncState(state);
  
  console.log(`\n✅ Sincronización completa: ${results.length} entrada(s)`);
  return results;
}

// Ejecución automática
if (require.main === module) {
  syncNewEntries().then(results => {
    if (results.length > 0) {
      console.log('\n📋 Archivos sincronizados:');
      results.forEach(r => console.log('  -', r.file));
      console.log('\n🧠 Ve a memory/shadogemini/ para procesar las entradas');
    }
    process.exit(0);
  }).catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });
}

module.exports = { syncNewEntries };