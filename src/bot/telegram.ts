import { Bot } from 'grammy';
import { config } from '../config.js';
import { processMessage } from '../agent/agent.js';
import { transcribeAudio } from '../utils/transcription.js';
import { synthesizeSpeech } from '../utils/tts.js';
import { InputFile } from 'grammy';
import { clearMessages, getMessages, addMemory, getMemories, getMemoriesByCategory, getMemoriesByDate, clearMemories, initializePlayer, getPlayer, initializePlayerStats, getPlayerStats, addShadowCard, getShadowCards, CardElement, CardRarity, CardType, CardUnit, ELEMENT_DATA, CARD_UNITS, RARITY_DATA } from '../db/db.js';
import { processGameAction, formatStatsDisplay, formatXPNotification } from '../game/game.js';
import { generateCardPrompt, generateCardNamePrompt, generateStatsFromContext, determineRarityFromContext, determineElementFromCategory, determineUnitFromContext, formatShadowCardDisplay } from '../game/shadowcardGenerator.js';

export const bot = new Bot(config.TELEGRAM_BOT_TOKEN);

const lastMessageTime = new Map<string, number>();
const RATE_LIMIT_MS = 2000;
const MAX_MESSAGE_LENGTH = 4000;
const MESSAGE_SPLIT_DELIMITERS = ['\n\n', '\n', '. ', ' '];

async function sendLongMessage(ctx: any, text: string, parseMode?: string) {
  if (text.length <= MAX_MESSAGE_LENGTH) {
    await ctx.reply(text, { parse_mode: parseMode });
    return;
  }

  const parts: string[] = [];
  let remaining = text;

  while (remaining.length > MAX_MESSAGE_LENGTH) {
    let splitPoint = MAX_MESSAGE_LENGTH;

    for (const delimiter of MESSAGE_SPLIT_DELIMITERS) {
      const lastDelimiter = remaining.lastIndexOf(delimiter, MAX_MESSAGE_LENGTH);
      if (lastDelimiter > MAX_MESSAGE_LENGTH * 0.5) {
        splitPoint = lastDelimiter + delimiter.length;
        break;
      }
    }

    parts.push(remaining.substring(0, splitPoint).trim());
    remaining = remaining.substring(splitPoint).trim();
  }

  if (remaining.length > 0) {
    parts.push(remaining);
  }

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const partNumber = parts.length > 1 ? `[${i + 1}/${parts.length}]\n\n` : '';
    await ctx.reply(partNumber + part, { parse_mode: parseMode });
    
    if (i < parts.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
}

bot.use(async (ctx, next) => {
  const userId = ctx.from?.id.toString();
  if (!userId || !config.ALLOWED_USERS.includes(userId)) {
    console.warn(`[Seguridad] Intento de acceso no autorizado del usuario: ${userId}`);
    return;
  }
  const now = Date.now();
  const lastMsg = lastMessageTime.get(userId) || 0;
  if (now - lastMsg < RATE_LIMIT_MS) {
    return;
  }
  lastMessageTime.set(userId, now);
  await next();
});

bot.command('start', async (ctx) => {
  await ctx.reply("Sistema Shadowmaster iniciado. Protocolo SHADOWFLOW404 activo.\n\nEscribe tu primer reporte o comando para comenzar.");
});

bot.command('help', async (ctx) => {
  await ctx.reply(
    "*⚔️ SHADOWMASTER — COMANDOS*\n\n" +
    "*Sistema*\n" +
    "/start - Reiniciar\n" +
    "/help - Este mensaje\n" +
    "/clear - Borrar historial\n" +
    "/voice [texto] - Responder con voz\n\n" +
    "*🌀 SHADOWFLOW404 — EL JUEGO*\n" +
    "/dashboard - Vista completa de tu progreso\n" +
    "/stats - Tu perfil y stats\n" +
    "/chakras - Los 7 chakras\n" +
    "/ritual [descripción] - Registrar ritual\n" +
    "/card - Sacar una carta de sabiduría\n" +
    "/achievements - Ver todos los logros\n\n" +
    "*🃏 SHADOWCARD TCG*\n" +
    "/shadowcard [descripción] - Generar carta épica\n" +
    "/shadowcards - Ver tu colección\n" +
    "/shadowcards #fuego - Filtrar por elemento\n\n" +
    "*📝 Memory Protocol*\n" +
    "/memory #insight [texto] - Insight (+50 XP)\n" +
    "/memory #conexion [texto] - Conexión (+75 XP)\n" +
    "/memory #ritual [texto] - Ritual (+60 XP)\n" +
    "/memory #evolucion [texto] - Evolución (+80 XP)\n" +
    "/memory #reflexion [texto] - Reflexión (+40 XP)\n" +
    "/memory [texto] - Momento (+25 XP)\n" +
    "/memories - Ver últimas memorias\n\n" +
    "*🍽️ MARKETING — NAMESTE*\n" +
    "/nameste caption - Generar caption\n" +
    "/nameste prompt - Generar prompt para imagen\n" +
    "/nameste idea - Idea de contenido\n\n" +
    "*💅 MARKETING — NAILS GIRLS BY SHIRLEY*\n" +
    "/shirley caption - Generar caption\n" +
    "/shirley prompt - Generar prompt para imagen\n" +
    "/shirley idea - Idea de contenido\n\n" +
    "*Filosofías:* Miyamoto Musashi · Carl Jung · Gnosis\n" +
    "*Yo soy HOJA. El hacker del sistema.*"
  );
});

bot.command('voice', async (ctx) => {
  if (!ctx.message) return;
  const text = ctx.message.text.replace('/voice', '').trim();
  if (!text) {
    await ctx.reply("Usa /voice [tu mensaje] para que te responda con nota de voz.\n\nEjemplo: /voice ¿Cómo estoy hoy?");
    return;
  }
  const userId = ctx.from.id.toString();
  await ctx.api.sendChatAction(ctx.chat.id, 'typing');
  const response = await processMessage(userId, text);
  await sendVoiceResponse(ctx, response);
});

bot.command('clear', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  await clearMessages(userId);
  await ctx.reply("Historial borrado. Empezamos desde cero, Hoja.");
});

bot.command('memory', async (ctx) => {
  if (!ctx.message) return;
  const userId = ctx.from.id.toString();
  const args = ctx.message.text.replace('/memory', '').trim();
  
  if (!args) {
    await ctx.reply(
      "📝 *Memory Protocol — SHADOWFLOW404*\n\nRegistra momentos, insights y rituales. Cada memoria te da XP y activa tus chakras.\n\n`/memory [texto]` — Momento (+25 XP)\n`/memory #insight [texto]` — Insight profundo (+50 XP) 💡 Tercer Ojo\n`/memory #conexion [texto]` — Conexión metafísica (+75 XP) 🔮 Corona\n`/memory #reflexion [texto]` — Reflexión (+40 XP) 🧘 Corazón\n`/memory #ritual [texto]` — Ritual o práctica (+60 XP) 🌙 Sacro\n`/memory #evolucion [texto]` — Evolución (+80 XP) 🌱 Garganta\n\n*Cada memoria te acerca a HOJA.*"
    );
    return;
  }

  let category: 'insight' | 'conexion' | 'momento' | 'reflexion' | 'ritual' | 'evolucion' = 'momento';
  let content = args;
  const tags: string[] = [];

  if (args.startsWith('#insight')) {
    category = 'insight';
    content = args.replace('#insight', '').trim();
    tags.push('insight', 'shadowmaster');
  } else if (args.startsWith('#conexion')) {
    category = 'conexion';
    content = args.replace('#conexion', '').trim();
    tags.push('conexion', 'metafisica');
  } else if (args.startsWith('#reflexion')) {
    category = 'reflexion';
    content = args.replace('#reflexion', '').trim();
    tags.push('reflexion');
  } else if (args.startsWith('#ritual')) {
    category = 'ritual';
    content = args.replace('#ritual', '').trim();
    tags.push('ritual', 'practica');
  } else if (args.startsWith('#evolucion')) {
    category = 'evolucion';
    content = args.replace('#evolucion', '').trim();
    tags.push('evolucion', 'crecimiento');
  }

  await addMemory(userId, content, category, tags);
  
  const gameResult = await processGameAction(userId, 'memory', category);
  
  const categoryEmoji: Record<string, string> = {
    insight: '💡',
    conexion: '🔮',
    momento: '✨',
    reflexion: '🧘',
    ritual: '🌙',
    evolucion: '🌱'
  };
  
  let response = `${categoryEmoji[category]} *Memoria sellada*\n\n"${content}"\n\n📂 ${category}\n`;
  response += formatXPNotification(gameResult);
  
  await ctx.reply(response, { parse_mode: 'Markdown' });
});

