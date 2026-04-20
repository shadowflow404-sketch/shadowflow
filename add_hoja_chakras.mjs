/**
 * HOJA MAESTRO DE LOS 7 CHAKRAS - Agregar carta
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

const HOJA_CHAKRAS_PROMPT = {
  character_id: 'hoja_maestro_chakras',
  name: 'Hoja — Maestro de los 7 Chakras',
  type: 'arquetipo',
  unit: 'monje',
  element: 'luz',
  rarity: 'legendary',
  description: 'El ser que ha alcanzado la maestría absoluta de los 7 chakras. Su cuerpo es un conduit de energía cósmica, cada centro de poder resonate con frecuencias que sanan, protegen y transforman. No es un guerrero, no es un mago — es un puente entre lo terrenal y lo divino.',
  flavor_text: '"Los 7 chakras no están en mi cuerpo. Yo soy los 7 chakras. Somos uno."',
  prompt_full: `═══════════════════════════════════════════════════════════════
HOJA — MAESTRO DE LOS 7 CHAKRAS
El legendario arquetipo del ser que ha integrado TODOS los elementos en perfecta armonía.
Esta carta representa la maestría absoluta de los centros de energía,
la unificación del cuerpo, mente y espíritu, y el despertar completo.
═══════════════════════════════════════════════════════════════

[FOTO BASE]: Usar la foto del usuario meditando como base visual.
Mantener rasgos faciales, estructura del rostro, y pose de meditación.
Transformar la realidad a lo supernatural manteniendo la esencia personal.

VISUAL PRINCIPAL (desde foto del usuario):
- Persona meditando en pose de loto perfecto (padmasana)
- Mantener rasgos faciales del usuario, complexión, estructura
- Transformar: ojos cerrados → ojos ABRIERTOS pero con mirada interna,
  ver la energía fluyendo desde dentro
- expression serena pero con poder cosmic emanando
- Postura de meditación pero con energía explosiva contenida

TRANSFORMACIÓN SOBRENATURAL:
- El cuerpo físico se vuelve translúcido, dejando ver los 7 chakras
- Cada chakra es un vórtice de luz/color diferente visible en el cuerpo
- Energie streams conectando todos los chakras en una red
- El cuerpo se eleva ligeramente del suelo (meditación levitante)
- Aura expandida conteniendo los 7 colores del arcoíris
- Partículas de luz fluyendo dentro y fuera del cuerpo

LOS 7 CHAKRAS (VISIBLES Y RADIANTES):

1. MULADHARA (RAÍZ) — Rojo intenso
   • Ubicación: Base de la columna/fundación
   • Color: Rojo (#FF0000) a naranja-rojo (#FF4500)
   • Elemento: Tierra 🌍
   • Glowing mound de energía roja en la base
   • Raíces de luz extendiéndose hacia la tierra
   • Símbolo: Cuadrado de 4 lados
   • Mantra visual: LAM resonando

2. SVADHISHTHANA (Sacro) — Naranja brillante
   • Ubicación: Bajo el ombligo
   • Color: Naranja (#FF8C00) a amarillo-naranja (#FFD700)
   • Elemento: Agua 💧
   • Gotas de agua luminosa flotando
   • Ondas de energía acuática
   • Símbolo: Luna creciente
   • Mantra visual: VAM vibrando

3. MANIPURA (Plexo Solar) — Amarillo dorado
   • Ubicación: Plexo solar/estómago
   • Color: Amarillo (#FFD700) a verde-limón (#ADFF2F)
   • Elemento: Fuego 🔥
   • Fuego interior brillante, como un sol interno
   • Rayos de luz emanando hacia afuera
   • Símbolo: Triángulo con sol
   • Mantra visual: RAM ardiendo

4. ANAHATA (Corazón) — Verde esmeralda / Rosa
   • Ubicación: Centro del pecho
   • Color: Verde (#00FF00) a rosa (#FF69B4)
   • Elemento: Aire 💨
   • Air atual que forma un corazón perfecto de luz
   • Viento etéreo rodeando el corazón
   • 12 pétalos de luz rosa brillando
   • Símbolo: Estrella de 6 puntas
   • Mantra visual: YAM flotando

5. VISHUDDHI (Garganta) — Azul cielo / Índigo
   • Ubicación: Garganta
   • Color: Azul (#00BFFF) a índigo (#4B0082)
   • Elemento: Éter ✨
   • Nect喉咙 emitiendo ondas de sonido visible
   • Símbolos sánscritos fluyendo como agua
   • Comunicación cósmica siendo channeled
   • Símbolo: Círculo con luna creciente
   • Mantra visual: HAM cantando

6. AJNA (TERCER OJO) — Índigo / Violeta
   • Ubicación: Entre cejas, centro de la frente
   • Color: Índigo (#4B0082) a violeta (#8A2BE2)
   • Elemento: Luz 💡
   • Ojo omnisciente ABRIENDO en el centro de la frente
   • El "tercer ojo" es un OJO GRANDE que ve TODO
   • Realidad y ilusión mezcladas en su mirada
   • Símbolo: Ojo simbólico
   • Mantra visual: OM infinito

7. SAHASRARA (Corona) — Violeta / Blanco dorado
   • Ubicación: Coronilla de la cabeza
   • Color: Violeta (#9400D3) a blanco-dorado (#FFFACD)
   • Elemento: Sombra/Divinidad 🌑
   • Mil pétalos de loto abriéndose desde la cabeza
   • Luz dorada lloviendo desde arriba
   • CONEXIÓN DIRECTA con el cosmos/infinit
   • El ser está tocando lo divino
   • Símbolo: Loto de mil pétalos
   • Mantra visual: SILencio

═══════════════════════════════════════════════════════════════
CARD NAME: HOJA — MAESTRO DE LOS 7 CHAKRAS
RARITY: LEGENDARY ⭐⭐⭐⭐
TYPE: ARQUETIPO — LUZ/LIGHT ELEMENT
ARCHETYPE: MAESTRO DE LA ENERGÍA CÓSMICA
CARD STATISTICS (visible on card):
• ATTACK: 800
• DEFENSE: 850
• MAGIC: 1000
• SPECIAL ABILITY: CHAKRA RESONANCE - Canaliza todos los elementos simultáneamente
• PASSIVE: UNIDAD PERFECTA - Todos los stats +20% cuando los 7 chakras están alineados
═══════════════════════════════════════════════════════════════

VISUAL EFFECTS:
- 7 colores del arcoíris formando un aura circular
- Mil pétalos de loto dorado sobre la cabeza
- Energía fluyendo como río entre cada chakra
- Partículas cósmicas cayendo como stardust
- Light beams convergiendo desde los 7 puntos
- Wind/element effects para cada chakra
- Cosmic background con estrellas y nebulosas
- Geometric patterns sagrados (yantras)

CARD FRAME DESIGN (LEGENDARY - MULTI-ELEMENT/LIGHT STYLE):
Frame must include:
• MARCO CELESTIAL con los 7 colores del arcoíris spectrum
• 4 ESTRELLAS LEGENDARIAS con glow rainbow
• Holographic shimmer de luz pura en los bordes
• 7 círculos pequeños representando cada chakra en el frame
• Símbolos sánscritos fluyendo por el marco
• Geometric sacred patterns en las esquinas
• Chakra colors bleeding naturalmente en el marco
• Corner ornaments con lotos y ondas de energía
• Crown/divine light effect en la parte superior
• Subtle rainbow gradient en todo el frame

CARD LAYOUT:
• PORTRAIT ORIENTATION (2:3 aspect ratio - VERTICAL)
• Artwork central muestra al usuario transformado en Maestro de Chakras
• Mantener la esencia física del usuario (cara, complexión)
• Sección superior: Nombre "HOJA" con glow de luz blanca
• Subtitulo: "MAESTRO DE LOS 7 CHAKRAS" con efecto de energía fluyendo
• Badge de ARCHETYPE MAESTRO CÓSMICO
• Centro: El ser iluminado con los 7 chakras visibles y radiantes
• Sección inferior: Barra de estadísticas con iconos rainbow
• Ability section con "CHAKRA RESONANCE"
• 4 estrellas de rarity prominentes
• Watermark de SHADOWFLOW404 con effect de stardust

STYLE REQUIREMENTS:
• ULTRA HIGH DETAIL - Cada chakra, cada partícula, cada color
• Iluminación interna/externa mix (luz emanando desde dentro)
• Estética espiritual/mística mezclada con portrait realista
• Efectos de energía 7-color dinámicos y armónicos
• Calidad profesional de arte de tarjeta TCG
• Sharp focus, calidad 4K
• Atmósfera de despertar espiritual/cósmico
• Colores ricos: rojo, naranja, amarillo, verde, azul, índigo, violeta, blanco
• Profundidad con los chakras como elementos interconectados
• Mezcla de portrait real (foto del usuario) con transformación mística

TEXT RENDERING:
• Nombre de carta en fuente que combina espiritualidad con poder
• Subtítulo "MAESTRO DE LOS 7 CHAKRAS" con efecto de energía fluyendo
• Stats en fuente luminosa con glow sutil
• Labels de tipo y elemento claramente visibles
• Todo el texto debe ser nítido y legible

OVERALL VIBE:
• Iluminado, sereno, poderoso, completo
• Energía de un ser que ha alcanzado el despertar total
• Unificación de opuestos: tierra y cielo, físico y espiritual
• Arte de tarjeta coleccionable del más alto nivel
• El maestro que integra todo en uno
• La достижение máxima del path espiritual

BACKGROUND:
- Cosmos infinito con nebulosas coloridas
- 7 círculos de luz representando cada chakra en el espacio
- Geometric patterns sagrados (Sri Yantra parcialmente visible)
- Stars y stardust cayendo como lluvia de luz
- Cúpula celestial abriendo desde arriba
- Energy grid terrestre conectando con líneas ley
- Abstract representation de los 7 elementos
- Pure white/gold light lavando todo desde arriba

═══════════════════════════════════════════════════════════════
REFERENCIAS ESPIRITUALES (integrar):
- Sistema de chakras del tantra/yoga
- Los 7 rayos de la magia (Christian mysticism)
- Sri Yantra geometry
- Loto de mil pétalos (sahasrara)
- Los 7 colores del arcoíris
- Portrait photography transformation
- Spiritual awakening iconography
- Cosmic consciousness symbolism
═══════════════════════════════════════════════════════════════

NOTES FOR IMAGE GEN:
- USE USER'S PHOTO as base face/body reference
- Maintain physical likeness but transform spiritually
- Keep meditation pose but add supernatural elements
- All 7 chakras must be clearly visible and distinct
- Rainbow aura is essential
- Meditative state + cosmic power
- Realistic face + mystical body`,
  prompt_nano_banana: `meditating figure with 7 glowing rainbow colored energy centers on body, lotus position levitating, cosmic background stars nebula, each chakra visible red orange yellow green blue indigo violet crown, aura of light, spiritual master awakened, TCG legendary card`,
  stats: {
    atk: 800,
    def: 850,
    mag: 1000,
    skill: 'CHAKRA RESONANCE - Canaliza todos los elementos simultáneamente'
  },
  tags: ['hoja', 'legendary', 'monje', 'luz', 'chakras', 'espiritual', 'maestro', 'meditacion'],
  created_by: 'shadowcode'
};

async function addHojaChakrasCard() {
  initFirebase();
  const db = admin.firestore();
  
  console.log('\n=== AGREGANDO HOJA MAESTRO DE LOS 7 CHAKRAS ===\n');
  
  const docRef = db.collection('shadowcard_prompts').doc(HOJA_CHAKRAS_PROMPT.character_id);
  const existing = await docRef.get();
  
  if (existing.exists) {
    console.log('⏭️  Ya existe, actualizando...');
  }
  
  const data = {
    ...HOJA_CHAKRAS_PROMPT,
    created_at: existing.exists ? existing.data().created_at : new Date(),
    updated_at: new Date()
  };
  
  await docRef.set(data, { merge: true });
  
  console.log(`✅ Guardado: ${HOJA_CHAKRAS_PROMPT.name}`);
  console.log(`\n📝 Prompt Nano Banana:\n${HOJA_CHAKRAS_PROMPT.prompt_nano_banana}`);
  console.log(`\n💡 NOTA: Sube tu foto meditando para usarlo como base visual`);
  
  process.exit(0);
}

addHojaChakrasCard();
