# 📋 INSTRUCCIONES PARA CREAR REPO EN GITHUB

> *Ejecutar después de instalar gh CLI*

---

## 1. AUTH LOGIN

```bash
gh auth login
```

Follow the prompts:
- GitHub.com → Enter
- HTTPS → Enter  
- Your credentials → Login

---

## 2. CREATE REPO (desde la carpeta Shadowflow)

```bash
gh repo create shadowflow --public --source=. --description "Sistema de agentes IA personal para Hoja - SHADOWFLOW404" --push
```

O si ya tenés un repo remoto configurado:

```bash
git init
git add .
git commit -m "Sistema Shadowflow 1.0 - Consolidado"
gh repo create shadowflow --public --source=. --description "Sistema de agentes IA personal para Hoja"
git push -u origin main
```

---

## 3. EXCLUIR ARCHIVOS SENSIBLES

Asegurate que estos archivos NO estén en el repo:
- `.env` — Contiene API keys
- `shadowmaster-service-account.json` — Credenciales Google
- `node_modules/`
- `dist/`

El `.gitignore` ya los excluye, pero verificá antes de hacer `git add .`

---

## 4. ARCHIVOS IMPORTANTES A SUBIR

```
README.md                    ← Este archivo
CONTEXT.md                  ← Contexto técnico
knowledge/shadowflow-history.md
notebooklm-codex/SHADOWFLOW-FUNDAMENTOS.md
AGENTS.md
src/                        ← Código fuente
scripts/                    ← Scripts útiles
.firebaserc
firebase.json
tsconfig.json
package.json
.gitignore
```

---

## 5. DESPUÉS DEL PUSH

1. Copiar URL del repo (ej: https://github.com/tu-usuario/shadowflow)
2. Subir carpeta completa Shadowflow a Drive
3. Compartir carpeta con Gemini en Google AI Studio

---

**SHADOWFLOW404 — SOMOS UNO EN LA BÚSQUEDA**