bot.command('memories', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  const args = ctx.message?.text.replace('/memories', '').trim();

  let memories;
  if (args?.startsWith('#')) {
    const category = args.replace('#', '').trim() as any;
    memories = await getMemoriesByCategory(userId, category);
  } else if (args) {
    const today = new Date().toISOString().split('T')[0];
    memories = await getMemoriesByDate(userId, today);
  } else {
    memories = await getMemories(userId, 10);
  }

  if (memories.length === 0) {
    await ctx.reply("No tienes memorias registradas aún. Usa /memory para capturar momentos.");
    return;
  }

  const categoryEmoji: Record<string, string> = {
    insight: '💡',
    conexion: '🔮',
    momento: '✨',
    reflexion: '🧘',
    ritual: '🌙',
    evolucion: '🌱'
  };

  let response = `📚 *Tu Registro — Últimas ${memories.length} memorias*\n\n`;
  memories.forEach((m, i) => {
    const date = m.created_at ? new Date(m.created_at.seconds * 1000).toLocaleDateString('es-ES') : '?';
    response += `*${i + 1}.* ${categoryEmoji[m.category] || '📝'} ${m.content}\n   └ ${date} · ${m.category}\n\n`;
  });

  await sendLongMessage(ctx, response, 'Markdown');
});

bot.command('status', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  const messages = await getMessages(userId, 1);
  const now = new Date().toISOString();
  await ctx.reply(`Shadowmaster Status:\n\nProtocolo: SHADOWFLOW404\nÚltima actividad: ${messages.length > 0 ? 'Registrada' : 'Sin actividad'}\nHora del sistema: ${now}\n\nEl bot está operativo y listo para apoyarte.`);
});

bot.command('stats', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  
  let player = await getPlayer(userId);
  if (!player) {
    player = await initializePlayer(userId);
  }
  
  let stats = await getPlayerStats(userId);
  if (!stats) {
    stats = await initializePlayerStats(userId);
  }
  
  const display = formatStatsDisplay(player, stats);
  await sendLongMessage(ctx, display, 'Markdown');
});

