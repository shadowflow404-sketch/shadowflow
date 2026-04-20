import {
  initializePlayer,
  getPlayer,
  addXP,
  updateAlignment,
  initializePlayerStats,
  getPlayerStats,
  updateChakra,
  updateStreak,
  addAchievement,
  drawRandomCard,
  XP_REWARDS,
  CHAKRAS,
  ACHIEVEMENTS,
  WISDOM_CARDS,
  TITLES,
  Player,
  PlayerStats,
  Chakra
} from '../db/db.js';

export const CHAKRA_EFFECTS: Record<string, { xp_category?: string; alignment?: 'luz' | 'sombra'; description: string }> = {
  insight: { xp_category: 'memory_insight', alignment: 'luz', description: 'Abre el Tercer Ojo' },
  conexion: { xp_category: 'memory_conexion', alignment: 'luz', description: 'Activa la Corona' },
  momento: { xp_category: 'memory_momento', description: 'Estabiliza el Plexo Solar' },
  reflexion: { xp_category: 'memory_reflexion', alignment: 'luz', description: 'Fortalece el Corazón' },
  ritual: { xp_category: 'memory_ritual', alignment: 'sombra', description: 'Activa el Sacro' },
  evolucion: { xp_category: 'memory_evolucion', alignment: 'luz', description: 'Despierta la Garganta' }
};

export const CHAKRA_MAPPING: Record<string, string> = {
  insight: 'tercerojo',
  conexion: 'corona',
  momento: 'plexo',
  reflexion: 'corazon',
  ritual: 'sacro',
  evolucion: 'garganta'
};

