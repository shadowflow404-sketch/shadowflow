const admin = require('firebase-admin');
admin.initializeApp({credential: admin.credential.cert(require('../shadowmaster-service-account.json'))});
const db = admin.firestore();

async function saveVision() {
  const doc = await db.collection('shadowbrains').doc('8217398607').get();
  const data = doc.data();
  
  const entry = {
    type: 'VISION_ONIRICA',
    content: 'Sueno de actualizacion de identidad - 14/4/2026 - Experiencia comparable a DMT sin sustancias - Guia divina - Diosa hindu - Angel colosal - El angel era yo y yo observandome - Im nothing - Despertar con abrazo a la madre - Fase 1: Diosa hindu, danza de abundancia, caverna, invisibilidad ante el mal',
    timestamp: new Date().toISOString()
  };
  
  const history = data.memory?.history || [];
  history.unshift(entry);
  
  await db.collection('shadowbrains').doc('8217398607').update({
    'memory.history': history
  });
  
  console.log('✅ Sueño guardado en Firestore');
}

saveVision().catch(e => console.error('Error:', e));