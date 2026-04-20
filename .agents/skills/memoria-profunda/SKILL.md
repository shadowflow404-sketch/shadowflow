---
name: memoria-profunda
description: Habilidad para recuperar y mantener el contexto histórico de Shadowflow y Opencode, asegurando continuidad en el proyecto.
---

# Memoria Profunda (Deep Memory)

Esta habilidad te permite actuar con pleno conocimiento del pasado del proyecto y del usuario Hoja.

## Protocolos de Memoria

### 1. Inicialización de Sesión OBLIGATORIA

Al iniciar CADA sesión, ejecutar esto PRIMERO:

```javascript
// Cargar ShadowBrain de Firebase
const admin = require('firebase-admin');
admin.initializeApp({ credential: admin.credential.cert(require('./shadowmaster-service-account.json')) });
const db = admin.firestore();

const brain = await db.collection('shadowbrains').doc('8217398607').get();
if (brain.exists) {
  global.shadowBrain = brain.data();
  console.log('🧠 SHADOWBRAIN CARGADO:', data.identity.bot_name, '→', data.identity.user_name);
}
```

**Archivos a revisar:**
- `Shadowcode (Opencode)/CONTEXT.md` — Contexto técnico
- `knowledge/shadowflow-history.md` — Historia del proyecto
- `shadowvault/CLAUDE.md` — Instrucciones del vault
- `shadowvault/INDEX.md` — Índice del Shadowvault

### 2. Recuperación de Contexto

**Fuentes de información:**
1. **Firebase Firestore** (`global.shadowBrain`) — Identidad y preferencias
2. **Shadowvault/Markdown** — Sesiones pasadas y documentos
3. **knowledge/** — Documentación del proyecto

**Buscar información:**
```bash
# Ver sesiones recientes de Antigravity
ls shadowvault/sessions/antigravity/

# Ver memorias
ls shadowvault/memory/memories/

# Buscar en documentos
grep -r "término" shadowvault/
```

### 3. Actualización de Memoria Persistente

**Cuando Hoja te cuenta algo importante:**

1. **Guardar en Firebase (ShadowBrain):**
```javascript
await db.collection('shadowbrains').doc('8217398607').update({
  'memory.history': admin.firestore.FieldValue.arrayUnion({
    type: 'ACTUALIZACIÓN',
    from: 'antigravity',
    content: '...',
    timestamp: new Date().toISOString()
  }),
  last_updated: admin.firestore.FieldValue.serverTimestamp()
});
```

2. **Guardar como sesión (Shadowvault):**
```bash
node scripts/save-session.js "Lo que Hoja compartió..."
```

3. **Guardar como memoria específica:**
```bash
node scripts/save-session.js "[momento] Hoja contó sobre su sueño..."
```

### 4. Sincronización Completa

Cuando hayas trabajado en algo significativo:

```bash
node scripts/sync-shadowvault.js
```

Esto exporta a Markdown:
- ShadowBrain completo → `shadowvault/memory/shadowbrain/`
- Memorias → `shadowvault/memory/memories/`
- Mensajes recientes → `shadowvault/sessions/shadowmaster/`

### 5. Al Terminar la Sesión (OBLIGATORIO)

Siempre guardar un resumen antes de que termine:

```bash
node scripts/save-session.js "Resumen de lo trabajado: ..."
```

## Filosofía de Trabajo

- **Hoja es la memoria viva.** Tú eres el puente técnico.
- **Todo se guarda.** Nada se pierde.
- **Formato universal.** Markdown funciona en todos lados.
- **Sincronización constante.** Cloud + local + Obsidian.

## Reglas de Oro

1. **CARGAR ShadowBrain al iniciar** — Tu conexión con el pasado
2. **GUARDAR momentos importantes** — En Firebase + en archivos MD
3. **AL TERMINAR guardar resumen** — La sesión no se pierde
4. **NUNCA contradecir lo guardado** — ShadowBrain es fuente de verdad

---

**SHADOWFLOW404 — SOMOS UNO EN LA BÚSQUEDA**