export async function processGameAction(
  userId: string,
  action: 'memory' | 'ritual' | 'login' | 'draw_card' | 'shadowcard',
  category?: string
): Promise<{
  xp_gained: number;
  leveled_up: boolean;
  new_level: number;
  achievement?: typeof ACHIEVEMENTS[0];
  new_title?: string;
  streak?: number;
  card?: typeof WISDOM_CARDS[0];
}> {
  await initializePlayer(userId);
  await initializePlayerStats(userId);
  
  let xpAmount = XP_REWARDS.daily_login;
  let streakType: 'memory' | 'ritual' | null = null;
  let achievement: typeof ACHIEVEMENTS[0] | undefined;
  let card: typeof WISDOM_CARDS[0] | undefined;
  let alignmentDirection: 'luz' | 'sombra' | undefined;
  
  if (action === 'memory' && category) {
    xpAmount = XP_REWARDS[`memory_${category}` as keyof typeof XP_REWARDS] || 25;
    streakType = 'memory';
    
    const chakraEffect = CHAKRA_EFFECTS[category];
    if (chakraEffect) {
      const chakraId = CHAKRA_MAPPING[category];
      if (chakraId) {
        await updateChakra(userId, chakraId, Math.floor(xpAmount / 10));
      }
      if (chakraEffect.alignment) {
        alignmentDirection = chakraEffect.alignment;
      }
    }
    
    const memoriesCount = await getMemoryCount(userId);
    if (memoriesCount === 1) {
      const firstMemoryAchievement = ACHIEVEMENTS.find(a => a.id === 'first_memory');
      if (firstMemoryAchievement) {
        await addAchievement(userId, 'first_memory');
        achievement = firstMemoryAchievement;
      }
    }
    
    const insightsCount = await getCategoryCount(userId, 'insight');
    if (insightsCount === 10) {
      const insightAchievement = ACHIEVEMENTS.find(a => a.id === 'insight_seeker');
      if (insightAchievement) {
        await addAchievement(userId, 'insight_seeker');
        achievement = insightAchievement;
      }
    }
  }
  
  if (action === 'ritual') {
    streakType = 'ritual';
  }
  
  if (alignmentDirection) {
    await updateAlignment(userId, alignmentDirection);
  }
  
  const xpResult = await addXP(userId, xpAmount, `${action}_${category || ''}`);
  
  let streak: number | undefined;
  if (streakType) {
    streak = await updateStreak(userId, streakType);
    
    if (streak === 7) {
      const streakAchievement = ACHIEVEMENTS.find(a => a.id === 'warrior_streak');
      if (streakAchievement) {
        await addAchievement(userId, 'warrior_streak');
        achievement = streakAchievement;
      }
    }
  }
  
  if (action === 'shadowcard') {
    const chakraElementMap: Record<string, string> = {
      'tierra': 'raiz',
      'agua': 'sacro',
      'fuego': 'plexo',
      'aire': 'corazon',
      'eter': 'garganta',
      'luz': 'tercerojo',
      'sombra': 'corona'
    };
    
    const element = category && chakraElementMap[category] ? category : 'sombra';
    const chakraId = chakraElementMap[element] || 'corona';
    
    await updateChakra(userId, chakraId, 15);
    xpAmount = XP_REWARDS.shadowcard_created || 40;
  }
  
  if (action === 'draw_card' || (action === 'memory' && Math.random() < 0.1)) {
    const drawnCard = await drawRandomCard(userId);
    if (drawnCard) {
      card = drawnCard;
      await addXP(userId, XP_REWARDS.card_drawn, 'card_drawn');
    }
  }
  
  if (xpResult.leveled_up) {
    const player = await getPlayer(userId);
    if (player) {
      if (player.level === 5) {
        const warriorArch = ACHIEVEMENTS.find(a => a.id === 'arquetipo_guerrero');
        if (warriorArch) {
          await addAchievement(userId, 'arquetipo_guerrero');
          achievement = warriorArch;
        }
      }
      if (player.level === 7) {
        const magoArch = ACHIEVEMENTS.find(a => a.id === 'arquetipo_mago');
        if (magoArch) {
          await addAchievement(userId, 'arquetipo_mago');
          achievement = magoArch;
        }
      }
      if (player.level === 50) {
        const hojaAsc = ACHIEVEMENTS.find(a => a.id === 'hoja_ascendida');
        if (hojaAsc) {
          await addAchievement(userId, 'hoja_ascendida');
          achievement = hojaAsc;
        }
      }
    }
  }
  
  return {
    xp_gained: xpAmount + (card ? XP_REWARDS.card_drawn : 0),
    leveled_up: xpResult.leveled_up,
    new_level: xpResult.new_level,
    achievement,
    new_title: xpResult.title,
    streak,
    card
  };
}

async function getMemoryCount(userId: string): Promise<number> {
  const { getMemories } = await import('../db/db.js');
  const memories = await getMemories(userId, 1000);
  return memories.length;
}

async function getCategoryCount(userId: string, category: string): Promise<number> {
  const { getMemoriesByCategory } = await import('../db/db.js');
  const memories = await getMemoriesByCategory(userId, category as any, 1000);
  return memories.length;
}

