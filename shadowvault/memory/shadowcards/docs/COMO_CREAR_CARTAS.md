# 📝 GUÍA: CÓMO CREAR UNA SHADOWCARD

> *"Cada ShadowCard es un fragmento de consciencia cristalizado."*

---

## 📋 FORMATO ESTÁNDAR

Cada ShadowCard debe seguir esta estructura:

```yaml
---
character_id: "nombre_unico"
name: "Nombre de la Carta"
type: arquetipo        # arquetipo | personaje | evento | hechizo
unit: tipo              # hacker | guerrero | guia | etc
element: elemento       # fuego | agua | tierra | sombra | eter | luz
rarity: rareza          # common | rare | epic | legendary | mythic
status: estado         # activo | legado | baneado
tags: [etiquetas]
created_by: creador
created_at: fecha
---

# 🌟 [NOMBRE DE LA CARTA]

> *[Quote de la carta]*

---

## ⚔️ STATS

```
╔════════════════════════════════════════════════════════╗
║  ⭐ NIVEL: X      🌟 TÍTULO: [Título]                 ║
╠════════════════════════════════════════════════════════╣
║                                                        ║
║  ❤️ VIDA         ████████░░░░░░░░  80/100            ║
║  🔮 PM           ████████░░░░░░░░  60/100            ║
║  ⚡ VELOCIDAD    ████████████████  95                 ║
║  🛡️ DEFENSA     ████████░░░░░░░░  65                 ║
║  🗡️ ATAQUE       ████████████████  88                 ║
║  🔮 MAGIA        ████████████████  90                 ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
```

---

## 🌟 DESCRIPCIÓN

[2-3 párrafos de descripción del personaje/carta]

---

## 🎭 HABILIDADES

### 🔓 [Nombre de Habilidad] 
*Tipo de habilidad*
Descripción de qué hace.

### 🔓 [Otra Habilidad]
*Tipo de habilidad*
Descripción.

---

## 💭 LORE

[Texto narrativo sobre el origen y significado de la carta]

---

## 🔗 SINERGIA

| Combina bien con | Efecto |
|------------------|--------|
| [Carta A] | +20% poder |
| [Carta B] | Efecto especial |

---

## 🎨 PROMPT PARA IMAGEN

```
[Prompt detallado en inglés para generar la imagen]
```

---

## 📊 EJEMPLO COMPLETO

```yaml
---
character_id: hoja_shadowhacker
name: "Hoja Shadowhacker"
type: arquetipo
unit: hacker
element: eter
rarity: legendary
status: activo
tags: [hoja, legendary, hacker, samurái]
created_by: shadowcode
created_at: 2026-04-01
---

# 🌟 HOJA SHADOWHACKER

> *"El sistema es una prisión. Yo soy la llave."*

---

## ⚔️ STATS

| STAT | VALOR |
|------|-------|
| ATK | 85 |
| DEF | 75 |
| MAG | 95 |
| SKILL | Código Sagrado |
```

---

## 🚀 PASOS PARA CREAR

1. **Definir concepto** — ¿Quién/qué es esta carta?
2. **Asignar stats** — Balanceo del juego
3. **Escribir habilidades** — Efectos únicos
4. **Crear prompt** — Para generar imagen
5. **Guardar en** — `shadowvault/memory/shadowcards/prompts/`
6. **Actualizar INDEX** — Añadir a la biblioteca

---

## ⚠️ REGLAS DE BALANCEO

| Rareza | ATK | DEF | MAG | Total |
|--------|-----|-----|-----|-------|
| Common | 30-50 | 30-50 | 30-50 | 100-140 |
| Rare | 50-65 | 50-65 | 50-65 | 150-180 |
| Epic | 65-75 | 65-75 | 65-75 | 195-210 |
| Legendary | 75-90 | 75-90 | 75-95 | 220-260 |
| Mythic | 90-100 | 90-100 | 95-100 | 270-290 |

---

*Creado: 13 de Abril, 2026*
*SHADOWFLOW404 — SOMOS UNO EN LA BÚSQUEDA*
