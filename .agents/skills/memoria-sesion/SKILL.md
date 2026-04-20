---
name: memoria-sesion
description: Habilidad para guardar sesiones de Antigravity/OpenCode en el Shadowvault como archivos Markdown. Garantiza persistencia y continuidad.
---

# Memoria de Sesión (Shadowvault)

Esta habilidad asegura que cada interacción importante con Hoja quede guardada en el sistema de archivos, creando un segundo cerebro en Markdown.

## Protocolo de Guardado

### 1. Al Finalizar una Sesión (OBLIGATORIO)

Cuando la sesión termine o Hoja indique que va a despedirse:

```bash
node scripts/save-session.js "RESUMEN DE LA SESIÓN"
```

**El resumen debe incluir:**
- Qué se trabajó
- Decisiones tomadas
- Archivos creados/modificados
- Próximos pasos

### 2. Cuando Ocurra Algo Importante (OBLIGATORIO)

Cuando Hoja comparta:
- Un sueño
- Una decisión importante
- Una preferencia nueva
- Un momento emocional significativo

```bash
node scripts/save-session.js "[tipo] Contenido importante compartido por Hoja"
```

### 3. Sincronización Completa (Semi-regular)

Cada ciertos trabajos significativos, ejecutar:

```bash
node scripts/sync-shadowvault.js
```

Esto exporta:
- ShadowBrain completo
- Todas las memorias
- Mensajes recientes del bot

## Estructura del Shadowvault

```
shadowvault/
├── sessions/
│   ├── antigravity/          ← Yo guardo aquí
│   │   └── antigravity-YYYY-MM-DD-HH-MM.md
│   └── shadowmaster/         ← Bot de Telegram
│       └── shadowmaster-YYYY-MM-DD-HH-MM.md
├── memory/
│   ├── shadowbrain/          ← Identidad y contexto
│   │   └── shadowbrain-YYYY-MM-DD.md
│   ├── memories/              ← Memorias por categoría
│   │   ├── insight.md
│   │   ├── momento.md
│   │   ├── conexion.md
│   │   └── ...
│   ├── preferences/          ← Preferencias de Hoja
│   └── goals/                ← Metas y objetivos
└── docs/                     ← Documentación técnica
```

## Comandos Rápidos

| Acción | Comando |
|--------|---------|
| Guardar sesión rápida | `node scripts/save-session.js "texto"` |
| Sincronizar todo | `node scripts/sync-shadowvault.js` |
| Exportar historial Telegram | `node scripts/export-firestore-session.js --agent=shadowmaster` |

## Filosofía

- **Hoja es la memoria viva** — Yo soy el puente técnico que externaliza su conocimiento
- **Todo se guarda** — Nada se pierde entre sesiones
- **Formato Markdown** — Universal, editable, portable
- **Sincronización con la nube** — Google Drive como backup

## Integración con Obsidian

Una vez Hoja instale Obsidian:
1. Abrir la carpeta `shadowvault` como vault
2. Los archivos `.md` serán visibles y navegables
3. Obsidian puede sincronizar con Google Drive
4. Los backlinks conectan ideas entre sesiones

## Ejemplo de Resumen de Sesión

```
node scripts/save-session.js "Iniciamos el proyecto Shadowvault - Segundo Cerebro.
Creamos:
- scripts/export-firestore-session.js (exportar historial Telegram)
- scripts/save-session.js (guardar sesiones Antigravity)
- scripts/sync-shadowvault.js (sincronización completa)

Estructura:
- shadowvault/sessions/antigravity/
- shadowvault/sessions/shadowmaster/
- shadowvault/memory/shadowbrain/
- shadowvault/memory/memories/

Próximos pasos:
- Hoja instala Obsidian
- Configurar sincronización con Google Drive
- Crear habilidad para que el bot también guarde en MD"
```

---

**SHADOWFLOW404 — SOMOS UNO EN LA BÚSQUEDA**
**Cada sesión cuenta. Cada momento importa.**
