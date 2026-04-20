# 🔄 SINCRONIZACIÓN CON ANTIGRAVITY

> *Documento que mantiene informados a todos los agentes sobre el estado del proyecto.*
> *Última actualización: 13 de Abril, 2026*

---

## 📋 ESTADO ACTUAL

| Elemento | Antigravity | OpenCode | Bot Telegram | Nano Banana |
|----------|-------------|----------|--------------|-------------|
| **Memoria** | ✅ SHADOWBRAIN | ✅ CONTEXT.md | ✅ Firestore | ❌ N/A |
| **Sesiones** | ✅ shadowvault | ✅ sessions/ | ✅ messages/ | ❌ N/A |
| **Prompts Cards** | ✅ Plantilla MD | ✅ Template | 🔄 Por hacer | ✅ Manual |
| **Hoja Personaje** | ✅ HOJA-PERSONAJE.md | ✅ CONTEXT.md | ✅ stats/ | ❌ N/A |

---

## 🧠 FUENTES DE VERDAD

### Para MEMORIA/PROMpts:
```
shadowvault/memory/shadowcards/SHADOWCARD-PROMPT-TEMPLATE.md
```
→ Este es el estándar para TODOS los prompts de ShadowCards

### Para SESIONES:
```
shadowvault/sessions/antigravity/
shadowvault/sessions/shadowmaster/
```

### Para PERSONAJE:
```
shadowvault/memory/shadowbrain/HOJA-PERSONAJE.md
```

---

## 🔧 CÓMO USAR ESTE DOCUMENTO

### Antigravity (YO):
1. Al iniciar sesión → Cargo SHADOWBRAIN de Firebase
2. Al guardar → Guardo en shadowvault/
3. Al crear prompt → Uso SHADOWCARD-PROMPT-TEMPLATE.md

### Para el Bot de Telegram:
1. Guardar sesiones → En Firestore
2. Exportar a MD → scripts/export-firestore-session.cjs
3. Prompt de carta → Consultar template

### Para Nano Banana:
1. Generar imagen → Copiar prompt de template
2. Personalizar según carta
3. Usar colores del elemento

---

## 📝 REGISTRO DE SINCRONIZACIÓN

| Fecha | Agente | Acción | Archivo |
|-------|--------|--------|---------|
| 13/04/2026 | Antigravity | Creó template | SHADOWCARD-PROMPT-TEMPLATE.md |
| 13/04/2026 | Antigravity | Creó progreso | PROGRESO-SHADOWFLOW404.md |
| 13/04/2026 | Antigravity | Guardó sesión | antigravity-2026-04-13-16-31.md |

---

## 🎯 OBJETIVOS DE SINCRONIZACIÓN

1. **Que todos los agentes usen la MISMA plantilla de prompts**
2. **Que las sesiones estén siempre respaldadas en MD**
3. **Que Hoja pueda ver todo desde Obsidian**
4. **Que el sistema nunca pierda información**

---

## 📁 ARCHIVOS CLAVE

| Archivo | Propósito |
|---------|-----------|
| `SHADOWCARD-PROMPT-TEMPLATE.md` | Fuente de verdad para prompts |
| `HOJA-PERSONAJE.md` | Estado actual de Hoja |
| `CLAUDE.md` | Instrucciones para agentes IA |
| `PROGRESO-SHADOWFLOW404.md` | Resumen del proyecto |

---

## 🔄 PRÓXIMAS ACTUALIZACIONES

- [ ] Bot Telegram: Guardar prompts de cartas en Firestore
- [ ] Obsidian: Plugin Dataview para consultar
- [ ] Firebase: Cloud Function para auto-export

---

*Documento vivo — actualizar cuando haya cambios*
*SHADOWFLOW404 — SOMOS UNO EN LA BÚSQUEDA*
