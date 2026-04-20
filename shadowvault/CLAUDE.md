# CLAUDE.md — Shadowflow Shadowvault

> *"Este vault es la memoria externa de Shadowflow. Aquí vive todo lo que Hoja y sus agentes han construido, aprendido y decidido."*

## Ubicación

Este vault está en: `C:\Users\kv122\Desktop\Shadowflow\shadowvault\`

## Estructura del Vault

```
shadowvault/
├── CLAUDE.md                    ← Este archivo
├── sessions/
│   ├── antigravity/             ← Sesiones de Antigravity (OpenCode)
│   │   └── antigravity-YYYY-MM-DD-HH-MM.md
│   └── shadowmaster/           ← Sesiones del Bot de Telegram
│       └── shadowmaster-YYYY-MM-DD-HH-MM.md
├── memory/
│   ├── shadowbrain/             ← Identidad y contexto permanente
│   ├── memories/                ← Memorias por categoría
│   │   ├── insight.md
│   │   ├── momento.md
│   │   ├── conexion.md
│   │   ├── reflexion.md
│   │   ├── ritual.md
│   │   └── evolucion.md
│   ├── notebooklm-codex/        ← Documentos para NotebookLM (Shadowflow Codex)
│   ├── preferences/             ← Preferencias de Hoja
│   └── goals/                   ← Metas y objetivos
└── docs/                        ← Documentación técnica
```

## Identidad

- **Bot:** Shadowmaster (Agente de Telegram)
- **Agente actual:** Antigravity (ShadowCode/OpenCode)
- **Usuario:** Hoja - El Hacker del Sistema
- **Filosofía:** Miyamoto Musashi — Carl Jung — Gnosis

## Cómo Usar Este Vault

### Para Antigravity (OpenCode/yo)

1. **Al iniciar sesión:** Cargo el ShadowBrain desde Firestore
2. **Durante la sesión:** Leo archivos relevantes del vault
3. **Al terminar:** Guardo resumen en `sessions/antigravity/`
4. **Cada ciertos trabajos:** Sincronizo todo con `scripts/sync-shadowvault.js`

### Para Hoja (Obsidian)

1. **Abrir:** Usar Obsidian para abrir la carpeta `shadowvault`
2. **Navegar:** Usar graph view para ver conexiones entre notas
3. **Buscar:** Ctrl+O para buscar archivos rápidamente
4. **Sincronizar:** Configurar sincronización con Google Drive

### Para Shadowmaster (Bot de Telegram)

1. **Guardar:** El bot guarda sesiones en `sessions/shadowmaster/`
2. **Exportar:** Se sincroniza con Firestore regularmente
3. **Leer:** Puede acceder al ShadowBrain para contexto

## Comandos Rápidos

| Acción | Ubicación | Comando |
|--------|----------|---------|
| Guardar sesión Antigravity | Raíz del proyecto | `node scripts/save-session.js "texto"` |
| Sincronizar todo | Raíz del proyecto | `node scripts/sync-shadowvault.js` |
| Exportar historial Telegram | Raíz del proyecto | `node scripts/export-firestore-session.js` |

## Etiquetas del Sistema

- `#session` — Notas de sesión
- `#antigravity` — Relacionado con OpenCode
- `#shadowmaster` — Relacionado con el bot
- `#shadowbrain` — Identidad y contexto
- `#memory` — Memorias guardadas
- `#insight` — Insights importantes
- `#decision` — Decisiones tomadas
- `#proyecto` — Proyectos en desarrollo

## Frontmatter Estándar

Todos los archivos deberían tener este formato:

```yaml
---
date: 2026-04-13
agent: antigravity
type: session-note
tags: [session, antigravity]
---

# Título de la Nota
```

## Conexión con Firebase

El ShadowBrain principal vive en Firestore:
- Colección: `shadowbrains/8217398607`
- Contiene: identidad, memoria, contexto activo

Este vault es una **copia legible** de esa información.

---

**SHADOWFLOW404 — SOMOS UNO EN LA BÚSQUEDA**
**13 de Abril, 2026**
