import { CardElement, CardRarity, CardType, CardUnit, ELEMENT_DATA, RARITY_DATA, CARD_UNITS } from '../db/db.js';

export interface ShadowCardData {
  name: string;
  type: CardType;
  unit?: CardUnit;
  element: CardElement;
  rarity: CardRarity;
  description: string;
  flavor_text: string;
  stats?: { atk: number; def: number; mag: number; skill?: string };
}

export function generateCardPrompt(cardData: ShadowCardData): string {
  const elementData = ELEMENT_DATA[cardData.element];
  const rarityData = RARITY_DATA[cardData.rarity];
  const unitData = cardData.unit ? CARD_UNITS[cardData.unit] : null;
  
  const unitVisuals: Record<CardUnit, string[]> = {
    samurai: ['samurai warrior with katana', 'two-sword stance', 'feudal Japan warrior', 'honorable swordsman'],
    ninja: ['shadow ninja', 'stealth assassin', 'ninja with shuriken', 'dark warrior of shadows'],
    hacker: ['cyber hacker', 'digital code warrior', 'hooded tech mage', 'matrix entity'],
    mago: ['arcane wizard', 'spell caster', 'ancient magic user', 'robed mage with staff'],
    chaman: ['spiritual healer', 'nature shaman', 'tribal medicine man', 'elemental channeler'],
    guerrero: ['battle warrior', 'armored fighter', 'brave soldier', 'combat veteran'],
    monje: ['meditating monk', 'spiritual warrior', 'enlightened one', 'zen master'],
    espiritu: ['ghost spirit', 'ethereal entity', 'spectral being', 'phantom figure']
  };

  const typeDescriptions: Record<CardType, string> = {
    momento: 'a powerful moment captured in time',
    logro: 'an achievement or milestone earned',
    conexion: 'a deep metaphysical connection',
    chakra: 'energy from a specific chakra',
    arquetipo: 'an archetypal form or persona',
    ritual: 'a sacred practice or ceremony',
    evolucion: 'a transformation or growth moment'
  };

  const typeVisuals: Record<CardType, string[]> = {
    momento: ['frozen instant', 'crystallized time', 'snapshot of power'],
    logro: ['trophy', 'crown', 'medal', 'ascending figure'],
    conexion: ['two souls merging', 'energy bridge', 'cosmic link'],
    chakra: ['energy center glowing', 'chakra symbol', 'energy vortex'],
    arquetipo: ['mythical warrior', 'wise sage', 'shadow figure', 'transformed being'],
    ritual: ['ritual circle', 'altar', 'ceremonial scene', 'practicing energy'],
    evolucion: ['butterfly emerging', 'phoenix rising', 'transformation', 'growing tree']
  };

  const elementVisuals = elementData.symbols.map(s => `${elementData.name.toLowerCase()} ${s}`).join(', ');
  
  let visualTheme = '';
  if (unitData && unitVisuals[cardData.unit!]) {
    const unitOptions = unitVisuals[cardData.unit!];
    visualTheme = unitOptions[Math.floor(Math.random() * unitOptions.length)];
  } else {
    visualTheme = typeVisuals[cardData.type][Math.floor(Math.random() * typeVisuals[cardData.type].length)];
  }
  
  const unitInfo = unitData ? `\nUNIT: ${unitData.name.toUpperCase()} - ${unitData.description}\nPHILOSOPHY: ${unitData.emoji} ${unitData.philosophy}` : '';

  const stylePrompt = `
DARK FANTASY CYBERPUNK TCG CARD ART.

MAIN SUBJECT: ${visualTheme}, ${typeDescriptions[cardData.type]}, representing "${cardData.description}"${unitInfo}

ELEMENT: ${elementData.name.toUpperCase()} - ${elementData.description}
COLOR PALETTE: ${elementData.colors.join(', ')}
KEY VISUAL ELEMENTS: ${elementVisuals}

CARD FRAME DESIGN:
- Ornate dark frame with ${elementData.colors[0]} accents
- ${rarityData.stars} star(s) indicating ${cardData.rarity.toUpperCase()} rarity
- Glowing ${elementData.colors[0]} borders
- Mystical ${elementData.name.toLowerCase()} particles floating around the edges
- Digital glitch effects subtly integrated
- Matrix-style code fragments in the background
- Hacker aesthetic: circuit patterns, terminal text, binary code

ATMOSPHERE:
- Dark, mysterious, powerful
- Mix of ancient mysticism and cyberpunk technology
- Ethereal glow effects
- Depth and shadows creating drama

QUALITY: highly detailed, 4K, professional TCG card art, sharp focus, dramatic lighting
`;

  return stylePrompt.trim();
}

