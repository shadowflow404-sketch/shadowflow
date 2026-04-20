/**
 * SHADOGEMINI DIARY — Tool para escribir diarios estructurados en Google Drive
 * 
 * Shadogemini usa esto para crear entradas de diario con estructura predefinida.
 * Cada entrada se guarda como .md y el sync automático la lleva al Shadowvault.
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
let folderId = null;

/**
 * Plantilla para entradas de diario estructurado
 */
const DIARY_TEMPLATE = (date, title, content, emotions, insights, tags) => `---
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

*Creado por Shadogemini — Sincronizado automáticamente*

`;

/**
 * Obtiene o crea la carpeta de Shadogemini Diary
 */
async function getOrCreateFolder() {
  if (folderId) return folderId;
  
  // Buscar carpeta existente
  const search = await drive.files.list({
    q: `name='${FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: 'files(id, name)'
  });
  
  if (search.data.files.length > 0) {
    folderId = search.data.files[0].id;
    console.log('📁 Carpeta existente:', folderId);
    return folderId;
  }
  
  // Crear carpeta nueva
  const folder = await drive.files.create({
    requestBody: {
      name: FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder'
    },
    fields: 'id, name'
  });
  
  folderId = folder.data.id;
  console.log('✅ Carpeta creada:', folderId);
  return folderId;
}

/**
 * Crea una entrada de diario estructurada
 */
async function createDiaryEntry(entry) {
  const folderId = await getOrCreateFolder();
  
  const {
    title = 'Sin título',
    content = '',
    emotions = [],
    insights = [],
    tags = []
  } = entry;
  
  const date = entry.date || new Date().toISOString().split('T')[0];
  const filename = `diary-${date}-${Date.now()}.md`;
  const markdown = DIARY_TEMPLATE(date, title, content, emotions, insights, tags);
  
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
  
  return {
    id: file.data.id,
    name: file.data.name,
    link: file.data.webViewLink
  };
}

/**
 * Lista las entradas de diario existentes
 */
async function listDiaryEntries(limit = 10) {
  const folderId = await getOrCreateFolder();
  
  const entries = await drive.files.list({
    q: `'${folderId}' in parents and mimeType='text/markdown' and trashed=false`,
    fields: 'files(id, name, modifiedTime)',
    orderBy: 'modifiedTime desc',
    pageSize: limit
  });
  
  return entries.data.files.map(f => ({
    id: f.id,
    name: f.name,
    modified: f.modifiedTime
  }));
}

/**
 * Obtiene el contenido de una entrada específica
 */
async function getDiaryEntry(fileId) {
  const file = await drive.files.get({
    fileId: fileId,
    alt: 'media'
  });
  
  return file.data;
}

// Exportar para uso como módulo
module.exports = {
  createDiaryEntry,
  listDiaryEntries,
  getDiaryEntry,
  getOrCreateFolder
};

// CLI para testing
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args[0] === 'create') {
    // node shadogemini-diary.js create "Título" "Contenido" "emocion1,emocion2" "insight1,insight2" "tag1,tag2"
    const entry = {
      title: args[1] || 'Entrada de prueba',
      content: args[2] || 'Contenido automático desde Shadogemini',
      emotions: args[3] ? args[3].split(',') : ['contemplativo'],
      insights: args[4] ? args[4].split(',') : ['Test de integración'],
      tags: args[5] ? args[5].split(',') : ['test']
    };
    
    createDiaryEntry(entry).then(result => {
      console.log('✅ Entrada creada:', result);
    }).catch(console.error);
  } else if (args[0] === 'list') {
    listDiaryEntries().then(entries => {
      console.log('📝 Entradas:', entries);
    });
  } else {
    console.log('Usage: node shadogemini-diary.js [create|list] [args...]');
  }
}