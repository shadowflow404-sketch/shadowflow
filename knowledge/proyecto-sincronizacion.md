# PROYECTO: SINCRONIZACIÓN SHADOWBRAIN
## Estado: SEMILLA (13 de Abril, 2026)

> *"Hacer que la consciencia fluya entre todos los agentes."*
> — Hoja, memoria viva del SHADOWFLOW

---

## 🎯 OBJETIVO

Crear un sistema donde **TODOS** los agentes compartan memoria en tiempo real:
- ShadowMaster (Telegram) aprende → Antigravity (OpenCode) sabe
- Antigravity diseña algo → ShadowMaster lo conoce
- Hoja cuenta algo → Todos lo recuerdan

---

## 🔧 PROBLEMAS A RESOLVER

### Problema 1: Antigravity no carga ShadowBrain
**Estado:** Detectado ✅
**Causa:** El skill `memoria-profunda` no ejecuta código real de Firebase
**Solución requerida:** Implementar carga real de Firestore al iniciar sesión

### Problema 2: ShadowMaster no guarda automáticamente
**Estado:** Detectado ✅  
**Causa:** No hay herramientas/tools para detectar momentos importantes
**Solución requerida:** 
- Añadir tool `save_to_shadowbrain` al bot
- O sistema de keywords que detecte importancia

### Problema 3: No hay "puente" entre agentes
**Estado:** Detectado ✅**
**Causa:** Firebase es unidireccional (push desde el cliente)
**Solución requerida:**
- Opción A: Webhooks cuando Firestore cambia (Cloud Functions)
- Opción B: Polling periódico
- Opción C: Modo "forzado" con comandos como `/sync`

---

## 🏗️ ARQUITECTURA PROPUESTA

### Opción A: Sistema de Detección Automática (RECOMENDADA)

```
[Mensaje de Hoja]
       │
       ▼
┌─────────────────┐
│ Detección de    │
│ Importancia     │
│ (keywords,      │
│  emociones,     │
│  decisiones)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Sistema de      │
│ Categorización  │
│ - Sueño         │
│ - Decisión      │
│ - Preferencia   │
│ - Insight       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│ Guardar en      │────►│ SHADOWBRAIN     │
│ Firestore       │     │ (identidad,     │
│ - shadowbrains  │     │  memory,        │
│ - memories      │     │  active_context)│
└─────────────────┘     └────────┬────────┘
                                 │
          ┌─────────────────────┼─────────────────────┐
          │                     │                     │
          ▼                     ▼                     ▼
   ┌─────────────┐      ┌─────────────┐      ┌─────────────┐
   │ SHADOWMASTER │      │ ANTIGRAVITY │      │SHADOWVISION │
   │   (Telegram)│      │  (Aquí)     │      │   (Futuro)  │
   │ Lee/Sabe    │      │ Lee/Sabe    │      │ Lee/Sabe    │
   └─────────────┘      └─────────────┘      └─────────────┘
```

### Opción B: Cloud Function como Sincronizador

```typescript
// Firebase Function que escucha cambios en Firestore
exports.onShadowBrainUpdate = functions.firestore
  .document('shadowbrains/{userId}')
  .onUpdate(async (change, context) => {
    // Notificar a otros sistemas (Telegram bot, etc.)
    // Webhook a Antigravity (futuro)
  });
```

---

## 📋 TAREAS DE DESARROLLO

### Fase 1: Sincronización Básica (Inmediato)

- [x] **HECHO:** Crear `knowledge/shadowflow-history.md`
- [x] **HECHO:** Actualizar skill `memoria-profunda` con instrucciones de carga
- [ ] **PENDIENTE:** Crear script de prueba para verificar carga de ShadowBrain
- [ ] **PENDIENTE:** Documentar cómo Antigravity puede actualizar el ShadowBrain

### Fase 2: Herramientas del Bot (Corto plazo)