export function generateCardNamePrompt(type: CardType, element: CardElement, context?: string): string {
  const prefixes: Record<CardElement, string[]> = {
    tierra: ['Raíz', 'Cimiento', 'Monte', 'Cristal', 'Fortal', 'Estable'],
    agua: ['Corriente', 'Marea', 'Profundo', 'Fluido', 'Onda', 'Abismo'],
    fuego: ['Llama', 'Forja', 'Phoenix', 'Ardiente', 'Volcánico', 'Inflamado'],
    aire: ['Viento', 'Pluma', 'Brisa', 'Torbellino', 'Libre', 'Celeste'],
    eter: ['Runa', 'Estelar', 'Cósmico', 'Arcanum', 'Dimensional', 'Místico'],
    luz: ['Visión', 'Despertar', 'Intuitivo', 'Sagrado', 'Luminoso', 'Verdad'],
    sombra: ['Void', 'Nocturno', 'Eclipse', 'Abismo', 'Transcendente', 'Infinito']
  };

  const suffixes: Record<CardType, string[]> = {
    momento: ['del Instante', 'Capturado', 'del Presente', 'de la Brevedad'],
    logro: ['del Triunfo', 'de la Victoria', 'Conquistado', 'de la Gloria'],
    conexion: ['de la Unión', 'del Vínculo', 'de la Fusión', 'del Enlace'],
    chakra: ['Energético', 'del Centro', 'Vibrante', 'del Ki'],
    arquetipo: ['Arquetípico', 'Primordial', 'del Self', 'Integrado'],
    ritual: ['Sagrado', 'de la Ceremonia', 'Ancestral', 'Iniciado'],
    evolucion: ['de la Metamorfosis', 'en Ascenso', 'Transformado', 'de la Transmutación']
  };

  const prefix = prefixes[element][Math.floor(Math.random() * prefixes[element].length)];
  const suffix = suffixes[type][Math.floor(Math.random() * suffixes[type].length)];
  
  return `${prefix} ${suffix}`;
}

export function generateStatsFromContext(type: CardType, element: CardElement, rarity: CardRarity): { atk: number; def: number; mag: number; skill?: string } {
  const baseMultiplier = rarityDataToMultiplier(rarity);
  
  const elementBonus: Record<CardElement, { atk: number; def: number; mag: number }> = {
    tierra: { atk: 1.2, def: 1.4, mag: 0.8 },
    agua: { atk: 0.9, def: 1.1, mag: 1.3 },
    fuego: { atk: 1.5, def: 0.8, mag: 1.0 },
    aire: { atk: 1.0, def: 1.0, mag: 1.2 },
    eter: { atk: 0.8, def: 0.9, mag: 1.5 },
    luz: { atk: 1.0, def: 1.0, mag: 1.4 },
    sombra: { atk: 1.3, def: 1.2, mag: 1.3 }
  };

  const baseStats: { atk: number; def: number; mag: number; skill?: string } = {
    atk: Math.floor((30 + Math.random() * 40) * elementBonus[element].atk * baseMultiplier),
    def: Math.floor((30 + Math.random() * 40) * elementBonus[element].def * baseMultiplier),
    mag: Math.floor((30 + Math.random() * 40) * elementBonus[element].mag * baseMultiplier)
  };

  const skills: Record<CardElement, string[]> = {
    tierra: ['Resistencia Absoluta', 'Raíces Inquebrantables', 'Terremoto Interno'],
    agua: ['Fluidez Eterna', 'Adaptación Total', 'Corriente Infinita'],
    fuego: ['Furia Desatada', 'Llama Interna', 'Destrucción Ardiente'],
    aire: ['Libertad Total', 'Viento Cortante', 'Ligereza Absoluta'],
    eter: ['Manipulación Dimensional', 'Palabra de Poder', 'Viaje Astral'],
    luz: ['Visión Total', 'Despertar Completo', 'Claridad Absoluta'],
    sombra: ['Marcha del Vacío', 'Absorción de Sombra', 'Trascendencia Oscura']
  };

  if (Math.random() > 0.5) {
    baseStats.skill = skills[element][Math.floor(Math.random() * skills[element].length)];
  }

  return baseStats;
}

function rarityDataToMultiplier(rarity: CardRarity): number {
  const multipliers: Record<CardRarity, number> = {
    common: 1.0,
    rare: 1.3,
    epic: 1.6,
    legendary: 2.0
  };
  return multipliers[rarity];
}

