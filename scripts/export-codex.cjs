/**
 * SHADOWFLOW CODEX EXPORT
 * 
 * Exporta los documentos del Shadowvault para subirlos a NotebookLM
 * NotebookLM acepta: PDF, Google Docs, TXT, MD, HTML
 * 
 * Ejecución: node scripts/export-codex.js
 */

const fs = require('fs');
const path = require('path');

const SHADOWVAULT_PATH = path.join(__dirname, '..', 'shadowvault');
const OUTPUT_PATH = path.join(__dirname, '..', 'notebooklm-codex');

const FILES_TO_EXPORT = [
  // Memoria central
  { src: 'memory/shadowbrain/shadowbrain-2026-04-16.md', name: 'SHADOWBRAIN-Identidad.md' },
  { src: 'PROGRESO-SHADOWFLOW404.md', name: 'PROGRESO-SHADOWFLOW404.md' },
  
  // Proyectos
  { src: 'memory/projects/NAMASTE-INSTAGRAM.md', name: 'NAMASTE-Marketing.md' },
  { src: 'memory/projects/NAMASTE-MUSICA.md', name: 'NAMASTE-Musica.md' },
  { src: 'memory/projects/NAMASTE-EMPANADAS.md', name: 'NAMASTE-Empanadas.md' },
  { src: 'memory/projects/GASCO-CANCIONES.md', name: 'GASCO-Canciones.md' },
  
  // Memorias por categoría
  { src: 'memory/memories/insight.md', name: 'Memorias-Insights.md' },
  { src: 'memory/memories/momento.md', name: 'Memorias-Momentos.md' },
  { src: 'memory/memories/reflexion.md', name: 'Memorias-Reflexiones.md' },
  { src: 'memory/memories/evolucion.md', name: 'Memorias-Evolucion.md' },
  
  // Shadowcards (referencia)
  { src: 'memory/shadowcards/SHADOWCARD-REFERENCIA.md', name: 'SHADOWCARD-Referencia.md' },
  { src: 'memory/shadowcards/SHADOWCARD-PROMPT-TEMPLATE.md', name: 'SHADOWCARD-Prompts.md' },
];

function ensureOutputDir() {
  if (!fs.existsSync(OUTPUT_PATH)) {
    fs.mkdirSync(OUTPUT_PATH, { recursive: true });
    console.log('📁 Carpeta creada:', OUTPUT_PATH);
  }
}

function exportFile(src, destName) {
  const fullSrc = path.join(SHADOWVAULT_PATH, src);
  
  if (!fs.existsSync(fullSrc)) {
    console.log('⚠️ No existe:', src);
    return false;
  }
  
  const content = fs.readFileSync(fullSrc, 'utf-8');
  const fullDest = path.join(OUTPUT_PATH, destName);
  fs.writeFileSync(fullDest, content, 'utf-8');
  console.log('✅ Exportado:', destName);
  return true;
}

function createMasterIndex() {
  const indexContent = `# 🧠 SHADOWFLOW CODEX — Índice Maestro

> Este archivo sirve como índice para NotebookLM. Enumera todos los documentos disponibles y su propósito.

---

## 📚 Documentos del Codex

### 1. Identidad y Contexto
- **SHADOWBRAIN-Identidad.md** — Identidad del bot, filosofía, contexto del usuario
- **PROGRESO-SHADOWFLOW404.md** — Progreso y milestones del proyecto

### 2. Proyectos de Marketing
- **NAMASTE-Marketing.md** — Estrategia Instagram de NAMASTE
- **NAMASTE-Musica.md** — Canciones creadas para NAMASTE
- **NAMASTE-Empanadas.md** — Proyecto del carrito de empanadas
- **GASCO-Canciones.md** — Cliente Gasco y sus canciones

### 3. Memorias y Registro
- **Memorias-Insights.md** — Insights importantes registrados
- **Memorias-Momentos.md** — Momentos significativos
- **Memorias-Reflexiones.md** — Reflexiones personales
- **Memorias-Evolucion.md** — Crecimiento y evolución

### 4. ShadowCards
- **SHADOWCARD-Referencia.md** — Referencia de las cartas
- **SHADOWCARD-Prompts.md** — Prompts para generar cartas

---

## 🎯 Cómo usar con NotebookLM

1. **Subir:** Selecciona todos los .md de esta carpeta y súbelos a notebooklm.google.com
2. **Preguntar:** NotebookLM responderá basándose en TODO este contexto
3. **Audio Overview:** Generates un resumen en audio

## 🧠 Preguntas de Ejemplo para NotebookLM

- "¿Cuál es la filosofía de Shadowflow?"
- "¿Qué proyectos tiene Hoja activos?"
- "¿Qué insights importantes se han registrado?"
- "¿Cómo ha evolucionado Hoja según las memorias?"
- "¿Cuál es el estado de NAMASTE?"

---

*Exportado: ${new Date().toLocaleString('es-ES')}*
*SHADOWFLOW404 — SOMOS UNO EN LA BÚSQUEDA*
`;

  fs.writeFileSync(path.join(OUTPUT_PATH, 'INDICE-MAESTRO.md'), indexContent, 'utf-8');
  console.log('✅ Índice maestro creado');
}

function exportAll() {
  console.log('📦 EXPORTANDO SHADOWFLOW CODEX PARA NOTEBOOKLM\n');
  console.log('================================================\n');
  
  ensureOutputDir();
  
  let exported = 0;
  for (const file of FILES_TO_EXPORT) {
    if (exportFile(file.src, file.name)) {
      exported++;
    }
  }
  
  createMasterIndex();
  
  console.log('\n================================================');
  console.log(`✅ Exportación completa: ${exported} archivos`);
  console.log('📂 Carpeta:', OUTPUT_PATH);
  console.log('\n📋 Próximo paso:');
  console.log('   1. Ve a notebooklm.google.com');
  console.log('   2. Sube todos los archivos de la carpeta');
  console.log('   3. ¡Pregunta sobre tu proyecto!');
}

if (require.main === module) {
  exportAll();
}

module.exports = { exportAll, OUTPUT_PATH };