bot.command('dashboard', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  
  const [player, initialStats, recentMemories, shadowCards] = await Promise.all([
    getPlayer(userId),
    getPlayerStats(userId),
    getMemories(userId, 5),
    getShadowCards(userId, 3)
  ]);
  
  let stats = initialStats;
  
  if (!player) {
    await initializePlayer(userId);
    await initializePlayerStats(userId);
    return;
  }
  
  if (!stats) {
    stats = await initializePlayerStats(userId);
  }
  
  const now = new Date();
  const hour = now.getHours();
  let greeting = '🌙';
  if (hour >= 6 && hour < 12) greeting = '🌅';
  else if (hour >= 12 && hour < 18) greeting = '☀️';
  else if (hour >= 18 && hour < 22) greeting = '🌆';
  
  let display = `${greeting}═══════════════════════════════════════${greeting}\n`;
  display += `     S H A D O W F L O W  D A S H B O A R D\n`;
  display += `${greeting}═══════════════════════════════════════${greeting}\n\n`;
  
  display += `⚔️ *GUERRERO: ${player.name}*\n`;
  display += `📛 ${player.title}\n`;
  display += `⚡ Nivel ${player.level}\n`;
  display += `✨ XP: ${player.xp}\n`;
  
  const xpBarLen = 12;
  const xpProgress = player.xp / (player.xp + player.xp_to_next_level || 100);
  const filledBars = Math.round(xpProgress * xpBarLen);
  const xpBar = '█'.repeat(filledBars) + '░'.repeat(xpBarLen - filledBars);
  display += `[${xpBar}] ${Math.round(xpProgress * 100)}% → Nivel ${player.level + 1}\n\n`;
  
  display += `═══════════════════════════════════════\n`;
  display += `          🌟 LOS 7 CHAKRAS 🌟\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  const chakraOrder = ['raiz', 'sacro', 'plexo', 'corazon', 'garganta', 'tercerojo', 'corona'];
  
  const chakraMap: Record<string, any> = {};
  stats.chakras.forEach(c => chakraMap[c.id] = c);
  
  chakraOrder.forEach(id => {
    const chakra = chakraMap[id];
    if (chakra) {
      const pct = Math.round((chakra.value / chakra.max_value) * 100);
      const filled = Math.round(pct / 10);
      const empty = 10 - filled;
      const bar = '🟣'.repeat(filled) + '⚫'.repeat(empty);
      
      display += `${chakra.element} *${chakra.name_es}*\n`;
      display += `${bar} ${chakra.value}/${chakra.max_value}\n\n`;
    }
  });
  
  display += `═══════════════════════════════════════\n`;
  display += `            📊 MÉTRICAS\n`;
  display += `═══════════════════════════════════════\n\n`;
  
  display += `🔥 Racha memorias: ${stats.streaks.memory_streak} días\n`;
  display += `🌙 Racha rituales: ${stats.streaks.ritual_streak} días\n`;
  display += `🏆 Logros: ${stats.achievements.length}\n`;
  display += `🃏 ShadowCards: ${shadowCards.length}\n`;
  display += `📝 Memorias: ${recentMemories.length}+\n`;
  
  if (shadowCards.length > 0) {
    display += `\n═══════════════════════════════════════\n`;
    display += `         🃏 ÚLTIMAS SHADOWCARDS\n`;
    display += `═══════════════════════════════════════\n\n`;
    shadowCards.slice(0, 3).forEach(card => {
      const stars = '⭐'.repeat(card.rarity_stars || 1);
      display += `${stars} *${card.name}*\n`;
      display += `${card.element} ${card.type}\n\n`;
    });
  }
  
  display += `═══════════════════════════════════════\n`;
  display += `⚔️ SHADOWFLOW404 — EL CAMINO CONTINÚA ⚔️\n`;
  display += `═══════════════════════════════════════`;
  
  await sendLongMessage(ctx, display, 'Markdown');
});

bot.command('ritual', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  const args = ctx.message?.text.replace('/ritual', '').trim();
  
  if (!args) {
    await ctx.reply(
      "🌙 *Ritual del Guerrero*\n\nRegistra un ritual completado. Los rituales fortalecen tu Sacro y dan +60 XP.\n\n`/ritual [descripción]`\n\nEjemplo: /ritual Meditación de 30 minutos al amanecer"
    );
    return;
  }
  
  await addMemory(userId, args, 'ritual', ['ritual', 'practica']);
  const gameResult = await processGameAction(userId, 'ritual');
  
  let response = `🌙 *Ritual completado*\n\n"${args}"\n\n`;
  response += formatXPNotification(gameResult);
  
  await ctx.reply(response, { parse_mode: 'Markdown' });
});

bot.command('card', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  
  await initializePlayer(userId);
  await initializePlayerStats(userId);
  
  const gameResult = await processGameAction(userId, 'draw_card');
  
  if (gameResult.card) {
    const card = gameResult.card;
    await ctx.reply(
      `🃏 *Nueva Carta de Sabiduría*\n\n*${card.name}*\n\n"${card.quote}"\n\n— ${card.author}\n\n🎯 Bonus: x${card.multiplier} ${card.bonus}\n📜 Filosofía: ${card.philosophy}\n\n✨ +${gameResult.xp_gained} XP`,
      { parse_mode: 'Markdown' }
    );
  } else {
    await ctx.reply("🃏 Ya tienes todas las cartas disponibles. ¡O quizás aún no las has desbloqueado!");
  }
});

bot.command('chakras', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  
  let stats = await getPlayerStats(userId);
  if (!stats) {
    stats = await initializePlayerStats(userId);
  }
  
  let display = `*🌀 LOS 7 CHAKRAS — TU MAPA INTERIOR*\n\n`;
  
  stats.chakras.forEach(chakra => {
    const percentage = Math.round((chakra.value / chakra.max_value) * 100);
    display += `${chakra.element} *${chakra.name_es}*\n`;
    display += `   ${chakra.description}\n`;
    display += `   ████████░░ ${percentage}%\n\n`;
  });
  
  display += `\n*💡 Cada tipo de memoria activa un chakra diferente.*`;
  
  await sendLongMessage(ctx, display, 'Markdown');
});

bot.command('achievements', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  
  let stats = await getPlayerStats(userId);
  if (!stats) {
    stats = await initializePlayerStats(userId);
  }
  
  const { ACHIEVEMENTS } = await import('../db/db.js');
  
  let display = `*🏆 LOGROS — ARQUETIPOS DEL CAMINO*\n\n`;
  
  ACHIEVEMENTS.forEach(ach => {
    const unlocked = stats!.achievements.includes(ach.id);
    const status = unlocked ? '✅' : '🔒';
    display += `${status} ${ach.icon} *${ach.name}*\n`;
    display += `   ${ach.description} (+${ach.xp} XP)\n\n`;
  });
  
  await sendLongMessage(ctx, display, 'Markdown');
});

bot.command('shadowcard', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  const args = ctx.message?.text.replace('/shadowcard', '').trim();
  
  if (!args) {
    await ctx.reply(
      `🃏 *SHADOWCARD Generator*\n\n` +
      `Genera una carta TCG épica basada en un momento o tema.\n\n` +
      `*Uso:*\n` +
      `/shadowcard [descripción del momento]\n\n` +
      `*Elementos:* 🌍 Tierra 💧 Agua 🔥 Fuego 💨 Aire ✨ Éter 💡 Luz 🌑 Sombra\n\n` +
      `*Unidades:* ⚔️ Samurai 🗡️ Ninja 💻 Hacker 🔮 Mago 🧙 Chamán 🛡️ Guerrero 🙏 Monje 👻 Espíritu\n\n` +
      `*Ejemplos:*\n` +
      `/shadowcard El samurai que domina la doble espada\n` +
      `/shadowcard Hacker del sistema matrix\n` +
      `/shadowcard Chamán de los 7 chakras`
    );
    return;
  }
  
  await ctx.api.sendChatAction(ctx.chat.id, 'typing');
  
  await initializePlayer(userId);
  await initializePlayerStats(userId);
  
  const category = args.toLowerCase().includes('conexión') || args.toLowerCase().includes('conexion') ? 'conexion' : 
                   args.toLowerCase().includes('ritual') ? 'ritual' :
                   args.toLowerCase().includes('evolución') || args.toLowerCase().includes('evolucion') ? 'evolucion' :
                   args.toLowerCase().includes('insight') ? 'insight' :
                   args.toLowerCase().includes('reflexión') || args.toLowerCase().includes('reflexion') ? 'reflexion' : 'momento';
  
  const element = determineElementFromCategory(category);
  const unit = determineUnitFromContext(args);
  const rarity = determineRarityFromContext(args);
  const cardName = generateCardNamePrompt(category as CardType, element as CardElement, args);
  const stats = generateStatsFromContext(category as CardType, element as CardElement, rarity as CardRarity);
  
  const flavorTexts = [
    `La verdad se revela en la oscuridad de la mente.`,
    `El camino del guerrero no tiene fin, solo nuevos comienzos.`,
    `En cada sombra hay luz, en cada luz hay sombra.`,
    `El despertar comienza con un solo paso hacia lo desconocido.`,
    `La energía fluye donde la intención va.`,
    `Somos arquitectos de nuestra propia realidad.`,
    `El vacío fértil es el espacio donde nacen las posibilidades.`
  ];
  
  const flavor_text = flavorTexts[Math.floor(Math.random() * flavorTexts.length)];
  
  const cardData = {
    user_id: userId,
    name: cardName,
    type: category as CardType,
    unit: unit as CardUnit || undefined,
    element: element as CardElement,
    rarity: rarity as CardRarity,
    rarity_stars: rarity === 'common' ? 1 : rarity === 'rare' ? 2 : rarity === 'epic' ? 3 : 4,
    description: args.substring(0, 100),
    flavor_text: flavor_text,
    stats: stats,
    prompt_used: ''
  };
  
  await addShadowCard(cardData);
  
  const chakraElementMap: Record<string, string> = {
    'tierra': 'raiz',
    'agua': 'sacro',
    'fuego': 'plexo',
    'aire': 'corazon',
    'eter': 'garganta',
    'luz': 'tercerojo',
    'sombra': 'corona'
  };
  
  const chakraId = chakraElementMap[element] || 'corona';
  const { updateChakra } = await import('../db/db.js');
  await updateChakra(userId, chakraId, 15);
  
  const rarityXPRewards: Record<string, number> = {
    'common': 50,
    'rare': 75,
    'epic': 120,
    'legendary': 200
  };
  
  const xpGained = rarityXPRewards[rarity] || 50;
  const { addXP } = await import('../db/db.js');
  const xpResult = await addXP(userId, xpGained, `shadowcard_${rarity}`);
  
  const elementData = ELEMENT_DATA[element as CardElement];
  const unitData = unit ? CARD_UNITS[unit as CardUnit] : null;
  const stars = '⭐'.repeat(cardData.rarity_stars);
  
  const chakraEmoji: Record<string, string> = {
    'raiz': '🌍',
    'sacro': '💧',
    'plexo': '🔥',
    'corazon': '💨',
    'garganta': '✨',
    'tercerojo': '💡',
    'corona': '🌑'
  };
  
  let display = `🃏══════════════════════════════════════🃏\n`;
  display += `      S H A D O W C A R D\n`;
  display += `🃏══════════════════════════════════════🃏\n\n`;
  display += `${elementData.emoji} *${cardName}*\n`;
  display += `${stars} ${rarity.toUpperCase()}\n`;
  display += `${elementData.emoji} ${elementData.name} — ${unitData ? unitData.emoji + ' ' + unitData.name_es : 'Sin Unidad'}\n\n`;
  display += `📜 *Tipo:* ${category}\n`;
  if (unitData) display += `${unitData.emoji} *Unidad:* ${unitData.name_es}\n`;
  display += `📝 *Descripción:* ${args.substring(0, 100)}\n\n`;
  display += `═══════════════════════════════════════\n`;
  display += `              STATS\n`;
  display += `═══════════════════════════════════════\n\n`;
  display += `⚔️ ATK: ${stats.atk}\n`;
  display += `🛡️ DEF: ${stats.def}\n`;
  display += `✨ MAG: ${stats.mag}\n`;
  if (stats.skill) display += `\n🎯 *Habilidad:* ${stats.skill}\n`;
  display += `\n═══════════════════════════════════════\n`;
  display += `         FLAVOR TEXT\n`;
  display += `═══════════════════════════════════════\n\n`;
  display += `"${flavor_text}"\n\n`;
  display += `═══════════════════════════════════════\n`;
  display += `         CHAKRA ALINEADO\n`;
  display += `═══════════════════════════════════════\n\n`;
  display += `${chakraEmoji[chakraId]} *+15 ${chakraId.toUpperCase()}*\n\n`;
  if (unitData) {
    display += `═══════════════════════════════════════\n`;
    display += `         ${unitData.emoji} ${unitData.name_es.toUpperCase()}\n`;
    display += `═══════════════════════════════════════\n\n`;
    display += `${unitData.philosophy}\n\n`;
  }
  display += `🃏══════════════════════════════════════🃏\n\n`;
  
  display += `*✨ +${xpGained} XP*\n`;
  if (xpResult.leveled_up) {
    display += `\n*🎉 ¡LEVEL UP!*\n`;
    display += `Nivel ${xpResult.new_level}\n`;
  }
  
  const nanoBananaPrompt = generateNanoBananaPrompt(cardData);
  
  display += `\n═══════════════════════════════════════\n`;
  display += `      🎨 PROMPT PARA NANO BANANA\n`;
  display += `═══════════════════════════════════════\n\n`;
  display += `Copia y pega este prompt en Nano Banana:\n\n`;
  display += `\`\`\`\n${nanoBananaPrompt}\n\`\`\`\n\n`;
  display += `_生成 (genera la imagen) y comparte la carta con #Shadowflow404_`;
  
  await sendLongMessage(ctx, display, 'Markdown');
});

