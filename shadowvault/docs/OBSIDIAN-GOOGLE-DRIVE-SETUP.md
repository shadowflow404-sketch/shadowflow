# CONFIGURACIÓN OBSIDIAN + GOOGLE DRIVE

> *"Sincroniza tu segundo cerebro entre tu PC y la nube."*

---

## Paso 1: Instalar Obsidian

1. Descargar de https://obsidian.md/download
2. Instalar en tu PC
3. **No necesitas crear cuenta** (modo local es gratis)

## Paso 2: Abrir el Vault

1. Abrir Obsidian
2. Click en "Open another vault"
3. Navegar a: `C:\Users\kv122\Desktop\Shadowflow\shadowvault`
4. Click en "Open"

## Paso 3: Configurar Google Drive (Sincronización)

### Opción A: Google Drive Desktop (RECOMENDADO)

1. Si no tienes Google Drive instalado, descárgalo de https://drive.google.com
2. Una vez instalado, sincroniza la carpeta:
   
   La carpeta `Shadowflow\shadowvault` debería sincronizarse automáticamente con tu Google Drive si:
   
   - Google Drive está configurado para sincronizar `C:\Users\kv122\Desktop\`
   - O mueve la carpeta `shadowvault` a tu carpeta de Google Drive

### Opción B: Enlazar manually

1. En Google Drive, crear carpeta: `Shadowflow\shadowvault`
2. Mover todos los archivos del vault a esa carpeta de Google Drive
3. En tu PC, descargar desde Google Drive
4. En Obsidian, abrir desde la carpeta de Google Drive local

## Paso 4: Plugins Recomendados (Opcional)

### Git (para versionar)

1. Settings → Community Plugins → Search "Git"
2. Instalar "Obsidian Git"
3. Configurar:
   - Auto commit: 60 minutes
   - Auto push: enabled
   - Auto pull: enabled

### Dataview (para consultar)

1. Search "Dataview"
2. Instalar
3. Permite hacer consultas como: "muéstrame todas las sesiones de hoy"

### Calendar (para notas diarias)

1. Search "Calendar"
2. Instalar
3. Crea notas diarias automáticas

---

## Estructura Final Esperada

```
Google Drive (nube)
└── Mi unidad/
    └── Shadowflow/
        └── shadowvault/
            ├── CLAUDE.md
            ├── sessions/
            │   ├── antigravity/
            │   └── shadowmaster/
            └── memory/
                ├── shadowbrain/
                ├── memories/
                └── ...

Tu PC (local)
└── C:\Users\kv122\Desktop\Shadowflow\shadowvault\  ← Sincronizado
    └── (misma estructura)

    O

Google Drive (nube) ←→ Tu PC
└── C:\Users\kv122\Google Drive\Mi unidad\Shadowflow\shadowvault\  ← Sincronizado
    └── (misma estructura)
```

---

## Cómo Funciona el Flujo

```
┌─────────────────────────────────────────────────────────────────┐
│                        GOOGLE DRIVE (NUBE)                        │
│   shadowvault/                                                    │
│   ├── sessions/antigravity/                                      │
│   ├── sessions/shadowmaster/                                     │
│   └── memory/shadowbrain/                                        │
└────────────────────────────┬────────────────────────────────────┘
                             │ ⬆️⬇️ Sincronizado automáticamente
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                        TU PC (LOCAL)                              │
│   C:\Users\kv122\Desktop\Shadowflow\shadowvault\                 │
│   └── (misma estructura)                                         │
│                                                                     │
│   ┌─────────────────────┐                                        │
│   │      OBSIDIAN        │ ← Abre el vault aquí                  │
│   │   (aplicación)       │                                        │
│   └─────────────────────┘                                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## Beneficios

1. **Acceso desde cualquier lugar** — Google Drive está disponible en web, PC, móvil
2. **Backup automático** — Si algo pasa a tu PC, tienes todo en la nube
3. **Historial de versiones** — Google Drive guarda versiones anteriores
4. **Trabajo colaborativo** — Fácil de compartir (opcional)

---

## Notas Importantes

- **Obsidian Sync** (servicio de pago de Obsidian) NO es necesario
- **Git** es opcional pero recomendado para versionar código
- **El servicio account de Google ya está configurado** en el proyecto para Firestore, no para Drive

---

## Troubleshooting

### "No puedo ver los cambios"

1. Esperar 1-2 minutos (sincronización puede tardar)
2. Verificar que Google Drive está abierto y sincronizando
3. Click derecho en el ícono de Google Drive → "Ver estado de sincronización"

### "Quiero cambiar la ubicación"

1. Cerrar Obsidian
2. Mover la carpeta `shadowvault` a la nueva ubicación
3. En Obsidian, abrir vault desde la nueva ubicación
4. En Google Drive, mover la carpeta correspondiente

---

**Siguiente paso:** [[OBSIDIAN-GUIDE]] — Guía de uso diario

---

*Creado: 13 de Abril, 2026*
*Proyecto: Shadowvault - Segundo Cerebro SHADOWFLOW404*