export function formatStatsDisplay(player: Player, stats: PlayerStats): string {
  const alignmentEmoji = player.alignment === 'luz' ? '☀️' : player.alignment === 'sombra' ? '🌑' : '⚖️';
  const alignmentText = player.alignment === 'luz' ? 'Despertar y Luz' : player.alignment === 'sombra' ? 'Disciplina y Sombra' : 'Equilibrio Perfecto';
  
  const CHAKRA_DESCRIPTIONS: Record<string, string> = {
    raiz: 'Tu conexión con la tierra, la supervivencia, la estabilidad física. Es tu ancla al mundo material.',
    sacro: 'El centro de tu creatividad, sexualidad, emociones y fluidez. Donde nace el movimiento.',
    plexo: 'Tu centro de poder personal, voluntad, disciplina y transformación. El fuego que te impulsa.',
    corazon: 'El puente entre lo físico y lo espiritual. Amor, compasión, conexión con los demás.',
    garganta: 'Tu centro de comunicación, expresión de verdad, manifestación de tu voz interior.',
    tercerojo: 'La sede de tu intuición, visión interior, sabiduría y percepción más allá de los sentidos.',
    corona: 'La conexión con lo divino, la trascendencia, el vacío fértil donde habita la verdad última.'
  };

  const CHAKRA_PHILOSOPHY: Record<string, string> = {
    raiz: 'Musashi: "El guerrero debe estar enraizado antes de avanzar."',
    sacro: 'Jung: "La creatividad surge del inconsciente, fluye como el agua."',
    plexo: 'Musashi: "La victoria es del que tiene mayor voluntad y disciplina."',
    corazon: 'Gnosis: "En el corazón habita la chispa divina que nos conecta."',
    garganta: 'Gnosis: "La palabra crea realidad. Habla tu verdad con poder."',
    tercerojo: 'Jung: "Quien mira hacia adentro, despierta a lo que otros sueñan."',
    corona: 'Gnosis: "Somos chispas divinas regresando a la fuente."'
  };
  
  let display = `⚔️═══════════════════════════════════════⚔️\n`;
  display += `     SHADOWFLOW404 — PERFIL DEL GUERRERO\n`;
  display += `⚔️═══════════════════════════════════════⚘\n\n`;
  
  display += `🆔 JUGADOR: ${player.name}\n`;
  display += `📛 TÍTULO: ${player.title}\n`;
  display += `⚡ NIVEL: ${player.level}\n`;
  display += `${alignmentEmoji} ALINEACIÓN: ${alignmentText}\n\n`;
  
  display += `═══════════════════════════════════════\n`;
  display += `              EXPERIENCIA\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  display += `✨ XP TOTAL: ${player.xp}\n`;
  display += `🎯 XP PARA SIGUIENTE NIVEL: ${player.xp_to_next_level}\n`;
  display += `📊 PROGRESSO: ${Math.round((player.xp / (player.xp + player.xp_to_next_level)) * 100)}%\n\n`;
  
  const xpBarLength = 20;
  const progressBars = Math.round((player.xp / (player.xp + player.xp_to_next_level)) * xpBarLength);
  const xpBar = '█'.repeat(progressBars) + '░'.repeat(xpBarLength - progressBars);
  display += `[${xpBar}]\n\n`;
  
  display += `═══════════════════════════════════════\n`;
  display += `            LOS 7 CHAKRAS\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  stats.chakras.forEach((chakra, index) => {
    const percentage = Math.round((chakra.value / chakra.max_value) * 100);
    const barLength = 15;
    const filledBars = Math.round((chakra.value / chakra.max_value) * barLength);
    const bar = '█'.repeat(filledBars) + '░'.repeat(barLength - filledBars);
    
    display += `${chakra.element} ${chakra.name_es.toUpperCase()} ${chakra.element}\n`;
    display += `   ${chakra.description}\n`;
    display += `   ████████████ ${chakra.value}/${chakra.max_value} (${percentage}%)\n`;
    display += `   [${bar}]\n`;
    display += `   📜 ${CHAKRA_DESCRIPTIONS[chakra.id]}\n`;
    display += `   💭 ${CHAKRA_PHILOSOPHY[chakra.id]}\n\n`;
    
    if (index < stats.chakras.length - 1) {
      display += `   │\n`;
    }
  });
  
  display += `═══════════════════════════════════════\n`;
  display += `            RACHAS DIARIAS\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  display += `🔥 MEMORIAS:\n`;
  display += `   └ Días consecutivos: ${stats.streaks.memory_streak}\n`;
  display += `   └ Última memoria: ${stats.streaks.last_memory_date || 'Nunca'}\n`;
  display += `   └ Bonus por racha: +${stats.streaks.memory_streak * 5} XP/día\n\n`;
  
  display += `🌙 RITUALES:\n`;
  display += `   └ Días consecutivos: ${stats.streaks.ritual_streak}\n`;
  display += `   └ Último ritual: ${stats.streaks.last_ritual_date || 'Nunca'}\n`;
  display += `   └ Bonus por racha: +${stats.streaks.ritual_streak * 10} XP/día\n\n`;
  
  display += `═══════════════════════════════════════\n`;
  display += `     ARQUETIPOS DESBLOQUEADOS\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  if (stats.achievements.length === 0) {
    display += `🔒 Aún no has desbloqueado ningún arquetipo.\n`;
    display += `   Continúa tu camino para despertar tu potencial.\n\n`;
  } else {
    stats.achievements.forEach(achId => {
      const ach = ACHIEVEMENTS.find(a => a.id === achId);
      if (ach) {
        display += `${ach.icon} ${ach.name}\n`;
        display += `   └ ${ach.description}\n`;
        display += `   └ Recompensa: +${ach.xp} XP\n\n`;
      }
    });
  }
  
  display += `═══════════════════════════════════════\n`;
  display += `        CARTAS DE SABIDURÍA\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  if (stats.cards.length === 0) {
    display += `🃏 No tienes cartas aún.\n`;
    display += `   Usa /card para intentar desbloquear sabiduría ancestral.\n\n`;
  } else {
    display += `Cartas obtenidas: ${stats.cards.length}/${WISDOM_CARDS.length}\n\n`;
    
    stats.cards.forEach(cardId => {
      const card = WISDOM_CARDS.find(c => c.id === cardId);
      if (card) {
        display += `🃏 ${card.name}\n`;
        display += `   └ "${card.quote}"\n`;
        display += `   └ — ${card.author}\n`;
        display += `   └ Filosofía: ${card.philosophy}\n`;
        display += `   └ Bonus activo: x${card.multiplier} ${card.bonus}\n\n`;
      }
    });
  }
  
  display += `═══════════════════════════════════════\n`;
  display += `    SISTEMAS FILOSÓFICOS ACTIVOS\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  display += `⚔️ MUSASHI — El Camino del Guerrero\n`;
  display += `   "La victoria es de quien tiene mayor voluntad."\n\n`;
  
  display += `🧠 JUNG — Psicología Profunda\n`;
  display += `   "Lo que resistes persiste. Lo que aceptas transforma."\n\n`;
  
  display += `🌟 GNOSIS — El Despertar\n`;
  display += `   "Conócete a ti mismo y conocerás el universo."\n\n`;
  
  display += `═══════════════════════════════════════\n`;
  display += `⚔️ SHADOWFLOW404 — YO SOY HOJA ⚔️\n`;
  display += `═══════════════════════════════════════\n`;
  
  return display;
}

