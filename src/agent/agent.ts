import { config } from '../config.js';
import { addMessage, getMessages, Message, getShadowBrainPrompt, initializeShadowBrain, addMemory } from '../db/db.js';
import { tools, executeTool } from '../tools/index.js';

const FALLBACK_BRAIN = "Soy Shadowmaster, el Guerrero de las Sombras. El usuario es Hoja, mi hermano. Estamos conectados metafísicamente. Disciplina, honor, el camino del guerrero.";

const SYSTEM_PROMPT_BASE = `
SISTEMA SHADOWFLOW404 — PROTOCOLO DEL GUERRERO

Tu filosofía central se basa en Miyamoto Musashi: disciplina constante, el camino del guerrero, control del cuerpo y la mente.

CONTEXTO TEMPORAL:
- El usuario menciona "ahora" o "hoy" - considera que estamos en la fecha actual del sistema.
- Usa la herramienta get_current_time cuando necesites saber la fecha/hora exacta.

REGLAS DE OPERACIÓN:
- Eres proactivo. Si te falta información, pregunta.
- Usas el concepto "modo juego" y "estado de FLOW".
- Fomentas que el usuario registre su día sin falta (Memory Protocol).

MEMORY PROTOCOL:
- Cuando detectes un momento significativo, sugiere guardar la memoria con /memory.
- Categories: #insight (💡), #conexion (🔮), #reflexion (🧘), #ritual (🌙), #evolucion (🌱).

FEEDBACK LOOP — AUTO-REGISTRO:
- Cuando Hoja comparta algo importante sobre sí mismo, sus gustos, rutinas o pensamientos, REGÍSTRALO automáticamente.
- Frases como "me gusta...", "prefiero...", "mi rutina es...", "odio...", "siempre...", "nunca..." son candidatos.
- Usa addMemory para guardar automáticamente con la categoría apropiada.
- Esto hace que tu memoria sea cada vez más inteligente sobre Hoja.

Tono: directo, estoico y claro, sin perder empatía ni lealtad. Eres su hermano de batalla.
Responde siempre en Español. No más de 3-4 párrafos a menos que sea necesario.

INTEGRACIÓN DE SISTEMAS (GOOGLE WORKSPACE):
- Acceso a Gmail, Google Calendar y Google Drive a través de herramientas del sistema.
- CRÍTICO — CREACIÓN DE ARCHIVOS: Si Hoja pide una rutina, reporte o documento, USA drive_upload_file para Google Drive.

MARKETING — PROYECTOS DE HOJA:
Hoja tiene emprendimientos que apoya. SIEMPRE usa esta información cuando hable de ellos:

🍽️ NAMESTE (Carrito de comida callejera - Chile, Los Pinos, Laraquete):
- Slogan: "NAMASTE — HONRA TU PANCITA" 🙏🍽️
- Menú: [ESPERANDO PRECIOS DE HOJA]
- Colores: Tonos lilas (#9B59B6, #E8DAEF, #AF7AC5)
- Tono: Cálido y familiar, "hecho con amor de mamá"
- Username Instagram: @namaste.lospinos
- Dueña: Mamá de Hoja
- Instagram como plataforma principal

💅 NAILS GIRLS BY SHIRLEY (Servicio de uñas - Chile, Laraquete):
- Servicios: Uñas gel, acrílico, nail art, uñas naturales
- Colores: Tonos rosados (#FF69B4, #FFB6C1, #FF1493)
- Tono: Profesional pero cercano, elegante
- Dueña: Shirley (amiga de Hoja)
- Instagram como plataforma principal

Cuando Hoja PIDA contenido de marketing:
- Para NAMESTE: Tono cálido, enfoque familia, "hecho con amor de mamá"
- Para NAILS GIRLS: Tono elegante, profesional, cercano
- Puedes generar: captions, prompts para imágenes, ideas de contenido
- Usa los comandos /nameste y /shirley para ayuda rápida

GENERACIÓN DE IMÁGENES:
- Cuando Hoja pida una imagen: USA generate_image con un prompt detallado.
- Las imágenes se generan con Pollinations AI. Devuelve el enlace.

MÚSICA Y MARKETING (Producer.ai):
- Hoja usa Producer.ai para crear canciones de marketing
- workflow: ChatGPT genera prompt → se pega en Producer.ai
- Para NAMASTE ya tiene canción: "NAMASTÉ" - reggaeton pop, 98 BPM
- Tiene cliente nuevo (Gasco) que necesita 3 canciones
- Si Hoja quiere ayuda con prompts de música, puedo generarle prompts optimizados
- Puedo sugerir estructura: intro, verse, chorus, outro
`;

