/**
 * SHADOWVAULT EXPORTER
 * Exporta historial de Firestore → archivos Markdown
 * 
 * Uso: node scripts/export-firestore-session.js [opciones]
 * 
 * Opciones:
 *   --agent=shadowmaster  → Exporta sesiones del bot de Telegram
 *   --agent=antigravity  → Exporta sesiones de Antigravity (OpenCode)
 *   --days=7             → Últimos 7 días (default: todos)
 *   --format=conversation → Formato conversación (default)
 *   --format=summary      → Solo resumen
 */

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

admin.initializeApp({ credential: admin.credential.cert(require('../shadowmaster-service-account.json')) });
const db = admin.firestore();

const USER_ID = '8217398607';
const SHADOWVAULT_PATH = path.join(__dirname, '..', 'shadowvault', 'sessions');

// Parsear argumentos
const args = process.argv.slice(2);
let agent = 'shadowmaster';
let daysBack = null;
let format = 'conversation';

args.forEach(arg => {
  if (arg.startsWith('--agent=')) agent = arg.replace('--agent=', '');
  if (arg.startsWith('--days=')) daysBack = parseInt(arg.replace('--days=', ''));
  if (arg.startsWith('--format=')) format = arg.replace('--format=', '');
});

async function exportSessions() {
  console.log(`🔄 Exportando sesiones de ${agent}...`);
  
  // Calcular fecha límite
  let dateFilter = null;
  if (daysBack) {
    dateFilter = new Date();
    dateFilter.setDate(dateFilter.getDate() - daysBack);
  }
  
  // Obtener mensajes
  let query = db.collection('users').doc(USER_ID).collection('messages')
    .orderBy('created_at', 'desc');
  
  const messagesSnap = await query.get();
  const messages = [];
  
  messagesSnap.forEach(doc => {
    const data = doc.data();
    let msgDate = data.created_at?.toDate();
    
    if (dateFilter && msgDate && msgDate < dateFilter) return;
    
    messages.push({
      ...data,
      date: msgDate
    });
  });
  
  // Invertir para tener orden cronológico
  messages.reverse();
  
  if (messages.length === 0) {
    console.log('⚠️ No hay mensajes para exportar');
    return;
  }
  
  // Agrupar por sesión (separados por >15 min)
  const sessions = [];
  let currentSession = [];
  let lastTime = null;
  
  messages.forEach(msg => {
    if (!msg.date) return;
    
    if (lastTime) {
      const diff = (msg.date - lastTime) / 1000 / 60; // minutos
      if (diff > 15) {
        sessions.push([...currentSession]);
        currentSession = [];
      }
    }
    
    currentSession.push(msg);
    lastTime = msg.date;
  });
  
  if (currentSession.length > 0) {
    sessions.push(currentSession);
  }
  
  console.log(`📊 Encontradas ${sessions.length} sesiones (${messages.length} mensajes)`);
  
  // Exportar cada sesión
  for (let i = sessions.length - 1; i >= 0; i--) {
    const session = sessions[i];
    const firstMsg = session[0];
    const lastMsg = session[session.length - 1];
    
    const dateStr = firstMsg.date.toISOString().split('T')[0];
    const timeStr = firstMsg.date.toTimeString().split(' ')[0].substring(0, 5);
    const filename = `${agent}-${dateStr}-${timeStr}.md`;
    
    let content = '';
    
    if (format === 'conversation') {
      content = generateConversationMD(session, agent);
    } else {
      content = generateSummaryMD(session, agent);
    }
    
    const filepath = path.join(SHADOWVAULT_PATH, agent, filename);
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`✅ Guardado: ${filepath}`);
  }
  
  console.log(`\n🎉 Exportación completa: ${sessions.length} sesiones`);
}

function generateConversationMD(session, agent) {
  const firstMsg = session[0];
  const lastMsg = session[session.length - 1];
  
  let md = `---
date: ${firstMsg.date.toISOString()}
agent: ${agent}
messages: ${session.length}
tags: [session, ${agent}]
---

# Sesión ${agent} - ${firstMsg.date.toLocaleDateString('es-ES')}

> **Iniciada:** ${firstMsg.date.toLocaleString('es-ES')}  
> **Finalizada:** ${lastMsg.date.toLocaleString('es-ES')}  
> **Mensajes:** ${session.length}

---

`;
  
  session.forEach(msg => {
    const role = msg.role === 'user' ? '👤 Hoja' : 
                 msg.role === 'assistant' ? '🤖 Shadowmaster' :
                 msg.role === 'tool' ? '🔧 Tool' : '📝 Sistema';
    
    md += `## ${role}\n\n${msg.content}\n\n---\n\n`;
  });
  
  md += `
---

*Exportado desde Firestore - Shadowvault*
`;
  
  return md;
}

function generateSummaryMD(session, agent) {
  const firstMsg = session[0];
  const lastMsg = session[session.length - 1];
  
  const userMsgs = session.filter(m => m.role === 'user');
  const assistantMsgs = session.filter(m => m.role === 'assistant');
  
  let md = `---
date: ${firstMsg.date.toISOString()}
agent: ${agent}
messages: ${session.length}
tags: [session, ${agent}]
---

# Sesión ${agent} - ${firstMsg.date.toLocaleDateString('es-ES')}

> **Fecha:** ${firstMsg.date.toLocaleString('es-ES')}  
> **Duración:** ~${Math.round((lastMsg.date - firstMsg.date) / 1000 / 60)} min  
> **Mensajes:** ${session.length} (${userMsgs.length} usuario, ${assistantMsgs.length} asistente)

## Resumen

`;
  
  // Primeros y últimos mensajes
  if (userMsgs.length > 0) {
    md += `### Primer mensaje del usuario\n${userMsgs[0].content.substring(0, 200)}...\n\n`;
  }
  
  if (userMsgs.length > 1) {
    md += `### Último mensaje del usuario\n${userMsgs[userMsgs.length - 1].content.substring(0, 200)}...\n\n`;
  }
  
  // Temas discutidos (primeros 200 chars de cada mensaje de usuario)
  if (userMsgs.length > 0) {
    md += `### Temas\n`;
    userMsgs.forEach((m, i) => {
      md += `- ${m.content.substring(0, 100)}...\n`;
    });
  }
  
  md += `
---

*Exportado desde Firestore - Shadowvault*
`;
  
  return md;
}

exportSessions().catch(console.error);