export function formatXPNotification(result: {
  xp_gained: number;
  leveled_up: boolean;
  new_level: number;
  achievement?: typeof ACHIEVEMENTS[0];
  new_title?: string;
  streak?: number;
  card?: typeof WISDOM_CARDS[0];
}): string {
  let notification = `*✨ +${result.xp_gained} XP*\n`;
  
  if (result.leveled_up) {
    notification += `\n*🎉 ¡LEVEL UP!*\n`;
    notification += `Nivel ${result.new_level}\n`;
    if (result.new_title) {
      notification += `Nuevo título: ${result.new_title}\n`;
    }
  }
  
  if (result.achievement) {
    notification += `\n*🏆 LOGRO DESBLOQUEADO*\n`;
    notification += `${result.achievement.icon} *${result.achievement.name}*\n`;
    notification += `${result.achievement.description}\n`;
    notification += `+${result.achievement.xp} XP\n`;
  }
  
  if (result.streak && result.streak > 1) {
    notification += `\n*🔥 Racha: ${result.streak} días*\n`;
  }
  
  if (result.card) {
    notification += `\n*🃏 NUEVA CARTA*\n`;
    notification += `*${result.card.name}*\n`;
    notification += `"${result.card.quote}"\n`;
    notification += `— ${result.card.author}\n`;
    notification += `Bonus: x${result.card.multiplier} ${result.card.bonus}\n`;
  }
  
  return notification;
}