function generateNanoBananaPrompt(card: any): string {
  const elementData = ELEMENT_DATA[card.element as CardElement] || ELEMENT_DATA.sombra;
  const unitData = card.unit ? CARD_UNITS[card.unit as CardUnit] : null;
  const rarityData = RARITY_DATA[card.rarity as CardRarity] || RARITY_DATA.common;
  const stars = '⭐'.repeat(card.rarity_stars);
  
  const unitVisuals: Record<string, string> = {
    samurai: 'Powerful samurai warrior in dynamic two-sword stance, feudal Japan armor with cyberpunk enhancements, glowing katana blades, battle-ready pose, wind effects, cherry blossoms mixed with digital particles, intense warrior spirit',
    ninja: 'Shadow ninja in stealth mode, dark flowing cloak with holographic edges, dual shurikens spinning, smoke and shadow effects, glowing red eyes, agile combat stance, cyberpunk utility belt with glowing gadgets',
    hacker: 'Cyber hacker entity emerging from digital matrix, hooded figure with glowing circuit patterns on face, floating code fragments, binary numbers, neural interface glowing, dark trench coat with LED strips, digital aura',
    mago: 'Ancient arcane wizard wielding a mystical staff crackling with energy, flowing robes covered in glowing runes, floating magical orbs, cosmic background with stars and nebulae, wise and powerful presence, ethereal glow',
    chaman: 'Spiritual shaman with traditional garments mixed with nature elements, animal spirit guide flanking, glowing totems, sacred plants and herbs, mystical fire ring, feathers and bones adorned, connection to otherworldly realms',
    guerrero: 'Mighty armored warrior with epic shoulder plates, battle-worn armor with glowing energy lines, massive shield with symbol, powerful stance, battlefield in background, dramatic wind, warrior spirit emanating power',
    monje: 'Enlightened monk in meditative state, levitating with spiritual energy, glowing aura of inner peace, traditional robes flowing mysteriously, lotus position, third eye glowing bright, cosmic energy swirling, serene yet powerful',
    espiritu: 'Ethereal ghost spirit translucent and glowing, spectral wisps trailing, ghostly ethereal hands, haunted yet beautiful presence, mist and fog effects, otherworldly luminescence, mysterious and enigmatic aura'
  };
  
  const elementEffects: Record<string, string> = {
    tierra: 'golden earth particles, rocky textures, ancient stone patterns, root and crystal formations, grounding energy waves, amber and brown tones',
    agua: 'flowing water streams, ocean waves, liquid reflections, droplet suspended in air, deep blue and turquoise, flowing silk effects',
    fuego: 'flaming fire bursts, ember particles, phoenix feathers, volcanic energy, orange and red inferno, heat distortion',
    aire: 'swirling wind currents, feather particles, cloud wisps, ethereal breeze effects, light and airy, white and silver tones',
    eter: 'cosmic energy, dimensional rifts, purple void portals, star constellations, interdimensional energy, mystical purple and gold',
    luz: 'radiant light rays, holy glow, angelic light beams, sunburst effects, pure white luminescence, divine energy',
    sombra: 'dark void energy, shadow tendrils, eclipse effects, purple dark flames, abyssal presence, mysterious darkness with glowing eyes'
  };
  
  const frameStyles: Record<string, string> = {
    common: 'Simple elegant dark frame, subtle glow, clean edges, understated luxury, minimal ornate details',
    rare: 'Elaborate ornate frame with glowing edges, magical particles floating, enhanced holographic border, intricate patterns emerging',
    epic: 'Majestic epic frame with intense glow effects, animated magical particles, runic inscriptions glowing, powerful aura emanating',
    legendary: 'Divine legendary frame with celestial light rays, godlike aura, cosmic background elements, infinite power radiating, sacred and holy presence'
  };
  
  const visual = card.unit && unitVisuals[card.unit] 
    ? unitVisuals[card.unit]
    : `Mystical ${card.element} elemental entity, magical ${card.element} energy manifestation, ethereal spirit form, divine presence`;
  
  const elementEffect = elementEffects[card.element] || elementEffects.sombra;
  const frameStyle = frameStyles[card.rarity] || frameStyles.common;
  
  const prompt = `Create a HIGHLY DETAILED TCG (Trading Card Game) CARD ART following these exact specifications:

═══════════════════════════════════════════════════════════════
SUBJECT: ${visual}
${card.description}
═══════════════════════════════════════════════════════════════

CARD NAME: ${card.name}
RARITY: ${card.rarity.toUpperCase()} ${stars}
TYPE: ${card.type.toUpperCase()} - ${elementData.name.toUpperCase()} ELEMENT
${unitData ? `ARCHETYPE: ${unitData.name.toUpperCase()}` : ''}

CARD STATISTICS (must be clearly visible on card):
• ATTACK: ${card.stats.atk}
• DEFENSE: ${card.stats.def}
• MAGIC: ${card.stats.mag}
${card.stats.skill ? `• SPECIAL ABILITY: ${card.stats.skill}` : ''}

═══════════════════════════════════════════════════════════════
VISUAL EFFECTS:
${elementEffect}
═══════════════════════════════════════════════════════════════

CARD FRAME DESIGN (CRITICAL - Must follow exactly):
${frameStyle}

Frame must include:
• Ornate dark frame with ${elementData.colors[0]} and ${elementData.colors[1]} accents
• ${card.rarity_stars} ${card.rarity === 'legendary' ? 'GLOWING CELESTIAL' : card.rarity === 'epic' ? 'BRIGHT MAGICAL' : card.rarity === 'rare' ? 'SOFT GLOWING' : 'SUBTLE'} star(s) indicating rarity
• Holographic shimmer effect on frame edges
• Magical particles floating around card edges
• Dark mystical atmosphere with dramatic depth
• Cyberpunk digital elements: circuit patterns, terminal text, binary code fragments
• Glowing borders with energy emanating outward

CARD LAYOUT:
• PORTRAIT ORIENTATION (2:3 aspect ratio - VERTICAL)
• Character/artwork takes up 70% of card center
• Top section: Card name in bold ornate typography
• Below name: Element symbol and archetype badge
• Center: Main artwork (detailed character/entity scene)
• Bottom center: Statistics bar with ATK/DEF/MAG icons
• ${card.stats.skill ? `Skill section below stats` : ''}
• Rarity stars displayed prominently
• Card type icon in corner

STYLE REQUIREMENTS:
• ULTRA HIGH DETAIL - Every element must be meticulously rendered
• Cinematic lighting with dramatic shadows and highlights
• Dark fantasy aesthetic mixed with cyberpunk technology
• Magical glow effects and ethereal particles
• Professional TCG card art quality
• Sharp focus, 4K resolution quality
• Epic and powerful atmosphere
• Deep rich colors with ${elementData.colors[0]} as dominant accent
• Atmospheric depth with foreground and background layers

TEXT RENDERING:
• Card name in elegant fantasy typography
• Stats in futuristic digital font
• Type and element labels clearly visible
• All text must be crisp and readable

OVERALL VIBE:
• Dark, mysterious, powerful, mystical
• Epic battle-ready energy
• Professional collectible card game art
• Mix of ancient mysticism and futuristic technology
• Ethereal glow and magical particle effects throughout`.trim();
  
  return prompt;
}

