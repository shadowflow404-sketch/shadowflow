import admin from 'firebase-admin';

admin.initializeApp({
  credential: admin.credential.cert('./shadowmaster-service-account.json')
});

const db = admin.firestore();

async function resetShadowCards() {
  console.log('🔄 RESET DE SHADOWCARDS\n');
  console.log('='.repeat(50));
  
  const userId = '8217398607';
  
  // Ver estado actual
  const cardsSnap = await db.collection('users').doc(userId).collection('shadowcards').get();
  console.log(`\n📊 ShadowCards actuales: ${cardsSnap.size}`);
  
  cardsSnap.docs.forEach(doc => {
    const card = doc.data();
    console.log(`  - ${card.name} (${card.rarity})`);
  });
  
  // Eliminar todas las shadowcards
  console.log('\n🗑️ Eliminando shadowcards...');
  
  const batch = db.batch();
  cardsSnap.docs.forEach(doc => {
    batch.delete(doc.ref);
  });
  
  await batch.commit();
  console.log(`✅ Eliminadas ${cardsSnap.size} shadowcards`);
  
  // Verificar
  const verifySnap = await db.collection('users').doc(userId).collection('shadowcards').get();
  console.log(`\n✅ Verificación: ${verifySnap.size} shadowcards restantes`);
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ RESET COMPLETO');
}

resetShadowCards().catch(console.error);
