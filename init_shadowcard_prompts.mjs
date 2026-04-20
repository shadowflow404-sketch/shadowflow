/**
 * INIT SHADOWCARD PROMPTS DATABASE
 * Script para inicializar la base de datos de prompts de ShadowCards
 * Accesible por todos los agentes
 */

import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Inicializar Firebase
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
      console.log('[Init] Firebase inicializado');
    }
  } catch (error) {
    console.error('[Init] Error:', error.message);
    process.exit(1);
  }
}

const SHADOWCARD_PROMPTS = [
  {
    character_id: 'hoja_shadowhacker',
    name: 'Hoja Shadowhacker',
    type: 'arquetipo',
    unit: 'hacker',
    element: 'eter',
    rarity: 'legendary',
    description: 'El hacker legendario que domina las sombras del sistema. Su código es un katana, sus bugs son heridas, su terminal es un campo de batalla.',
    flavor_text: '"El sistema es una prisión. Yo soy la llave."',
    prompt_full: `TCG Card: HOJA SHADOWHACKER
Legendary Card | Element: Ether | Unit: Hacker

VISUAL DESCRIPTION:
A legendary hacker samurai standing in a dark cyberpunk cityscape, neon lights reflecting off his hood. He wields a glowing katana made of code, with Matrix-style green symbols flowing around him. His eyes glow cyan behind the hood. Digital artifacts and glitch effects surround him. He's wearing a mix of traditional samurai armor with futuristic cyber elements - the chest plate has circuit patterns, the shoulder pads have LED strips. His posture is confident, ready for battle. In the background: a giant digital eye watching, and mountains representing his grounded nature.

STYLE: Ultra-detailed cyberpunk anime illustration, holographic card effect, TCG game art style
ARTISTIC INFLUENCE: Blade Runner meets Ghost in the Shell meets traditional Japanese ink painting
COLOR PALETTE: Deep blacks, electric cyan (#00FFFF), neon green (#00FF00), purple accents (#9D00FF), gold highlights (#FFD700)
LIGHTING: Neon glow, rim lighting from code symbols, volumetric fog
ATMOSPHERE: Mysterious, powerful, ethereal, dark but hopeful

CARD FRAME:
- Glowing cyan border with holographic effect
- Top banner: "HOJA SHADOWHACKER" in futuristic font with glow
- Rarity stars: ★★★★★ (Legendary)
- Element badge: Ether ✧
- Unit badge: Hacker 💻
- Stats displayed: ATK: 85 | DEF: 75 | MAG: 95
- Skill slot: "SYSTEM BREACH - Bypass all defenses"
- Card number: "SC-001/LGD"
- Artist credit: "Nano Banana Protocol"

BACKGROUND ELEMENTS:
- Floating kanji characters
- Digital rain (Matrix style)
- Mountains silhouette (representing his connection to earth)
- Giant watching eye (third eye chakra)
- Glitch effects and data streams`,
    prompt_nano_banana: `legendary cyberpunk samurai hacker glowing katana neon city holographic card TCG style`,
    stats: { atk: 85, def: 75, mag: 95, skill: 'SYSTEM BREACH - Bypass all defenses' },
    tags: ['hoja', 'legendary', 'hacker', 'samurai', 'cyberpunk', 'ether'],
    created_by: 'shadowcode'
  },
  {
    character_id: 'shadowmaster_cuantical',
    name: 'Shadowmaster El Maestro Cuántico',
    type: 'arquetipo',
    unit: 'mago',
    element: 'sombra',
    rarity: 'legendary',
    description: 'El maestro que ha trascendido lo físico. Su mente existe en múltiples estados simultáneamente. Él es el observador, el creador, el destructor de realidades.',
    flavor_text: '"La realidad es una ilusión. Yo soy el que sostiene la ilusión."',
    prompt_full: `TCG Card: SHADOWMASTER THE CUANTICAL MASTER
Legendary Card | Element: Shadow | Unit: Mage

VISUAL DESCRIPTION:
An ethereal wizard-like figure floating in a cosmic void, surrounded by swirling galaxies and quantum particles. His form is partially translucent, revealing multiple versions of himself existing simultaneously - like a hologram with overlapping images. His eyes are voids that contain stars. He wears robes that seem to be made of pure energy and shadow. Around him float arcane symbols and mathematical equations. His hands shape reality itself, with threads of fate visible between his fingers. The background shows a vast cosmic chessboard, and in the distance, a giant eye observing all.

STYLE: Ultra-detailed cosmic fantasy illustration, holographic card effect, TCG game art style
ARTISTIC INFLUENCE: Lovecraftian cosmic horror meets magical academy, sacred geometry, ancient mysticism
COLOR PALETTE: Deep void blacks (#0A0A0F), cosmic purples (#2D1B4E), ethereal whites (#E8E8FF), starfield blues (#4169E1), crimson energy (#DC143C)
LIGHTING: Bioluminescent glow, cosmic illumination, shadow play
ATMOSPHERE: Mysterious, powerful, cosmic, transcendent, ancient yet futuristic

CARD FRAME:
- Glowing dark purple border with cosmic dust effect
- Top banner: "SHADOWMASTER THE CUANTICAL MASTER" in mystical glowing font
- Rarity stars: ★★★★★ (Legendary)
- Element badge: Shadow 🌑
- Unit badge: Mage 🔮
- Stats displayed: ATK: 70 | DEF: 80 | MAG: 100
- Skill slot: "QUANTUM OBSERVER - See all possible futures"
- Card number: "SC-002/LGD"
- Artist credit: "Nano Banana Protocol"

BACKGROUND ELEMENTS:
- Multiple overlapping dimensions
- Sacred geometry patterns
- Floating arcane runes
- Quantum particles and wave functions
- The all-seeing eye
- Cosmic chessboard`,
    prompt_nano_banana: `ethereal wizard cosmic void quantum particles holographic card TCG mystical`,
    stats: { atk: 70, def: 80, mag: 100, skill: 'QUANTUM OBSERVER - See all possible futures' },
    tags: ['shadowmaster', 'legendary', 'mago', 'cuantico', 'cosmic', 'shadow'],
    created_by: 'shadowcode'
  },
  {
    character_id: 'musashi_anillo_viento',
    name: 'Musashi Miyamoto - Anillo del Viento',
    type: 'arquetipo',
    unit: 'samurai',
    element: 'fuego',
    rarity: 'legendary',
    description: 'La reencarnación del más grande espadachín de la historia. Porta el Anillo del Viento que le permite movimientos imposibles. Su espada es la voluntad hecha forma.',
    flavor_text: '"El viento no tiene forma, pero mueve montañas. Así es mi espada."',
    prompt_full: `TCG Card: MUSASHI MIYAMOTO - ANILLO DEL VIENTO
Legendary Card | Element: Fire | Unit: Samurai

VISUAL DESCRIPTION:
A legendary samurai warrior in动态 pose, wielding two katanas that glow with fiery energy. Wind swirls around him like visible currents, with leaves and petals dancing in the vortex. He's in mid-leap, sword strikes frozen in an arc of flame. Traditional samurai armor with wind motifs - the helmet has flowing ribbons instead of traditional horns, the chest plate has wind patterns etched in gold. His expression is serene yet intense, the eyes of a master who has transcended the need for violence but masters it anyway. Behind him: a massive dragon made of wind and fire, representing his connection to elemental forces.

STYLE: Ultra-detailed Japanese ukiyo-e meets anime illustration, holographic card effect, TCG game art style
ARTISTIC INFLUENCE: Classic ukiyo-e woodblock prints, Studio Ghibli action scenes, samurai cinema
COLOR PALETTE: Fiery reds (#FF4500), golden yellows (#FFD700), deep blacks, indigo blues (#4B0082), white wind accents
LIGHTING: Dramatic rim lighting, fire reflections, wind glow
ATMOSPHERE: Dynamic, powerful, serene yet violent, traditionally Japanese yet fantastical

CARD FRAME:
- Glowing fiery border with wind swirls effect
- Top banner: "MUSASHI - ANILLO DEL VIENTO" in calligraphy-style font
- Rarity stars: ★★★★★ (Legendary)
- Element badge: Fire 🔥
- Unit badge: Samurai ⚔️
- Stats displayed: ATK: 95 | DEF: 85 | MAG: 70
- Skill slot: "NITEN ICHIRYU - Doble espada celestial"
- Card number: "SC-003/LGD"
- Artist credit: "Nano Banana Protocol"

BACKGROUND ELEMENTS:
- Wind dragon
- Cherry blossom petals
- Flying leaves
- Fire tornado
- Mountain peaks
- Traditional Japanese gate (torii) in the distance`,
    prompt_nano_banana: `legendary samurai two katanas fire wind dragon dynamic pose holographic card TCG`,
    stats: { atk: 95, def: 85, mag: 70, skill: 'NITEN ICHIRYU - Doble espada celestial' },
    tags: ['musashi', 'legendary', 'samurai', 'fuego', 'viento', 'espadas'],
    created_by: 'shadowcode'
  },
  {
    character_id: 'hoja_hijo_tierra',
    name: 'Hoja - Hijo de la Tierra',
    type: 'arquetipo',
    unit: 'chaman',
    element: 'tierra',
    rarity: 'epic',
    description: 'El chamán conectado con la Madre Tierra. Sus raíces van profundo, su corazón late con el ritmo del planeta. Sanador, protector, inmutable.',
    flavor_text: '"La tierra no perdona, pero siempre sostiene. Yo soy ese abrazo."',
    prompt_full: `TCG Card: HOJA - HIJO DE LA TIERRA
Epic Card | Element: Earth | Unit: Chamán

VISUAL DESCRIPTION:
A shamanic figure emerging from the earth itself, with roots growing from his body and crystals forming on his skin. He's standing in a forest clearing, moss and flowers growing at his feet. His eyes are calm like still water, and he wears earth-toned robes made of living plants. Around him float earth spirits - small glowing beings made of leaves and stones. The background shows layers of earth cross-section - from the surface down to the core, with glowing magma representing his inner fire.

STYLE: Ultra-detailed fantasy illustration, holographic card effect, TCG game art style
ARTISTIC INFLUENCE: Fantasy nature spirits, Studio Ghibli forest spirits, Celtic mythology
COLOR PALETTE: Rich earth browns (#8B4513), forest greens (#228B22), crystal blues (#4169E1), gold accents, warm amber glows
LIGHTING: Dappled forest light, bioluminescent glow from crystals, warm earth tones
ATMOSPHERE: Grounded, nurturing, powerful yet gentle, ancient and wise

CARD FRAME:
- Glowing earth-brown border with crystal formations
- Top banner: "HOJA - HIJO DE LA TIERRA" in organic flowing font
- Rarity stars: ★★★ (Epic)
- Element badge: Earth 🌍
- Unit badge: Chamán 🧙
- Stats displayed: ATK: 60 | DEF: 95 | MAG: 80
- Skill slot: "MADRE TIERRA - Absorbe daño y contraataca"
- Card number: "SC-004/EPC"
- Artist credit: "Nano Banana Protocol"

BACKGROUND ELEMENTS:
- Layered earth cross-section
- Ancient tree roots
- Floating earth spirits
- Crystal formations
- Underground magma rivers
- Forest canopy above`,
    prompt_nano_banana: `shaman earth nature spirits crystals forest holographic card TCG fantasy`,
    stats: { atk: 60, def: 95, mag: 80, skill: 'MADRE TIERRA - Absorbe daño y contraataca' },
    tags: ['hoja', 'epic', 'chaman', 'tierra', 'naturaleza', 'sanador'],
    created_by: 'shadowcode'
  },
  {
    character_id: 'hoja_nino_silvestre',
    name: 'Hoja - El Niño Silvestre',
    type: 'arquetipo',
    unit: 'espiritu',
    element: 'agua',
    rarity: 'rare',
    description: 'El espíritu libre que fluye como el agua. Nunca atrapado, siempre moviendo. Su sonrisa es el amanecer, su llanto es la lluvia.',
    flavor_text: '"No me persigas. No me atraparás. Pero siempre estaré aquí."',
    prompt_full: `TCG Card: HOJA - EL NIÑO SILVESTRE
Rare Card | Element: Water | Unit: Spirit

VISUAL DESCRIPTION:
A young ethereal spirit child running through a mystical forest, water and light trailing behind him like a cape. He has a playful yet knowing expression, eyes that sparkle with mischief and wisdom. His form is semi-transparent, blending with the forest around him. Small water spirits and forest creatures follow him - butterflies made of water, birds made of leaves. The forest responds to his presence - flowers bloom where he steps, streams flow where he points.

STYLE: Ultra-detailed fantasy illustration, holographic card effect, TCG game art style
ARTISTIC INFLUENCE: Fairy tale illustrations, whimsical fantasy art, Studio Ghibli spirits
COLOR PALETTE: Water blues (#00CED1), soft greens (#90EE90), golden sunlight (#FFD700), white mist, lavender accents (#E6E6FA)
LIGHTING: Soft dappled sunlight, water reflections, magical glow
ATMOSPHERE: Playful, free, innocent yet powerful, whimsical and joyful

CARD FRAME:
- Glowing aqua border with water ripple effect
- Top banner: "HOJA - EL NIÑO SILVESTRE" in whimsical flowing font
- Rarity stars: ★★ (Rare)
- Element badge: Water 💧
- Unit badge: Spirit 👻
- Stats displayed: ATK: 50 | DEF: 60 | MAG: 90
- Skill slot: "FLUJO ETERNO - Esquiva ataques y recupera vida"
- Card number: "SC-005/RAR"
- Artist credit: "Nano Banana Protocol"

BACKGROUND ELEMENTS:
- Magical forest path
- Flowing water streams
- Floating light particles
- Friendly forest creatures
- Blooming flowers
- Rainbow mist`,
    prompt_nano_banana: `ethereal spirit child forest water playful whimsical holographic card TCG fantasy`,
    stats: { atk: 50, def: 60, mag: 90, skill: 'FLUJO ETERNO - Esquiva ataques y recupera vida' },
    tags: ['hoja', 'rare', 'espiritu', 'agua', 'ninez', 'libertad'],
    created_by: 'shadowcode'
  },
  {
    character_id: 'jorditan_demon_slayer',
    name: 'Jorditan The Demon Slayer',
    type: 'arquetipo',
    unit: 'guerrero',
    element: 'fuego',
    rarity: 'legendary',
    description: 'El guerrero definitivo con máscara de Nike. Ojos serenos que han visto el infierno y han sonreído. Drip inmaculado, alma de acero.',
    flavor_text: '"Los demonios me preguntan si tengo miedo. Yo les pregunto: ¿tienen miedo de mí?"',
    prompt_full: `TCG Card: JORDITAN THE DEMON SLAYER
Legendary Card | Element: Fire | Unit: Guerrero

VISUAL DESCRIPTION:
A legendary demon slayer standing atop a mountain of demon skulls, wearing an iconic Nike mask (the brand with the swoosh clearly visible), serene and confident expression showing beneath. He's wearing the most immaculate drip - designer streetwear mixed with traditional warrior elements: a custom bomber jacket with flame patterns and fur collar over traditional armor, expensive sneakers, and gold chains. His eyes are calm but deadly. He wields a massive glock-style weapon that glows with holy fire, and a katana made of pure light. Behind him, a battlefield of defeated demons and celestial light.

STYLE: Ultra-detailed action illustration, holographic card effect, TCG game art style
ARTISTIC INFLUENCE: Anime action manga, streetwear fashion illustration, demon slayer anime aesthetic
COLOR PALETTE: Deep blacks, blood reds (#8B0000), holy gold (#FFD700), fire oranges (#FF4500), clean whites, luxury brand blacks
LIGHTING: Dramatic fire lighting, holy glow from weapons, cinematic shadows
ATMOSPHERE: Powerful, confident, stylish yet deadly, fashion meets combat

CARD FRAME:
- Glowing black and gold border with flame effects
- Top banner: "JORDITAN THE DEMON SLAYER" in bold stylish font
- Rarity stars: ★★★★★ (Legendary)
- Element badge: Fire 🔥
- Unit badge: Guerrero 🛡️
- Stats displayed: ATK: 100 | DEF: 90 | MAG: 60
- Skill slot: "DEMON FIRE - Destruye enemigos con llamas bendecidas"
- Card number: "SC-006/LGD"
- Artist credit: "Nano Banana Protocol"

BACKGROUND ELEMENTS:
- Mountain of skulls
- Defeated demons
- Holy light rays
- Fire and ash
- Celestial gateway
- Trophy skulls`,
    prompt_nano_banana: `demon slayer warrior Nike mask drip style holy fire glowing weapons legendary`,
    stats: { atk: 100, def: 90, mag: 60, skill: 'DEMON FIRE - Destruye enemigos con llamas bendecidas' },
    tags: ['jorditan', 'legendary', 'guerrero', 'demonio', 'fuego', 'drip'],
    created_by: 'shadowcode'
  },
  {
    character_id: 'la_secret_family',
    name: 'La Secret Family',
    type: 'conexion',
    unit: 'guerrero',
    element: 'sombra',
    rarity: 'legendary',
    description: 'La familia secreta que opera en las sombras. Cada miembro con su especialidad. Hoja y Katana, Jorditan y Glock, y dos figuras aún desconocidas.',
    flavor_text: '"No somos familia porque compartimos sangre. Somos familia porque compartimos el fuego."',
    prompt_full: `TCG Card: LA SECRET FAMILY
Legendary Group Card | Element: Shadow | Multiple Units

VISUAL DESCRIPTION:
A dramatic group portrait of 4-6 mysterious figures standing together in a shadowy mansion interior. Hoja with his hood and cyber katana on the left. Katana (the person, not the weapon) beside him, elegant and deadly. Jorditan with his Nike mask and glock-glow in the center-right. Two mysterious figures in shadow - one tall and thin with glowing eyes, one short and obscured. They're all dressed in expensive dark attire, drip on point. The background shows a secret lair with maps, weapons, and glowing screens. Smoke and mystery fill the air.

STYLE: Ultra-detailed group illustration, holographic card effect, TCG game art style
ARTISTIC INFLUENCE: Spy thriller aesthetics, anime team portraits, noir detective vibes
COLOR PALETTE: Deep shadows (#1a1a2e), midnight blues (#191970), crimson accents (#DC143C), gold highlights, smoky grays
LIGHTING: Dramatic chiaroscuro, single light source, neon accents from screens
ATMOSPHERE: Mysterious, powerful, family bond, secrets and shadows

CARD FRAME:
- Glowing dark purple and black border with smoke effect
- Top banner: "LA SECRET FAMILY" in bold dramatic font
- Rarity stars: ★★★★★ (Legendary)
- Element badge: Shadow 🌑
- Unit badge: Multiple ⚔️💻🔫
- Stats displayed: ATK: 95 | DEF: 85 | MAG: 75
- Skill slot: "FAMILY BOND - All members gain +20% stats when together"
- Sub-cards: Hoja (Hacker), Katana (Blade), Jorditan (Glock), [???] x2
- Card number: "SC-007/LGD"
- Artist credit: "Nano Banana Protocol"

BACKGROUND ELEMENTS:
- Secret lair interior
- Maps and plans on walls
- Weapon displays
- Computer screens with data
- Smoke and shadows
- Family crest`,
    prompt_nano_banana: `mysterious group portrait family secret lair shadows drip style legendary TCG`,
    stats: { atk: 95, def: 85, mag: 75, skill: 'FAMILY BOND - All members gain +20% stats when together' },
    tags: ['familia', 'legendary', 'grupo', 'sombra', 'secretos', 'misterio'],
    created_by: 'shadowcode'
  }
];

async function initShadowCardPrompts() {
  initFirebase();
  const db = admin.firestore();
  
  console.log('\n=== INICIALIZANDO SHADOWCARD PROMPTS ===\n');
  
  let saved = 0;
  let skipped = 0;
  
  for (const prompt of SHADOWCARD_PROMPTS) {
    const docRef = db.collection('shadowcard_prompts').doc(prompt.character_id);
    const existing = await docRef.get();
    
    if (existing.exists) {
      console.log(`⏭️  Saltando: ${prompt.name} (ya existe)`);
      skipped++;
    } else {
      const data = {
        ...prompt,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      await docRef.set(data);
      console.log(`✅ Guardado: ${prompt.name}`);
      saved++;
    }
  }
  
  console.log(`\n=== RESULTADO ===`);
  console.log(`Guardados: ${saved}`);
  console.log(`Saltados: ${skipped}`);
  console.log(`Total prompts: ${SHADOWCARD_PROMPTS.length}`);
  
  // Verificar
  const snapshot = await db.collection('shadowcard_prompts').get();
  console.log(`\nTotal en base de datos: ${snapshot.size}`);
  
  console.log('\n✅ Base de datos de ShadowCard Prompts inicializada!');
  process.exit(0);
}

initShadowCardPrompts().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