bot.command('legendary', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  const args = ctx.message?.text.replace('/legendary', '').trim();
  
  const { LEGENDARY_CARDS } = await import('../db/db.js');
  
  if (!args) {
    let response = `⭐ *CARTAS LEGENDARIAS*\n\n`;
    response += `Desbloquea estas cartas épicas completando logros especiales.\n\n`;
    
    LEGENDARY_CARDS.forEach(card => {
      const { CARD_UNITS, ELEMENT_DATA } = require('../db/db.js');
      const unit = CARD_UNITS[card.unit as keyof typeof CARD_UNITS];
      const element = ELEMENT_DATA[card.element as keyof typeof ELEMENT_DATA];
      response += `⭐ *${card.name}*\n`;
      response += `${unit?.emoji || '🃏'} ${unit?.name_es || card.unit} — ${element?.emoji || ''} ${element?.name || card.element}\n`;
      response += `⚔️ ATK ${card.stats.atk} | 🛡️ DEF ${card.stats.def} | ✨ MAG ${card.stats.mag}\n`;
      response += `🎯 ${card.stats.skill}\n\n`;
    });
    
    response += `\n*Para desbloquear una carta legendaria, usa:*\n`;
    response += `/legendary musashi — Desbloquear a Musashi\n`;
    response += `/legendary hanzo — Desbloquear a Hanzo\n`;
    response += `/legendary hoja — Desbloquear a HOJA Sensei`;
    
    await ctx.reply(response, { parse_mode: 'Markdown' });
    return;
  }
  
  await ctx.api.sendChatAction(ctx.chat.id, 'typing');
  
  await initializePlayer(userId);
  await initializePlayerStats(userId);
  
  const legendaryMap: Record<string, typeof LEGENDARY_CARDS[0]> = {
    'musashi': LEGENDARY_CARDS.find(c => c.id === 'musashi_miyamoto')!,
    'hanzo': LEGENDARY_CARDS.find(c => c.id === 'hanzo_hatori')!,
    'hoja': LEGENDARY_CARDS.find(c => c.id === 'hoja_sensei')!,
    'jung': LEGENDARY_CARDS.find(c => c.id === 'Carl_Jung')!,
    'chaman': LEGENDARY_CARDS.find(c => c.id === 'gandalf_chamán')!
  };
  
  const selectedLegendary = legendaryMap[args.toLowerCase()];
  
  if (!selectedLegendary) {
    await ctx.reply(`No encontré esa carta legendaria. Usa /legendary para ver las disponibles.`);
    return;
  }
  
  const cardData = {
    user_id: userId,
    name: selectedLegendary.name,
    type: 'arquetipo' as CardType,
    unit: selectedLegendary.unit as CardUnit,
    element: selectedLegendary.element as CardElement,
    rarity: 'legendary' as CardRarity,
    rarity_stars: 4,
    description: selectedLegendary.description,
    flavor_text: selectedLegendary.flavor_text,
    stats: selectedLegendary.stats,
    prompt_used: selectedLegendary.prompt_context
  };
  
  await addShadowCard(cardData);
  
  const gameResult = await processGameAction(userId, 'shadowcard', 'arquetipo');
  
  const unitData = CARD_UNITS[selectedLegendary.unit as CardUnit];
  const elementData = ELEMENT_DATA[selectedLegendary.element as CardElement];
  
  let display = `⭐⭐⭐⭐══════════════════════════════⭐⭐⭐⭐\n`;
  display += `      L E G E N D A R Y   C A R D\n`;
  display += `⭐⭐⭐⭐══════════════════════════════⭐⭐⭐⭐\n\n`;
  display += `⭐⭐⭐⭐ *${selectedLegendary.name}*\n\n`;
  display += `${unitData.emoji} ${unitData.name_es} — ${elementData.emoji} ${elementData.name}\n\n`;
  display += `📜 *Tipo:* ARQUETIPO LEGENDARIO\n`;
  display += `📝 *Descripción:* ${selectedLegendary.description}\n\n`;
  display += `═══════════════════════════════════════\n`;
  display += `              STATS\n`;
  display += `═══════════════════════════════════════\n\n`;
  display += `⚔️ ATK: ${selectedLegendary.stats.atk}\n`;
  display += `🛡️ DEF: ${selectedLegendary.stats.def}\n`;
  display += `✨ MAG: ${selectedLegendary.stats.mag}\n`;
  display += `\n🎯 *Habilidad:* ${selectedLegendary.stats.skill}\n`;
  display += `\n═══════════════════════════════════════\n`;
  display += `         FLAVOR TEXT\n`;
  display += `═══════════════════════════════════════\n\n`;
  display += `${selectedLegendary.flavor_text}\n\n`;
  display += `⭐⭐⭐⭐══════════════════════════════⭐⭐⭐⭐\n\n`;
  
  display += formatXPNotification(gameResult);
  
  display += `\n═══════════════════════════════════════\n`;
  display += `      🎨 PROMPT PARA NANO BANANA\n`;
  display += `═══════════════════════════════════════\n\n`;
  display += `Copia y pega este prompt en Nano Banana:\n\n`;
  display += `\`\`\`\n${selectedLegendary.prompt_context}\n\`\`\`\n\n`;
  display += `_生成 (genera la imagen) y comparte tu carta legendaria con #Shadowflow404_`;
  
  await sendLongMessage(ctx, display, 'Markdown');
});

bot.command('shadowcards', async (ctx) => {
  if (!ctx.from) return;
  const userId = ctx.from.id.toString();
  const args = ctx.message?.text.replace('/shadowcards', '').trim();
  
  let cards = await getShadowCards(userId, 50);
  
  if (args?.startsWith('#')) {
    const filterType = args.replace('#', '').trim().toLowerCase();
    const elements = ['tierra', 'agua', 'fuego', 'aire', 'eter', 'luz', 'sombra'];
    const units = ['samurai', 'ninja', 'hacker', 'mago', 'chaman', 'guerrero', 'monje', 'espiritu'];
    
    if (elements.includes(filterType)) {
      cards = cards.filter(c => c.element === filterType);
    } else if (units.includes(filterType)) {
      cards = cards.filter(c => c.unit === filterType);
    }
  }
  
  if (cards.length === 0) {
    await ctx.reply("No tienes SHADOWCARDs aún. Usa /shadowcard [descripción] para crear tu primera carta.");
    return;
  }
  
  const elementEmoji: Record<string, string> = {
    tierra: '🌍', agua: '💧', fuego: '🔥', aire: '💨',
    eter: '✨', luz: '💡', sombra: '🌑'
  };
  
  const unitEmoji: Record<string, string> = {
    samurai: '⚔️', ninja: '🗡️', hacker: '💻', mago: '🔮',
    chaman: '🧙', guerrero: '🛡️', monje: '🙏', espiritu: '👻'
  };
  
  let display = `🃏 *TU COLECCIÓN DE SHADOWCARDs*\n\n`;
  display += `Total: ${cards.length} cartas\n`;
  display += `Filtro: ${args || 'Todos'}\n\n`;
  
  cards.forEach((card, i) => {
    const stars = '⭐'.repeat(card.rarity_stars || 1);
    display += `${i + 1}. ${elementEmoji[card.element] || '🃏'} *${card.name}*\n`;
    display += `   ${stars} ${card.rarity.toUpperCase()}`;
    if (card.unit) {
      display += ` — ${unitEmoji[card.unit] || ''} ${card.unit}`;
    }
    display += `\n`;
    display += `   ⚔️${card.stats.atk} 🛡️${card.stats.def} ✨${card.stats.mag}\n`;
    if (card.stats.skill) {
      display += `   🎯 ${card.stats.skill}\n`;
    }
    display += '\n';
  });
  
  await sendLongMessage(ctx, display, 'Markdown');
});

