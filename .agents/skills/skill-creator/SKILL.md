---
name: skill-creator
description: Experto en la creación de nuevas habilidades (skills) para el agente Antigravity. Sigue los estándares oficiales de documentación y estructura.
---

# Skill Creator (Creador de Habilidades)

Esta habilidad te permite expandir tus capacidades creando nuevos archivos de habilidad en el directorio `.agents/skills/[nombre-de-habilidad]/SKILL.md`.

## Proceso de Creación

Cuando el usuario pida una nueva "habilidad" o "skill", sigue estos pasos:

1.  **Definición**: Pregunta o propone el nombre de la habilidad (ej. `limpiador-disco`) y su propósito general.
2.  **Investigación**: Si la habilidad requiere comandos específicos (ej. CLI de Windows, APIs externas), investiga primero cuáles son los más efectivos y seguros.
3.  **Estructura**:
    - Crea el directorio si no existe: `.agents/skills/[nombre]/`
    - Crea el archivo `SKILL.md`.
4.  **Formato**: Asegúrate de incluir el YAML frontmatter al principio:
    ```markdown
    ---
    name: [nombre-técnico]
    description: [Resumen corto en español]
    ---
    ```
5.  **Contenido**: El cuerpo de la habilidad debe contener:
    - # Título de la Habilidad
    - Una descripción detallada de cómo usarla.
    - Ejemplos de comandos o scripts.
    - Notas de seguridad (si aplica).

## Ejemplo de Prompt para el Usuario
"He identificado que necesitas una habilidad para [X]. Voy a crear el archivo siguiendo los estándares. ¿Hay algún comando específico que quieras que incluya?"
