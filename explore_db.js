const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

initializeApp({
  credential: cert('./shadowmaster-service-account.json')
});

const db = getFirestore();

async function exploreDatabase() {
  console.log('🔍 EXPLORANDO BASE DE DATOS SHADOWFLOW404\n');
  console.log('='.repeat(50));
  
  // Listar usuarios
  const usersSnap = await db.collection('users').get();
  console.log(`\n👥 USUARIOS: ${usersSnap.size}`);
  
  for (const userDoc of usersSnap.docs) {
    const userId = userDoc.id;
    console.log(`\n${'─'.repeat(50)}`);
    console.log(`📱 USER ID: ${userId}`);
    
    // Mensajes
    const messagesSnap = await db.collection('users').doc(userId).collection('messages').get();
    console.log(`💬 Mensajes: ${messagesSnap.size}`);
    
    // Memorias
    const memoriesSnap = await db.collection('users').doc(userId).collection('memories').get();
    console.log(`📝 Memorias: ${memoriesSnap.size}`);
    
    // ShadowCards
    const cardsSnap = await db.collection('users').doc(userId).collection('shadowcards').get();
    console.log(`🃏 ShadowCards: ${cardsSnap.size}`);
  }
  
  // Players
  const playersSnap = await db.collection('players').get();
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`\n⚔️ PLAYERS: ${playersSnap.size}`);
  
  for (const playerDoc of playersSnap.docs) {
    const player = playerDoc.data();
    console.log(`\n📊 PLAYER: ${player.name || playerDoc.id}`);
    console.log(`   Nivel: ${player.level}`);
    console.log(`   XP: ${player.xp}`);
    console.log(`   Título: ${player.title}`);
    console.log(`   Alineación: ${player.alignment}`);
  }
  
  // Player Stats
  const statsSnap = await db.collection('player_stats').get();
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`\n📈 STATS: ${statsSnap.size}`);
  
  for (const statDoc of statsSnap.docs) {
    const stats = statDoc.data();
    console.log(`\n📊 STATS: ${statDoc.id}`);
    console.log(`   Chakras: ${stats.chakras?.length || 0}`);
    console.log(`   Logros: ${stats.achievements?.length || 0}`);
    console.log(`   Cartas: ${stats.cards?.length || 0}`);
    console.log(`   Racha memorias: ${stats.streaks?.memory_streak || 0}`);
  }
  
  // ShadowBrains
  const brainsSnap = await db.collection('shadowbrains').get();
  console.log(`\n${'─'.repeat(50)}`);
  console.log(`\n🧠 SHADOWBRAINS: ${brainsSnap.size}`);
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ EXPLORACIÓN COMPLETA');
}

exploreDatabase().catch(console.error);
