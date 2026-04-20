/**
 * SHADOWVAULT SESSION SAVER
 * Guarda la sesión actual de Antigravity/OpenCode en Markdown
 * 
 * Uso: node scripts/save-session.js [notas...]
 * 
 * Ejemplo: node scripts/save-session.js "Implementé el sistema de memoria"
 * Ejemplo: node scripts/save-session.js "Creé la estructura del Shadowvault" "Agregué 3 scripts nuevos"
 */

const fs = require('fs');
const path = require('path');

const SHADOWVAULT_PATH = path.join(__dirname, '..', 'shadowvault', 'sessions', 'antigravity');

const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('❌ Uso: node scripts/save-session.js [notas...]');
  console.log('   Ejemplo: node scripts/save-session.js "Trabajo realizado"');
  process.exit(1);
}

const now = new Date();
const dateStr = now.toISOString().split('T')[0];
const timeStr = now.toTimeString().split(' ')[0].substring(0, 5).replace(/:/g, '-');
const filename = `antigravity-${dateStr}-${timeStr}.md`;

const sessionContent = args.join(' ');

let content = `---
date: ${now.toISOString()}
agent: antigravity
type: session-note
tags: [session, antigravity, opencode]
---

# Sesión Antigravity - ${now.toLocaleDateString('es-ES')}

> **Guardado:** ${now.toLocaleString('es-ES')}

---

## Resumen de la Sesión

${sessionContent}

---

## Acciones Tomadas

`;

fs.writeFileSync(path.join(SHADOWVAULT_PATH, filename), content, 'utf8');

console.log(`✅ Sesión guardada: ${filename}`);
console.log(`📁 Ubicación: ${SHADOWVAULT_PATH}\\${filename}`);