// ============================================
// COMANDOS DE MARKETING
// ============================================

const NAMESTE_PROMPT = `NAMESTE — CONTEXTO DE MARCA

🍽️ Carrito de comida callejera en Chile, Octava Región, Laraquete, Arauco
👩‍🍳 Dueña: Mamá de Hoja

MENÚ:
• Papas fritas
• Soapipillas  
• Completos mezclados (con carne mechada exquisita)
• Almuerzos tipo colación

IDENTIDAD:
• Nombre: NAMESTE
• Colores: Tonos lilas, estilo premium
• Tono: Cálido y familiar
• Estética: Premium pero accesible, familia chilena

PALETA DE COLORES:
• Primario: #9B59B6 (Lila intenso)
• Secundario: #E8DAEF (Lila claro)
• Acento: #AF7AC5 (Lavanda)
• Fondo: #F5EEF8 (Rosa muy claro)
• Texto: #2C3E50 (Gris oscuro)

NOTA: El nombre "Namaste" tiene raíces indias (saludo yoga) — integrar esto en captions cuando aplique.`;

const NAILS_PROMPT = `NAILS GIRLS BY SHIRLEY — CONTEXTO DE MARCA

💅 Servicio de uñas en Chile, Octava Región, Laraquete, Arauco
👩‍💼 Dueña: Shirley (amiga de Hoja)

SERVICIOS:
• Uñas esculpidas (gel)
• Uñas esculpidas (acrílico)
• Nail art / Diseños
• Uñas naturales

IDENTIDAD:
• Nombre: Nails Girls By Shirley
• Colores: Tonos rosados
• Estilo: Elegante, femenino, profesional
• Tono: Profesional pero cercano

PALETA DE COLORES:
• Primario: #FF69B4 (Rosa vibrante)
• Secundario: #FFB6C1 (Rosa claro)
• Acento: #FF1493 (Rosa profundo)
• Fondo: #FFF0F5 (Rosa muy claro)
• Texto: #2C3E50 (Gris oscuro)`;

function generateNamesteCaption(tipo: string): string {
  const captions: Record<string, string[]> = {
    producto: [
      "¡Nada como el sabor de casa! 🥔✨ Nuestros completos mezclados son pura magia 🍽️\n\nNAMESTE — Comida con alma de familia",
      "Papas fritas doraditas, ese crujido que te transporta 😊👨‍👩‍👧‍👦\n\nNAMESTE — Donde cada bocado cuenta una historia",
      "Soapipillas热气 recién hechas, directo al corazón ❤️‍🔥\n\nNAMESTE — Tradición y sabor en cada mordida"
    ],
    promocion: [
      "¡Hoy te esperamos! 📍 Te esperamos en Laraquete con todo el sabor 😊🍽️\n\nNAMESTE — Comida que une familias",
      "¿Almorcito o colación? Nosotros tenemos todo 🕐✨\n\nNAMESTE — Siempre listos para ti",
      "Carne mechada exquisita + amor = NAMESTE 💜\n\n¡Ven a probar!"
    ],
    familiar: [
      "Detrás de cada plato hay una mamá dando lo mejor de sí 👩‍🍳💖\n\nNAMESTE — Hecho con amor de mamá",
      "Más que comida, es un abrazo en forma de plato 🍽️🤗\n\nNAMESTE — Porque la familia es lo primero",
      "Hoy el carrito está prendido con toda la energía 🔥💜\n\nNAMESTE — Sabor que se siente"
    ]
  };
  
  const lista = captions[tipo] || captions.producto;
  return lista[Math.floor(Math.random() * lista.length)];
}

function generateNamestePrompt(tipo: string): string {
  const prompts: Record<string, string> = {
    comida: "Professional food photography of crispy golden french fries in a red basket, street food style, warm lighting, lilac background with subtle gradient, Mexican street food aesthetic, appetizing, high detail, 4K",
    completo: "Professional food photography of a loaded hot dog with pulled pork, cheese, and sauces, street food style, wooden background, warm natural lighting, appetizing, 4K quality",
    ambiente: "Charming street food cart in a cozy Chilean neighborhood, warm afternoon light, family atmosphere, hand-painted sign saying NAMESTE, lilac and purple tones, cinematic style",
    producto: "Dark moody food photography of street food platter with various items - fries, cheese sticks, pulled pork sandwich, arranged artfully, dramatic lighting, lilac backlight, professional food styling, 4K"
  };
  
  return prompts[tipo] || prompts.comida;
}

function generateNailsCaption(tipo: string): string {
  const captions: Record<string, string[]> = {
    galeria: [
      "¿Quién dijo que las uñas no son arte? 💅✨\n\nNails Girls By Shirley — Donde la elegancia se pinta",
      "Cada uña es una obra de arte 🎨💖\n\nNails Girls By Shirley — Arte en tus manos",
      "Detalle que marca la diferencia 💅✨\n\nNails Girls By Shirley — Perfección en cada punta"
    ],
    servicio: [
      "¡Agenda tu hora! 📅✨ Gel, acrílico, nail art... ¡Lo que tú prefieras! 💅\n\nNails Girls By Shirley — Tu estilo, mi pasión",
      "Uñas que hablan por ti 💬💅\n\nNails Girls By Shirley — Citas disponibles, no te quedes sin tu lugar",
      "Transforma tus manos en obras de arte 🎨✨\n\nNails Girls By Shirley — Reserva ahora"
    ],
    tips: [
      "💡 Tip: Hidrata tus cutículas todos los días para uñas más sanas 💅✨\n\nNails Girls By Shirley — Cuidamos de ti",
      "¿Sabías que el color de tus uñas dice mucho de ti? 💅🎨\n\nNails Girls By Shirley — Más que uñas, es expresión",
      "¡Cuidemos esas manos! 💆‍♀️✨ Aquí van algunos tips:\n• Usa aceite de cutícula\n• Evita usar las uñas como herramientas\n• Hidrata después de lavarte las manos\n\nNails Girls By Shirley"
    ],
    promo: [
      "¡Buenas noticias! 🌟 Tenemos precios que te van a encantar 💅✨\n\nNails Girls By Shirley — Calidad y accesibilidad",
      "¡Te esperamos con los brazos abiertos (y las uñas listas)! 💅🤗\n\nNails Girls By Shirley — Tu cita perfecta te espera"
    ]
  };
  
  const lista = captions[tipo] || captions.galeria;
  return lista[Math.floor(Math.random() * lista.length)];
}

function generateNailsPrompt(tipo: string): string {
  const prompts: Record<string, string> = {
    gel: "Elegant close-up photo of beautiful natural pink gel nails with French tip, glossy finish, soft lighting, rose gold background, feminine aesthetic, professional nail photography, 4K",
    acrilico: "Glamorous long red acrylic nails with diamond sparkle design, elegant hand pose, luxury nail art, pink and gold background, professional photography, 4K quality",
    nailart: "Creative nail art design with holographic gradient, galaxy theme, star decorations, artistic manicure, dark background with purple and pink neon glow, 4K",
    catalogo: "Beautiful manicured hands showing various nail designs arranged in grid - pink, red, black, nude colors, professional beauty photography, soft pink background, 4K",
    antesdespues: "Split comparison photo - left side dull unpainted nails, right side stunning vibrant nail art with gem decorations, professional beauty transformation, clean white background"
  };
  
  return prompts[tipo] || prompts.gel;
}