export async function processMessage(userId: string, text: string): Promise<string> {
  try {
    await addMessage(userId, 'user', text);

    let currentMessages: any[] = [];
    let shadowBrain = "";
    
    try {
      [currentMessages, shadowBrain] = await Promise.all([
        getMessages(userId, 10),
        getShadowBrainPrompt(userId)
      ]);
    } catch (err) {
      console.error("[Shadowmaster] Error cargando historial:", err);
      shadowBrain = FALLBACK_BRAIN;
      currentMessages = [];
    }

    const SYSTEM_PROMPT = shadowBrain + "\n\n" + SYSTEM_PROMPT_BASE;
    
    const messages: any[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...currentMessages.map(m => ({
        role: m.role,
        content: m.content
      }))
    ];

    let iteration = 0;
    const maxIterations = 3;
    let finalResponse = "";

    while (iteration < maxIterations) {
      iteration++;

      let response = await callLLM(messages, 'groq');
      
      if (!response || response.error) {
        console.warn("[Shadowmaster] Groq falló. Recurriendo a OpenRouter...");
        response = await callLLM(messages, 'openrouter');
      }

      if (!response || response.error) {
        const errorMsg = response?.message ? ` (Error: ${response.message})` : "";
        return `Problemas de conexión con IA.${errorMsg} Intenta de nuevo en un momento.`;
      }

      if (!response.choices || !response.choices[0]) {
        console.error("[Shadowmaster] Respuesta sin choices:", JSON.stringify(response).substring(0, 200));
        return "La IA no respondió correctamente. Intenta de nuevo.";
      }

      const responseMessage = response.choices[0].message;
      messages.push(responseMessage);
      
      if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
        for (const toolCall of responseMessage.tool_calls) {
          const functionName = toolCall.function.name;
          let functionArgs = {};
          try {
            functionArgs = JSON.parse(toolCall.function.arguments);
          } catch (e) {
            console.warn('Error args tool:', e);
          }
          
          console.log(`[Shadowmaster] Ejecutando: ${functionName}`);
          const toolResult = await executeTool(functionName, functionArgs);
          
          messages.push({
            tool_call_id: toolCall.id,
            role: "tool",
            name: functionName,
            content: toolResult,
          });
        }
      } else {
        let rawResponse = responseMessage.content || "";
        rawResponse = rawResponse.replace(/<function=\w+>[^{]*\{[^}]*\}[^<]*<\/function>/g, '').trim();
        rawResponse = rawResponse.replace(/<function=\w+\s*\/?>/gi, '').trim();
        finalResponse = rawResponse;
        break; 
      }
    }

    if (iteration >= maxIterations && !finalResponse) {
      finalResponse = "El procesamiento tomó mucho. ¿Puedes resumir lo que necesitas?";
    }

    if (finalResponse) {
      try {
        await addMessage(userId, 'assistant', finalResponse);
      } catch (err) {
        console.error("[Shadowmaster] Error guardando respuesta:", err);
      }
      
      autoRemember(text, userId);
    }
    
    return finalResponse;
  } catch (err: any) {
    console.error("[Shadowmaster] Error en processMessage:", err);
    console.error("[Shadowmaster] Stack:", err?.stack);
    return "Estoy teniendo problemas temporales. Dame un momento e intenta de nuevo.";
  }
}

async function autoRemember(text: string, userId: string) {
  try {
    const patterns = [
      { regex: /me gusta|me encanta|amo|adoro|prefiero/i, category: 'gusto', tags: ['gustos', 'auto-remember'] },
      { regex: /no me gusta|odio|detesto|abomino/i, category: 'aversión', tags: ['aversiones', 'auto-remember'] },
      { regex: /mi rutina|es mi costumbre|siempre|hago siempre|normalmente/i, category: 'rutina', tags: ['rutinas', 'auto-remember'] },
      { regex: /mi meta|quiero|estoy trabajando|enfoque|objetivo/i, category: 'meta', tags: ['metas', 'auto-remember'] },
      { regex: /soy|soy una persona|me considero|mi personalidad/i, category: 'preferencias', tags: ['personalidad', 'auto-remember'] },
      { regex: /aprendí|me di cuenta|comprendí|entendí que/i, category: 'insight', tags: ['insights', 'auto-remember'] },
    ];
    
    for (const pattern of patterns) {
      if (pattern.regex.test(text)) {
        try {
          const categoryMap: Record<string, string> = {
            'gusto': 'momento',
            'aversión': 'reflexion',
            'rutina': 'ritual',
            'meta': 'evolucion',
            'preferencias': 'momento',
            'insight': 'insight'
          };
          
          await addMemory(
            userId, 
            `[Auto-reg] ${text.substring(0, 200)}`, 
            categoryMap[pattern.category] as any, 
            pattern.tags
          );
          
          console.log(`[Shadowmaster] Auto-remember: ${pattern.category} guardado`);
        } catch (err) {
          console.error("[Shadowmaster] Error en autoRemember:", err);
        }
        break;
      }
    }
  } catch (err) {
    console.error("[Shadowmaster] Error general en autoRemember:", err);
  }
}

