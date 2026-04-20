---
name: limpiador-disco
description: Herramienta de limpieza para liberar espacio en disco en Windows de forma segura.
---

# Limpiador de Disco

Esta habilidad te permite ejecutar tareas de limpieza para recuperar espacio en el disco duro del usuario.

## Tareas de Limpieza Disponibles

### 1. Limpieza de Archivos Temporales de Usuario
Borra los archivos dentro de la carpeta temporal del usuario actual.
**Comando:**
```powershell
Remove-Item "$env:TEMP\*" -Recurse -Force -ErrorAction SilentlyContinue
```

### 2. Limpieza de Archivos Temporales del Sistema
Borra los archivos temporales globales de Windows.
**Comando:**
```powershell
Remove-Item "C:\Windows\Temp\*" -Recurse -Force -ErrorAction SilentlyContinue
```

### 3. Vaciar Papelera de Reciclaje
Vacia la papelera en todos los discos.
**Comando:**
```powershell
Clear-RecycleBin -Confirm:$false -ErrorAction SilentlyContinue
```

### 4. Limpieza de Caché de Prefetch
Borra la caché de inicio de aplicaciones (ayuda a liberar espacio y forzar reconstrucción).
**Comando:**
```powershell
Remove-Item "C:\Windows\Prefetch\*" -Recurse -Force -ErrorAction SilentlyContinue
```

## Instrucciones de Uso

Cuando el usuario pida "liberar espacio", sigue este flujo:
1.  **Analizar**: Muestra el tamaño aproximado de las carpetas temporales antes de limpiar.
2.  **Solicitar Confirmación**: Pregunta si desea realizar una limpieza completa o parcial.
3.  **Ejecutar**: Llama a los comandos de Powershell seleccionados.
4.  **Informar**: Muestra cuántos archivos se intentaron borrar o el estado final.

> [!CAUTION]
> Algunos archivos pueden estar en uso por el sistema. El script está configurado para ignorar errores en esos archivos específicos para no interrumpir el proceso.
