/**
 * SHADOWVAULT FULL SYNC
 * Sincroniza todo desde Firestore → Shadowvault (Markdown)
 * 
 * Uso: node scripts/sync-shadowvault.js
 * 
 * Exporta:
 * - Historial de mensajes (sessions/)
 * - Memorias (memory/memories/)
 * - ShadowBrain (memory/shadowbrain/)
 * - Preferencias (memory/preferences/)
 */

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

admin.initializeApp({ credential: admin.credential.cert(require('../shadowmaster-service-account.json')) });
const db = admin.firestore();

const USER_ID = '8217398607';
const SHADOWVAULT_PATH = path.join(__dirname, '..', 'shadowvault');

async function syncAll() {
  console.log('🧠 SHADOWVAULT FULL SYNC');
  console.log('========================\n');
  
  await syncShadowBrain();
  await syncMemories();
  await syncMessages();
  
  console.log('\n🎉 Sincronización completa!');
}

async function syncShadowBrain() {
  console.log('📦 Sincronizando ShadowBrain...');
  
  const brain = await db.collection('shadowbrains').doc(USER_ID).get();
  
  if (!brain.exists) {
    console.log('⚠️ No existe ShadowBrain');
    return;
  }
  
  const data = brain.data();
  const now = new Date().toISOString().split('T')[0];
  const filepath = path.join(SHADOWVAULT_PATH, 'memory', 'shadowbrain', `shadowbrain-${now}.md`);
  
  let md = `---
date: ${now}
source: firestore
tags: [shadowbrain, identity, memory]
---

# SHADOWBRAIN - ${now}

> ⚠️ Este archivo se sobrescribe en cada sincronización
> Para guardar versiones, manualmente copiar a otro archivo

---

## Identidad

- **Bot:** ${data.identity?.bot_name}
- **Título:** ${data.identity?.bot_title}
- **Usuario:** ${data.identity?.user_name}
- **Conexión:** ${data.identity?.connection_type}
- **Filosofía:** ${data.identity?.philosophy}

## Descripción

${data.identity?.bot_description}

---

## Memoria Acumulada

### Preferencias Aprendidas

`;
  
  if (data.memory?.learned_preferences) {
    data.memory.learned_preferences.forEach(p => {
      md += `- ${p.content?.content || JSON.stringify(p.content)}\n`;
    });
  }
  
  md += `\n### Metas\n\n`;
  
  if (data.memory?.goals) {
    data.memory.goals.forEach(g => {
      md += `- ${g.content?.content || JSON.stringify(g.content)} (${g.content?.progress || 'sin progreso'})\n`;
    });
  }
  
  md += `\n### Insights\n\n`;
  
  if (data.memory?.insights) {
    data.memory.insights.forEach(i => {
      md += `- ${i.content?.content || JSON.stringify(i.content)}\n`;
    });
  }
  
  md += `\n---\n\n*Sincronizado desde Firestore - ${new Date().toLocaleString('es-ES')}*\n`;
  
  fs.writeFileSync(filepath, md, 'utf8');
  console.log(`✅ ShadowBrain exportado`);
}

async function syncMemories() {
  console.log('📝 Sincronizando Memorias...');
  
  const memories = await db.collection('users').doc(USER_ID).collection('memories')
    .orderBy('created_at', 'desc').get();
  
  const categories = {};
  
  memories.forEach(doc => {
    const data = doc.data();
    const cat = data.category || 'momento';
    
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push({
      date: data.created_at?.toDate(),
      content: data.content,
      tags: data.tags
    });
  });
  
  // Guardar por categoría
  for (const [cat, items] of Object.entries(categories)) {
    const catPath = path.join(SHADOWVAULT_PATH, 'memory', 'memories');
    if (!fs.existsSync(catPath)) fs.mkdirSync(catPath, { recursive: true });
    
    let md = `---
date: ${new Date().toISOString().split('T')[0]}
category: ${cat}
count: ${items.length}
tags: [memory, ${cat}]
---

# Memorias: ${cat}

> ${items.length} memorias guardadas

---

`;
    
    items.forEach(item => {
      const dateStr = item.date ? item.date.toLocaleDateString('es-ES') : 'sin fecha';
      md += `## ${dateStr}\n\n${item.content}\n\n---\n\n`;
    });
    
    const filepath = path.join(catPath, `${cat}.md`);
    fs.writeFileSync(filepath, md, 'utf8');
  }
  
  console.log(`✅ ${Object.keys(categories).length} categorías exportadas`);
}

async function syncMessages() {
  console.log('💬 Sincronizando Mensajes (últimos 30)...');
  
  const messages = await db.collection('users').doc(USER_ID).collection('messages')
    .orderBy('created_at', 'desc').limit(30).get();
  
  const now = new Date().toISOString().split('T')[0];
  const filepath = path.join(SHADOWVAULT_PATH, 'sessions', 'shadowmaster', `recent-${now}.md`);
  
  let md = `---
date: ${now}
agent: shadowmaster
type: recent-messages
count: ${messages.size}
tags: [messages, recent, shadowmaster]
---

# Mensajes Recientes - ${now}

> Últimos ${messages.size} mensajes del bot de Telegram

---

`;
  
  messages.docs.reverse().forEach(doc => {
    const data = doc.data();
    const role = data.role === 'user' ? '👤 Hoja' : '🤖 Shadowmaster';
    const dateStr = data.created_at?.toDate()?.toLocaleString('es-ES') || 'sin fecha';
    
    md += `### ${role} - ${dateStr}\n\n${data.content}\n\n---\n\n`;
  });
  
  md += `\n---\n\n*Sincronizado desde Firestore - ${new Date().toLocaleString('es-ES')}*\n`;
  
  fs.writeFileSync(filepath, md, 'utf8');
  console.log(`✅ Mensajes exportados`);
}

syncAll().catch(console.error);