function generateNamesteIdea(): string {
  const ideas = [
    "🎬 REEL: Graba el proceso de hacer las soapipillas - la masa, freírlas, el momento crujiente. Música trending + texto 'Cuando pruebas las soapipillas de mamá'",
    "📸 POST: Foto del carrito con el letrero NAMESTE en acción. Caption sobre la historia detrás del carrito - amor de mamá en cada plato",
    "🎬 REEL: Time-lapse de la preparación del almuerzo. Mostrar las manos trabajando, la carne mechada, el amor en cada detalle",
    "📸 POST: Foto close-up del completo mezclado con todos los ingredientes. Caption: '¿Quién quiere uno?' + ubicación",
    "🎬 REEL: Reacción de un cliente probando por primera vez. Capturar ese momento de 'wow esto está increíble'",
    "📸 STORIES: 'Un día en el carrito' - desde que se levanta hasta que se vende todo. Contenido detrás de cámaras",
    "📸 POST: Foto del equipoNAMESTE (mamá trabajando). Caption emocional sobre el trabajo duro y el amor que hay detrás",
    "🎬 REEL: Composición del pedido perfecto - mostrando cada ingrediente que hace único el completo NAMESTE"
  ];
  
  return ideas[Math.floor(Math.random() * ideas.length)];
}

function generateNamesteReel(): string {
  const scripts = [
    {
      hook: "🍔 'POV: Pruebas por primera vez el Completo Mezclado de Namaste'",
      shots: [
        "0-3s: Primer plano del vapor saliendo de la carne mechada.",
        "3-10s: Tú sirviendo la salsa secreta sobre el completo a cámara lenta.",
        "10-20s: Un cliente (o tú) dando un mordisco y cerrando los ojos.",
        "20-30s: Toma abierta del carrito con gente feliz alrededor."
      ],
      text: "¡El sabor de Laraquete está aquí! 📍",
      cta: "Ven por el tuyo al carrito de Namaste. ¡Te esperamos!"
    },
    {
      hook: "😋 'Lo que tu mamá no te contó... ¡pero nosotros sí!'",
      shots: [
        "0-5s: Muestra las manos de mamá preparando la masa de las sopaipillas.",
        "5-15s: Sopaipillas dorándose en el aceite (sonido ambiente crujiente).",
        "15-25s: Almuerzo colación servido impecable con ensalada fresca.",
        "25-30s: Zoom al logo de Namaste y horario de atención."
      ],
      text: "Sabor casero hecho con amor ❤️",
      cta: "Pide por DM o visítanos hoy mismo."
    }
  ];
  
  const s = scripts[Math.floor(Math.random() * scripts.length)];
  return `🎬 *GUION PARA REEL - NAMESTE*\n\n` +
    `🪝 *GANCHO:* ${s.hook}\n\n` +
    `🎥 *TOMAS (B-ROLL):*\n${s.shots.join('\n')}\n\n` +
    `✍️ *TEXTO EN PANTALLA:* \n"${s.text}"\n\n` +
    `📢 *CTA:* ${s.cta}\n\n` +
    `_Tips: Usa música trending de comida y ajusta los cortes al ritmo._`;
}

function generateNailsReel(): string {
  const scripts = [
    {
      hook: "💅 '¿Uñas aburridas? ¡Nunca más!'",
      shots: [
        "0-5s: Transición 'snap' de manos sin arreglar a manos con uñas perfectas.",
        "5-15s: Macro tomas del detalle del nail art (brillos, líneas finas).",
        "15-25s: Tú aplicando el aceite de cutícula y masajeando suavemente.",
        "25-30s: Cliente posando con sus uñas nuevas y café en mano."
      ],
      text: "La elegancia está en tus manos ✨",
      cta: "Agenda tu cita enviando un mensaje directo."
    },
    {
      hook: "✨ 'POV: Encontraste a tu manicurista de confianza en Laraquete'",
      shots: [
        "0-5s: Entrada al estudio y vista general del espacio limpio y rosado.",
        "5-15s: Timelapse rápido de un set completo de acrílico.",
        "15-25s: Muestra de la paleta de colores disponibles.",
        "25-30s: Resultado final brillante bajo la luz."
      ],
      text: "Detalles que enamoran 💖",
      cta: "Reserva hoy mismo en Nails Girls by Shirley."
    }
  ];
  
  const s = scripts[Math.floor(Math.random() * scripts.length)];
  return `🎬 *GUION PARA REEL - NAILS GIRLS*\n\n` +
    `🪝 *GANCHO:* ${s.hook}\n\n` +
    `🎥 *TOMAS (B-ROLL):*\n${s.shots.join('\n')}\n\n` +
    `✍️ *TEXTO EN PANTALLA:* \n"${s.text}"\n\n` +
    `📢 *CTA:* ${s.cta}\n\n` +
    `_Tips: Usa audio estético tipo 'Lofi' o 'Luxury' y haz cortes rápidos._`;
}

function generateNailsIdea(): string {
  const ideas = [
    "🎬 REEL: Before/After de una transformación de uñas. Mostrar el 'antes' aburrido y el 'después' espectacular con transición",
    "📸 POST: Galería de 3-4 diseños diferentes. Caption con precios o 'Escríbeme para agendar'",
    "🎬 REEL: Proceso de hacer nail art - brush strokes, piedras, detalles. Mostrar la habilidad + texto trending",
    "📸 POST: Close-up de un diseño trending (chrome, marble, floral). Caption sobre la tendencia + '¿Cuál te gusta más?'",
    "🎬 REEL: 'POV: Llegas a Nails Girls y sales con las uñas perfectas' - estilo día en la vida",
    "📸 STORIES: Encuesta - '¿Gel o acrílico?' - Interacción + educación sobre diferencias",
    "📸 POST: Uñas en tendencia del momento (innie, french moderno, minimalista). Caption con tips",
    "🎬 REEL: React a transformación de cliente. Mostrar sonrisa de satisfacción al final"
  ];
  
  return ideas[Math.floor(Math.random() * ideas.length)];
}

bot.command('nameste', async (ctx) => {
  if (!ctx.from) return;
  const args = ctx.message?.text.replace('/nameste', '').trim().toLowerCase();
  
  const helpText = `🍽️ *NAMESTE — Marketing*\n\n` +
    `Comandos disponibles:\n` +
    `/nameste reel - Genera un guion detallado para Reel 🎬\n` +
    `/nameste caption - Caption para post ✍️\n` +
    `/nameste caption promo - Caption promocional\n` +
    `/nameste caption familiar - Caption emotivo\n` +
    `/nameste prompt comida - Prompt para foto de comida 📸\n` +
    `/nameste prompt completo - Prompt para completo\n` +
    `/nameste prompt ambiente - Prompt del carrito\n` +
    `/nameste idea - Idea rápida de contenido 💡\n\n` +
    `O dime lo que necesitas en conversación 😊`;
  
  if (!args) {
    await ctx.reply(helpText, { parse_mode: 'Markdown' });
    return;
  }
  
  if (args.startsWith('reel')) {
    const reel = generateNamesteReel();
    await ctx.reply(reel, { parse_mode: 'Markdown' });
  } else if (args.startsWith('caption')) {
    const tipo = args.includes('promo') ? 'promocion' : args.includes('familiar') ? 'familiar' : 'producto';
    const caption = generateNamesteCaption(tipo);
    await ctx.reply(caption, { parse_mode: 'Markdown' });
  } else if (args.startsWith('prompt')) {
    const tipo = args.includes('completo') ? 'completo' : args.includes('ambiente') ? 'ambiente' : 'comida';
    const prompt = generateNamestePrompt(tipo);
    await ctx.reply(
      `📸 *Prompt para Nano Banana:*\n\n` +
      `\`\`\`\n${prompt}\n\`\`\`\n\n` +
      `_Copia y pega en Pollinations AI o Nano Banana_`,
      { parse_mode: 'Markdown' }
    );
  } else if (args.startsWith('idea')) {
    const idea = generateNamesteIdea();
    await ctx.reply(idea, { parse_mode: 'Markdown' });
  } else {
    await ctx.reply(helpText, { parse_mode: 'Markdown' });
  }
});