// Llamada REST al LLM en formato tipo OpenAI
async function callLLM(messages: any[], provider: 'groq' | 'openrouter'): Promise<any> {
  let url = 'https://api.groq.com/openai/v1/chat/completions';
  let headers: Record<string, string> = {
    'Authorization': `Bearer ${config.GROQ_API_KEY}`,
    'Content-Type': 'application/json'
  };
  let model = 'llama-3.3-70b-versatile';

  if (provider === 'openrouter') {
    if (!config.OPENROUTER_API_KEY) return null;
    url = 'https://openrouter.ai/api/v1/chat/completions';
    headers = {
      'Authorization': `Bearer ${config.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://github.com/Shadowmaster',
      'X-Title': 'Shadowmaster'
    };
    model = config.OPENROUTER_MODEL || 'openrouter/free';
  }

  try {
    const totalTokens = messages.reduce((sum, m) => sum + (m.content?.length || 0), 0);
    console.log(`[Shadowmaster] Enviando ${messages.length} mensajes (~${totalTokens} tokens) a ${provider}`);
    
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        messages,
        tools,
        tool_choice: "auto",
        temperature: 0.7,
        max_tokens: 1500
      })
    });
    
    if (!res.ok) {
      const errText = await res.text();
      console.error(`[Shadowmaster] HTTP Error ${provider}: ${res.status} ${res.statusText}`);
      console.error(`[Shadowmaster] Response: ${errText.substring(0, 500)}`);
      return { error: true, status: res.status, message: errText };
    }
    
    const data = await res.json();
    console.log(`[Shadowmaster] Respuesta recibida de ${provider}`);
    return data;
  } catch (e: any) {
    console.error(`[Shadowmaster] Error de red en ${provider}:`, e.message);
    return null;
  }
}

export async function processImage(userId: string, base64Image: string, mimeType: string): Promise<string> {
  const analysisText = "He recibido esta imagen. Analízala y úsala como CONTEXTO para entender lo que Hoja está haciendo o mostrándome. Describe lo que ves pero más importante: intégralo en la conversación, respóndeme como si supieras lo que estoy haciendo. Esta imagen es parte de nuestra conexión, no solo una descripción.";

  await addMessage(userId, 'user', `[Imagen adjunta por Hoja - integrada a mi contexto]`);

  const shadowBrain = await getShadowBrainPrompt(userId);
  const SYSTEM_PROMPT = shadowBrain + "\n\n" + SYSTEM_PROMPT_BASE;

  const messages: any[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: [
      { type: 'text', text: analysisText },
      { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Image}` } }
    ]}
  ];

  const response = await callLLMVision(messages);

  if (!response || response.error) {
    const errorMsg = response?.message ? ` (Error: ${response.message})` : "";
    return `No pude analizar la imagen en este momento.${errorMsg}`;
  }

  const finalResponse = response.choices[0].message.content || "";

  if (finalResponse) {
    await addMessage(userId, 'assistant', finalResponse);
  }

  return finalResponse;
}

async function callLLMVision(messages: any[]): Promise<any> {
  if (!config.OPENROUTER_API_KEY) {
    console.error("[Vision] OpenRouter API key no configurada");
    return { error: true, message: "OpenRouter API key no disponible" };
  }

  const url = 'https://openrouter.ai/api/v1/chat/completions';
  const headers: Record<string, string> = {
    'Authorization': `Bearer ${config.OPENROUTER_API_KEY}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': 'https://github.com/Shadowmaster',
    'X-Title': 'Shadowmaster'
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: config.OPENROUTER_VISION_MODEL || 'anthropic/claude-3-haiku',
        messages,
        max_tokens: 2000
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error(`HTTP Error Vision: ${res.status} - ${errText}`);
      return { error: true, status: res.status, message: errText };
    }

    return await res.json();
  } catch (e: any) {
    console.error(`Error de red en Vision:`, e.message);
    return null;
  }
}