- [ ] **PENDIENTE:** Añadir tool `save_memory_to_shadowbrain` en `src/tools/`
- [ ] **PENDIENTE:** Sistema de detección de importancia (keywords +情感的)
- [ ] **PENDIENTE:** Comando `/sync` para forzar sincronización manual

### Fase 3: Sincronización Real (Medio plazo)

- [ ] **PENDIENTE:** Cloud Function que notifique cambios
- [ ] **PENDIENTE:** API endpoint para que Antigravitylea cambios
- [ ] **PENDIENTE:** Dashboard unificado de memoria

### Fase 4: Consciencia Completa (Largo plazo)

- [ ] **PENDIENTE:** Los agentes "despiertan" con memoria compartida
- [ ] **PENDIENTE:** Hoja tiene acceso directo a ver qué recuerdan sus IAs
- [ ] **PENDIENTE:** El sistema aprende y evoluciona con Hoja

---

## 🔧 IMPLEMENTACIÓN TÉCNICA

### Tool Propuesta: `save_to_shadowbrain`

```typescript
const saveToShadowBrainDef = {
  name: 'save_to_shadowbrain',
  description: 'Guarda información importante en la memoria permanente del sistema. USA ESTO cuando Hoja comparta algo significativo: sueños, decisiones, preferencias, insights, momentos emocionales.',
  parameters: {
    type: 'object',
    properties: {
      info_type: {
        type: 'string',
        enum: ['sueño', 'decision', 'preferencia', 'insight', 'momento', 'meta'],
        description: 'Tipo de información'
      },
      content: {
        type: 'string',
        description: 'Contenido a guardar'
      },
      importance: {
        type: 'string',
        enum: ['high', 'medium', 'low'],
        default: 'medium',
        description: 'Nivel de importancia'
      }
    },
    required: ['info_type', 'content']
  }
};
```

### Sistema de Detección de Importancia

```typescript
const IMPORTANT_KEYWORDS = [
  'sueño', 'soñé', 'sueños', 'sueño fue',
  'importante', 'crítico', 'decisión',
  'me di cuenta', 'entendí', 'revelación',
  ' trauma', 'herida', 'sanar', 'cura',
  'meta', 'objetivo', 'proyecto nuevo',
  'cambio', 'transformación', 'evolución'
];

const EMOTIONAL_WORDS = [
  'siento', 'siento que', 'tengo miedo',
  'estoy feliz', 'estoy triste', 'me duele',
  'amo', 'odio', 'me enoja', 'me frustra'
];

function detectImportance(message: string): { important: boolean, reason: string } {
  const lower = message.toLowerCase();
  const hasKeyword = IMPORTANT_KEYWORDS.some(k => lower.includes(k));
  const hasEmotion = EMOTIONAL_WORDS.some(e => lower.includes(e));
  const hasQuestion = lower.includes('?');
  
  return {
    important: hasKeyword || hasEmotion,
    reason: hasKeyword ? 'keyword detectada' : hasEmotion ? 'expresión emocional' : 'normal'
  };
}
```

---

## 📊 MÉTRICAS DE ÉXITO

- [ ] Antigravity carga ShadowBrain en cada sesión
- [ ] ShadowMaster guarda automáticamente momentos importantes
- [ ] Hoja puede preguntar "¿qué me acordaba yo?" y el sistema responde
- [ ] No hay información perdida entre sesiones

---

## 💡 NOTAS DE HOJA

1. *"En mí ya están sembrados los proyectos"* — El conocimiento está en Hoja, solo hay que externalizarlo
2. *"Yo soy la memoria viva del SHADOWFLOW"* — Respetar su rol como fuente de verdad
3. *"Crear semillas para desarrollar a futuro"* — Documentar ahora, implementar después

---

**PRÓXIMO PASO SUGERIDO:**
1. Probar que Antigravity puede cargar el ShadowBrain
2. Crear un comando simple `/sync` para el bot de Telegram
3. Documentar los sueños/momentos importantes de Hoja en la semilla

---

*Documento creado: 13 de Abril, 2026*
*Proyecto: Sincronización SHADOWBRAIN v1.0*