export function determineRarityFromContext(context: string): CardRarity {
  const lowerContext = context.toLowerCase();
  
  if (lowerContext.includes('legendario') || lowerContext.includes('épico') || lowerContext.includes('logro mayor')) {
    return 'legendary';
  }
  if (lowerContext.includes('raro') || lowerContext.includes('importante') || lowerContext.includes('conexión')) {
    return 'epic';
  }
  if (lowerContext.includes('bueno') || lowerContext.includes('ritual') || lowerContext.includes('evolución')) {
    return 'rare';
  }
  
  return 'common';
}

export function determineElementFromCategory(category: string): CardElement {
  const catMap: Record<string, CardElement> = {
    insight: 'luz',
    conexion: 'sombra',
    momento: 'fuego',
    reflexion: 'aire',
    ritual: 'agua',
    evolucion: 'eter'
  };
  return catMap[category] || 'sombra';
}

export function determineUnitFromContext(context: string): CardUnit | null {
  const lowerContext = context.toLowerCase();
  
  if (lowerContext.includes('samurai') || lowerContext.includes('musashi') || lowerContext.includes('espada') || lowerContext.includes('katana')) {
    return 'samurai';
  }
  if (lowerContext.includes('ninja') || lowerContext.includes('hanzo') || lowerContext.includes('sombra') || lowerContext.includes('shuriken')) {
    return 'ninja';
  }
  if (lowerContext.includes('hacker') || lowerContext.includes('hoja') || lowerContext.includes('código') || lowerContext.includes('sistema')) {
    return 'hacker';
  }
  if (lowerContext.includes('mago') || lowerContext.includes('magia') || lowerContext.includes('arcano') || lowerContext.includes('jung')) {
    return 'mago';
  }
  if (lowerContext.includes('chamán') || lowerContext.includes('chaman') || lowerContext.includes('espíritu') || lowerContext.includes('ritual')) {
    return 'chaman';
  }
  if (lowerContext.includes('guerrero') || lowerContext.includes('batalla') || lowerContext.includes('combate')) {
    return 'guerrero';
  }
  if (lowerContext.includes('monje') || lowerContext.includes('meditación') || lowerContext.includes('zen') || lowerContext.includes('paz')) {
    return 'monje';
  }
  if (lowerContext.includes('espíritu') || lowerContext.includes('ghost') || lowerContext.includes('etéreo') || lowerContext.includes('trascen')) {
    return 'espiritu';
  }
  
  return null;
}

export function formatShadowCardDisplay(card: ShadowCardData & { stats: { atk: number; def: number; mag: number; skill?: string }; element: CardElement; rarity: CardRarity; unit?: CardUnit }): string {
  const elementData = ELEMENT_DATA[card.element as CardElement];
  const rarityData = RARITY_DATA[card.rarity as CardRarity];
  const unitData = card.unit ? CARD_UNITS[card.unit] : null;
  const stars = '⭐'.repeat(rarityData.stars);
  
  let display = `🃏══════════════════════════════════════🃏\n`;
  display += `      S H A D O W C A R D\n`;
  display += `🃏══════════════════════════════════════🃏\n\n`;
  
  display += `${elementData.emoji} *${card.name}*\n`;
  display += `${stars} ${card.rarity.toUpperCase()}\n`;
  display += `${elementData.emoji} ${elementData.name} — ${unitData ? unitData.emoji + ' ' + unitData.name_es : 'Sin Unidad'}\n\n`;
  
  display += `📜 *Tipo:* ${card.type}\n`;
  if (unitData) {
    display += `${unitData.emoji} *Unidad:* ${unitData.name_es}\n`;
  }
  display += `📝 *Descripción:* ${card.description}\n\n`;
  
  display += `═══════════════════════════════════════\n`;
  display += `              STATS\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  display += `⚔️ ATK: ${card.stats.atk}\n`;
  display += `🛡️ DEF: ${card.stats.def}\n`;
  display += `✨ MAG: ${card.stats.mag}\n`;
  
  if (card.stats.skill) {
    display += `\n🎯 *Habilidad:* ${card.stats.skill}\n`;
  }
  
  display += `\n═══════════════════════════════════════\n`;
  display += `         FLavor text\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  display += `"${card.flavor_text}"\n\n`;
  
  if (unitData) {
    display += `═══════════════════════════════════════\n`;
    display += `         ${unitData.emoji} ${unitData.name_es.toUpperCase()}\n`;
    display += `═══════════════════════════════════════\n\n`;
    display += `${unitData.philosophy}\n\n`;
  }
  
  display += `🃏══════════════════════════════════════🃏\n`;
  display += `      SHADOWFLOW404 — TCG\n`;
  display += `🃏══════════════════════════════════════🃏\n`;
  
  return display;
}
