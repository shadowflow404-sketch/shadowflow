/**
 * SHIRLEY NAIL GODDESS - Agregar carta legendaria
 */

import admin from 'firebase-admin';
import fs from 'fs';

function initFirebase() {
  try {
    const possiblePaths = [
      '../shadowmaster-service-account.json',
      'C:/Users/kv122/Desktop/Shadowflow/shadowmaster-service-account.json'
    ];
    
    let serviceAccount = null;
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        serviceAccount = p;
        break;
      }
    }
    
    if (serviceAccount && !admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
    }
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

const SHIRLEY_PROMPT = {
  character_id: 'shirley_naail_goddess',
  name: 'Shirley — La Diosa del Diseño',
  type: 'arquetipo',
  unit: 'chaman',
  element: 'fuego',
  rarity: 'legendary',
  description: 'La reina absoluta del diseño de uñas. Sus manos son instrumentos de arte, cada uña es un lienzo, cada pincelada transforma. Rubia, letal, beautiful. Ella no pinta uñas — ella crea obra maestra.',
  flavor_text: '"Cada uña es una extensión del alma. Mi arte no tiene límites."',
  prompt_full: `TCG Card: SHIRLEY — LA DIOSA DEL DISEÑO
Legendary Card | Element: Fire | Unit: Chamán

VISUAL DESCRIPTION:
A breathtakingly beautiful blonde woman standing in an elegant nail salon transformed into a mystical temple. She has long flowing golden blonde hair with subtle flame-like highlights, hourglass figure, and radiant confidence. She's wearing an outfit that merges haute couture with nail salon aesthetics — a designer dress with nail polish bottle patterns, pearl accessories, and elbow-length designer gloves that she removes to reveal perfectly manicured nails glowing with magical fire. Her eyes are fierce amber/golden like a lioness. Around her float enchanted nail polish bottles that orbit her like planets, each containing a different magical color — ruby red, golden flame, hot pink, electric blue. Her nails themselves are EXTREMELY detailed — each one a masterpiece of nail art with tiny flames, crystals, gold leaf, marble patterns, and intricate designs that pulse with fire energy. She holds a brush that trails actual fire and magic. Behind her: a throne made of nail polish bottles, a golden lion companion, and flames that form beautiful roses.

STYLE: Ultra-detailed fashion illustration meets fantasy art, holographic card effect, TCG game art style, beauty editorial photography aesthetic
ARTISTIC INFLUENCE: Fashion magazine beauty editorials, nail art tutorials, fantasy queen illustrations, anime magical girl transformations, luxury beauty branding
COLOR PALETTE: 
- Primary: Blonde gold (#FFD700, #F5C542, #DAA520)
- Secondary: Fiery reds (#FF4500, #DC143C, #FF6B6B)
- Accent: Hot pinks (#FF1493, #FF69B4)
- Magic: Ethereal whites (#FFF8DC), crystal blues (#00BFFF)
- Background: Deep burgundy (#800020), rose gold (#B76E79)

LIGHTING: 
- Studio-quality beauty lighting (Rembrandt lighting on face)
- Magical fire glow emanating from her nails
- Sparkle effects like in beauty product photography
- Rim lighting with warm fire tones
- Reflective surfaces showing polish shine

ATMOSPHERE: 
- Elegant luxury meets powerful magic
- Confident, empowering feminine energy
- Beauty as weapon, art as power
- Professional mastery meets mystical ability
- Warm, inviting, yet dangerous beauty

EXPRESSION: 
- Confident smirk, not quite a smile
- Eyes that say "I know I'm the best"
- Makeup: Flawless foundation, winged eyeliner, nude lips with gloss, filled-in brows
- Expression of creative power and mastery

DETAILS - THE NAILS (EXTREMELY IMPORTANT):
Each nail must be a different masterpiece:
- Thumb: French tip with tiny flames dancing
- Index: Marble gel effect with gold swirls
- Middle: Cherry blossom design with pink crystals
- Ring: Leopard print with ruby red base
- Pinky: Gradient from red to gold with butterfly wing pattern
All nails have: Builder gel volume, high shine gloss finish, nail rings on some fingers, tiny gems, chrome flakes, 3D flower accents

OUTFIT:
- Designer off-shoulder dress in burgundy velvet
- Pearl and crystal jewelry
- Long opera gloves being removed
- Stiletto heels with gem accents
- Nail polish bottle earrings
- Fur shawl (faux, elegant)

PROPS:
- Magical nail brush with fire bristles
- Floating nail polish bottles (7 colors orbiting)
- Golden lion companion (leonine familiar)
- Throne of nail polish bottles
- Design sketches that float and animate
- Crystal nail file that glows

BACKGROUNDS:
- Elegant nail salon interior with mystical elements
- Shelves of nail products transformed into magical artifacts
- Fire roses blooming
- Golden particles like nail dust
- Abstract flame patterns
- Luxury mirrors reflecting fire

CARD FRAME:
- Glowing gold and ruby border with flame and rose patterns
- Top banner: "SHIRLEY — LA DIOSA DEL DISEÑO" in elegant script font with gold foil effect
- Rarity stars: ★★★★★ (Legendary)
- Element badge: Fire 🔥
- Unit badge: Chamán ✨ (representing artistic magic)
- Stats displayed: ATK: 75 | DEF: 70 | MAG: 95
- Skill slot: "NAIL ART SORCERY - Transform any surface into a masterpiece of power"
- Passive: "BEAUTY IS POWER - Allies gain confidence and +10% all stats"
- Card number: "SC-008/LGD"
- Artist credit: "Nano Banana Protocol"

TEXTURE DETAILS:
- Glossy nail surfaces reflecting light
- Velvet dress texture
- Gold metallic jewelry
- Marble stone patterns
- Fur softness
- Flame movement

MOTIFS:
- Fire + Roses (fire roses)
- Blonde hair + Flames (golden fire)
- Nail polish bottles + Magic wands
- Lion (queen of beasts)
- Crown (royalty)
- Butterflies (transformation)`,
  prompt_nano_banana: `beautiful blonde woman nail salon fantasy fire magic golden lion elegant queen TCG`,
  stats: {
    atk: 75,
    def: 70,
    mag: 95,
    skill: 'NAIL ART SORCERY - Transform any surface into a masterpiece of power'
  },
  tags: ['shirley', 'legendary', 'chaman', 'fuego', 'uñas', 'belleza', 'diosa', 'blonde', 'femenino'],
  created_by: 'shadowcode'
};

async function addShirleyCard() {
  initFirebase();
  const db = admin.firestore();
  
  console.log('\n=== AGREGANDO SHIRLEY - LA DIOSA DEL DISEÑO ===\n');
  
  const docRef = db.collection('shadowcard_prompts').doc(SHIRLEY_PROMPT.character_id);
  const existing = await docRef.get();
  
  if (existing.exists) {
    console.log('⏭️  Ya existe, actualizando...');
  }
  
  const data = {
    ...SHIRLEY_PROMPT,
    created_at: existing.exists ? existing.data().created_at : new Date(),
    updated_at: new Date()
  };
  
  await docRef.set(data, { merge: true });
  
  console.log(`✅ Guardado: ${SHIRLEY_PROMPT.name}`);
  console.log(`\n📝 Prompt Nano Banana:\n${SHIRLEY_PROMPT.prompt_nano_banana}`);
  
  process.exit(0);
}

addShirleyCard();
