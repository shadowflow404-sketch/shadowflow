# PROYECTO: OBSIDIAN INTEGRATION
## Estado: SEMILLA (13 de Abril, 2026)

> *"Convertir Obsidian en el visor y editor del Shadowvault, creando un segundo cerebro accesible desde cualquier lugar."*
> — Visión nacida de la sesión con Hoja

---

## 🎯 OBJETIVO

Integrar Obsidian con el ecosistema Shadowflow para que:
- Hoja pueda ver, buscar y editar su memoria en un interfaz visual
- Los archivos Markdown sean accesibles desde PC y nube
- El conocimiento fluya entre Antigravity, ShadowMaster y Hoja

---

## 🔧 COMPONENTES A CONFIGURAR

### 1. Obsidian (Aplicación de escritorio)
**Estado:** Por instalar
- Descargar de https://obsidian.md/download
- Abrir vault desde `shadowvault/`
- Instalar plugins básicos (opcional pero recomendado)

### 2. Sincronización con Google Drive
**Estado:** Por configurar
- Opción A: Google Drive Desktop (gratis)
- Opción B: Mover vault a carpeta de Google Drive
- Objetivo: Acceso desde web, PC y móvil

### 3. Scripts de Exportación
**Estado:** ✅ Creados
- `scripts/export-firestore-session.js` — Exportar historial Telegram
- `scripts/save-session.js` — Guardar sesiones Antigravity
- `scripts/sync-shadowvault.js` — Sincronización completa

### 4. Flujo de Datos Completo
**Estado:** Diseñado, por implementar
```
Firebase Firestore ←→ ShadowBrain ←→ Antigravity
        ↓                                      ↓
    (datos)                            shadowvault (MD)
                                            ↓
                                    Google Drive (nube)
                                            ↓
                                    Obsidian (visor)

                                    +

                            Tu PC local (copia)
```

---

## 📋 TAREAS

### Fase 1: Instalación (Inmediato)

- [ ] **Hoja instala Obsidian** desde obsidian.md
- [ ] **Hoja abre el vault** `shadowvault/` en Obsidian
- [ ] **Verificar** que ve los archivos .md

### Fase 2: Sincronización (Corto plazo)

- [ ] **Opción A:** Instalar Google Drive Desktop y configurar
- [ ] **Opción B:** Mover `shadowvault` a carpeta de Google Drive
- [ ] **Verificar** sincronización entre PC y nube
- [ ] **Probar** acceder desde otro dispositivo

### Fase 3: Optimización (Medio plazo)

- [ ] Instalar plugins recomendados:
  - [ ] Dataview (consultas)
  - [ ] Calendar (notas diarias)
  - [ ] Git (versionado)
- [ ] Crear notas diarias automáticas
- [ ] Configurar backlinks entre notas

### Fase 4: Automatización (Futuro)

- [ ] Cloud Function que exporte a MD automáticamente
- [ ] Webhook para notificar cambios
- [ ] Dashboard Obsidian para ver estadísticas

---

## 🔌 PLUGINS RECOMENDADOS

| Plugin | Para qué | Prioridad |
|--------|----------|-----------|
| Dataview | Consultar notas como base de datos | Alta |
| Calendar | Notas diarias automáticas | Media |
| Git | Versionar cambios | Media |
| Templater | Plantillas automáticas | Media |

---

## 📊 ESTRUCTURA DEL VAULT (Actual)

```
shadowvault/
├── CLAUDE.md                    ← Instrucciones para IAs
├── INDEX.md                     ← Índice principal
├── sessions/
│   ├── antigravity/            ← Sesiones de Antigravity
│   └── shadowmaster/           ← Sesiones del bot
├── memory/
│   ├── shadowbrain/            ← Identidad permanente
│   ├── memories/                ← Memorias por categoría
│   ├── preferences/             ← Preferencias
│   └── goals/                  ← Metas
├── docs/
│   └── OBSIDIAN-GOOGLE-DRIVE-SETUP.md
└── templates/
    └── session-template.md
```

---

## 💡 INSIGHTS DE HOJA

1. *"Obsidian funciona como herramienta que organiza archivos MD"*
2. *"Guardar historial de chat completo en archivos MD"*
3. *"Sincronizar con Google Drive para respaldo en la nube"*
4. *"Evitar errores guardando en carpeta del proyecto + Firebase + Drive"*

---

## 🚀 PRÓXIMOS PASOS INMEDIATOS

1. Hoja instala Obsidian
2. Hoja abre el vault `shadowvault/`
3. Configurar sincronización con Google Drive
4. Probar guardar una sesión

---

## 📝 COMANDOS ÚTILES

```bash
# Guardar sesión rápida
node scripts/save-session.js "trabajo realizado"

# Sincronizar todo
node scripts/sync-shadowvault.js

# Exportar historial de Telegram
node scripts/export-firestore-session.js --agent=shadowmaster
```

---

## 🏆 MEDIDAS DE ÉXITO

- [ ] Hoja puede abrir Obsidian y ver sus memorias
- [ ] Archivos se sincronizan con Google Drive
- [ ] Puedo guardar sesiones y Hoja las ve en Obsidian
- [ ] El graph view muestra conexiones entre notas

---

**Creado: 13 de Abril, 2026**
**Proyecto: Obsidian Integration v1.0**
**OM SO HUM 🙏**
