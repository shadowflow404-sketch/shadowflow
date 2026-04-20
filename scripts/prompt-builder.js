/**
 * PRODUCER.AI PROMPT BUILDER
 * Herramienta para crear prompts optimizados para música con IA
 * 
 * Uso: node scripts/prompt-builder.js [género] [vibe] [tema]
 * Ejemplo: node scripts/prompt-builder.js reggaeton festivo venta comida
 */

const args = process.argv.slice(2);

const generos = {
  reggaeton: {
    tempo: '95-105 BPM',
    escala: 'C Major / A Minor',
    instrumentacion: 'dembow rhythm, 808 bass, acoustic guitar, marimba',
    vibe: 'bouncy, street, festive'
  },
  pop: {
    tempo: '100-120 BPM',
    escala: 'G Major / E Minor',
    instrumentacion: 'synths, drum machine, melodic hooks',
    vibe: 'catchy, uplifting, radio-ready'
  },
  trap: {
    tempo: '130-150 BPM',
    escala: 'C Minor',
    instrumentacion: 'hard 808, hi-hats, dark synths',
    vibe: 'dark, aggressive, mystical'
  },
  dembow: {
    tempo: '90-100 BPM',
    escala: 'D Major',
    instrumentacion: 'classic dembow, tropical vibes, marimba',
    vibe: 'bailable, street, summer'
  }
};

const vibes = {
  festivo: 'bright, sunny, celebratory, party energy',
  romántico: 'melodic, emotional, smooth, heartfelt',
  callejero: 'raw, urban, street-smart, authentic',
  empresarial: 'professional, motivational, success-focused',
  tradicional: 'classic, authentic, roots-oriented'
};

const temas = {
  'venta comida': 'food truck, street vendor, delicious, order now, hungry',
  'gas': 'gasolinera, combustible, lleno, repostar, confianza',
  'comercio local': 'negocio local, apoyo comunitario, calidad, confianza',
  'familia': 'amor familiar, trabajo duro, sacrificio, orgullo',
  'emprendimiento': 'start, grind, success, hustle, dreams'
};

function buildPrompt(genero, vibe, tema) {
  const g = generos[genero] || generos.reggaeton;
  const v = vibes[vibe] || vibes.callejero;
  const t = temas[tema] || temas['venta comida'];
  
  const prompt = `
Producir una canción de ${genero} con las siguientes características:

## Música
- Tempo: ${g.tempo}
- Tonalidad: ${g.escala}
- Instrumentación: ${g.instrumentacion}
- Genre tags: ${g.vibe}

## Vibe y Energía
- ${v}
- High energy, catchy melody
- Perfect for social media content

## Letra y Tema
- ${t}
- Storytelling auténtico
- Hook memorable y repetible
- 2-3 versos + coro repetitivo

## Estructura
[Intro] --setup-
[Verse 1] -versos-
[Chorus] -gancho-
[Verse 2] -versos-
[Chorus] -repite-
[Outro] -cierre-

## Producción
- Professional mix, radio-ready
- Modern sound with Latin influence
- 2-3 minutos de duración
- Drop fuerte en el coro
`.trim();
  
  return prompt;
}

function showHelp() {
  console.log(`
🎵 PRODUCER.AI PROMPT BUILDER

Uso: node scripts/prompt-builder.js [género] [vibe] [tema]

Géneros disponibles: reggaeton, pop, trap, dembow
Vibes disponibles: festivo, romántico, callejero, empresarial, tradicional
Temas disponibles: venta comida, gas, comercio local, familia, emprendimiento

Ejemplo:
  node scripts/prompt-builder.js reggaeton festivo "venta comida"

Esto generará un prompt optimizado para Producer.ai.
`);
}

if (args.length === 0 || args[0] === 'help') {
  showHelp();
} else {
  const genero = args[0] || 'reggaeton';
  const vibe = args[1] || 'callejero';
  const tema = args[2] || 'venta comida';
  
  console.log('\n🎧 Prompt generado:\n');
  console.log(buildPrompt(genero, vibe, tema));
  console.log('\n');
}