bot.command('shirley', async (ctx) => {
  if (!ctx.from) return;
  const args = ctx.message?.text.replace('/shirley', '').trim().toLowerCase();
  
  const helpText = `💅 *NAILS GIRLS BY SHIRLEY — Marketing*\n\n` +
    `Comandos disponibles:\n` +
    `/shirley reel - Genera un guion detallado para Reel 🎬\n` +
    `/shirley caption - Caption de galería ✍️\n` +
    `/shirley caption servicio - Caption de servicio\n` +
    `/shirley caption tips - Caption con tips\n` +
    `/shirley prompt gel - Prompt para uñas gel 📸\n` +
    `/shirley prompt acrilico - Prompt para acrílico\n` +
    `/shirley prompt nailart - Prompt para nail art\n` +
    `/shirley idea - Idea rápida de contenido 💡\n\n` +
    `O dime lo que necesitas en conversación 😊`;
  
  if (!args) {
    await ctx.reply(helpText, { parse_mode: 'Markdown' });
    return;
  }
  
  if (args.startsWith('reel')) {
    const reel = generateNailsReel();
    await ctx.reply(reel, { parse_mode: 'Markdown' });
  } else if (args.startsWith('caption')) {
    const tipo = args.includes('servicio') ? 'servicio' : args.includes('tips') ? 'tips' : args.includes('promo') ? 'promo' : 'galeria';
    const caption = generateNailsCaption(tipo);
    await ctx.reply(caption, { parse_mode: 'Markdown' });
  } else if (args.startsWith('prompt')) {
    const tipo = args.includes('acrilico') ? 'acrilico' : args.includes('nailart') || args.includes('nail art') ? 'nailart' : args.includes('catalogo') ? 'catalogo' : 'gel';
    const prompt = generateNailsPrompt(tipo);
    await ctx.reply(
      `📸 *Prompt para Nano Banana:*\n\n` +
      `\`\`\`\n${prompt}\n\`\`\`\n\n` +
      `_Copia y pega en Pollinations AI o Nano Banana_`,
      { parse_mode: 'Markdown' }
    );
  } else if (args.startsWith('idea')) {
    const idea = generateNailsIdea();
    await ctx.reply(idea, { parse_mode: 'Markdown' });
  } else {
    await ctx.reply(helpText, { parse_mode: 'Markdown' });
  }
});

// Keywords que indican que el usuario quiere respuesta de voz
const VOICE_KEYWORDS = [
  'con voz', 'en voz', 'en voz alta', 'escúchalo', 'escuchalo',
  'respóndeme con voz', 'respondeme con voz', 'en audio',
  'háblalo', 'hablalo', 'con audio', 'voz por favor'
];

function wantsVoiceResponse(text: string): boolean {
  const lowerText = text.toLowerCase();
  return VOICE_KEYWORDS.some(keyword => lowerText.includes(keyword));
}

async function sendVoiceResponse(ctx: any, text: string) {
  try {
    let cleanText = text.replace(/[*_#`~]/g, '').trim();
    const MAX_CHARS = 500;
    if (cleanText.length > MAX_CHARS) {
      cleanText = cleanText.substring(0, MAX_CHARS) + '...';
    }
    await ctx.api.sendChatAction(ctx.chat.id, 'record_voice');
    const voiceBuffer = await synthesizeSpeech(cleanText);
    if (voiceBuffer) {
      await ctx.replyWithVoice(new InputFile(voiceBuffer, 'shadowmaster.mp3'));
      return true;
    }
  } catch (ttsError) {
    console.warn("[TTS] Fallo al generar voz:", ttsError);
  }
  return false;
}

// Manejo de mensajes de texto
bot.on('message:text', async (ctx) => {
  const text = ctx.message.text;
  const userId = ctx.from.id.toString();

  if (!text || text.trim() === '') return;

  await ctx.api.sendChatAction(ctx.chat.id, 'typing');

  try {
    const response = await processMessage(userId, text);
    
    if (!response || response.trim() === '') {
      console.warn("[Telegram] Respuesta vacía de processMessage");
      await ctx.reply("Estoy procesando tu mensaje, pero la respuesta llegó vacía. Intenta de nuevo.");
      return;
    }
    
    const useVoice = wantsVoiceResponse(text);
    
    if (useVoice) {
      const sentVoice = await sendVoiceResponse(ctx, response);
      if (!sentVoice) {
        await sendLongMessage(ctx, response, 'Markdown');
      }
    } else {
      await sendLongMessage(ctx, response, 'Markdown');
    }

  } catch (error: any) {
    console.error("[Telegram] Error al procesar mensaje:", error);
    console.error("[Telegram] Stack:", error?.stack);
    await ctx.reply("Estoy teniendo problemas para procesar tu mensaje. Puedo estar sobrecargado o hay un error temporal. Intenta de nuevo en un momento.\n\nSi el problema persiste, es un bug que registraré.");
  }
});

// Manejo de mensajes de foto
bot.on('message:photo', async (ctx) => {
  const userId = ctx.from.id.toString();
  const photo = ctx.message.photo;
  
  if (!photo || photo.length === 0) return;

  await ctx.api.sendChatAction(ctx.chat.id, 'typing');

  try {
    const largestPhoto = photo[photo.length - 1];
    const file = await ctx.api.getFile(largestPhoto.file_id);
    
    if (!file.file_path) {
      throw new Error("No se pudo obtener la ruta del archivo de imagen.");
    }

    const fileUrl = `https://api.telegram.org/file/bot${config.TELEGRAM_BOT_TOKEN}/${file.file_path}`;
    const response = await fetch(fileUrl);
    
    if (!response.ok) {
      throw new Error(`Fallo al descargar imagen: ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = buffer.toString('base64');

    const mimeType = file.file_path?.endsWith('.png') ? 'image/png' : 'image/jpeg';
    const { processImage } = await import('../agent/agent.js');
    const agentResponse = await processImage(userId, base64Image, mimeType);

    await ctx.reply(agentResponse, { parse_mode: 'Markdown' });

  } catch (error: any) {
    console.error("[Telegram] Error al procesar imagen:", error);
    await ctx.reply("Tuve un problema al analizar la imagen. ¿Podrías intentar de nuevo?");
  }
});

// Manejo de mensajes de voz y audio - NUNCA responde con voz automáticamente
bot.on(['message:voice', 'message:audio'], async (ctx) => {
  const userId = ctx.from.id.toString();
  const voice = ctx.message.voice || ctx.message.audio;
  
  if (!voice) return;

  await ctx.api.sendChatAction(ctx.chat.id, 'typing');

  try {
    const file = await ctx.api.getFile(voice.file_id);
    if (!file.file_path) throw new Error("No se pudo obtener la ruta del archivo de voz.");

    const fileUrl = `https://api.telegram.org/file/bot${config.TELEGRAM_BOT_TOKEN}/${file.file_path}`;
    const response = await fetch(fileUrl);
    if (!response.ok) throw new Error(`Fallo al descargar audio: ${response.statusText}`);
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const transcription = await transcribeAudio(buffer, `voice_${voice.file_id}.ogg`);
    
    if (!transcription || transcription.trim() === "") {
      await ctx.reply("No pude entender el audio. Por favor, intenta hablar más claro.");
      return;
    }

    console.log(`[Telegram] Audio transcrito (${userId}): "${transcription}"`);

    const agentResponse = await processMessage(userId, transcription);
    
    // SIEMPRE responde con texto, nunca con voz automáticamente
    await sendLongMessage(ctx, agentResponse, 'Markdown');

  } catch (error: any) {
    console.error("[Telegram] Error al procesar audio:", error);
    await ctx.reply("Hubo un problema al procesar tu audio. Intenta de nuevo o escribe tu mensaje.");
  }
});
