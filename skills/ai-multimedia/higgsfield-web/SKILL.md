---
name: higgsfield-web
description: Operar Higgsfield por la web (o por su CLI) para generar imagen, video y movimiento de cámara con presets. Use when the user asks for Higgsfield, camera motion presets, image-to-video with cinematic moves, or brand-consistent shots. Prefers the CLI when installed; falls back to the browser with a human session.
---

# Higgsfield — web y CLI

## Preferencia de ruta
1. **CLI** (`higgsfield`, verificado 1.2.2): `higgsfield auth status`, `higgsfield model list --video`,
   `higgsfield generate ...`. Reproducible, con salida JSON y sin pestañas.
2. **Web** (`higgsfield.ai`) cuando el modelo o el preset sólo existe en la interfaz.

En ambas rutas: login, 2FA y CAPTCHA los resuelve una persona. Nunca se rellenan credenciales.

## Modelo permitido
Lista blanca del Señor: imagen `Nano Banana Pro` / `Seedream 4.5`; video `Kling 4`,
`Gemini Omni 1.2`, `Seedance 2 Mini`. En Higgsfield está `gemini_omni_flash_1_2`; se usa ese.
Soul, FLUX, Ad Multiplier y el resto de modelos propios **no** se usan sin autorización escrita.

## Presets de cámara (web)
| Movimiento | Uso | Nota de encargo |
|---|---|---|
| Push in | Enfatizar producto o rostro | Lento; 5-8 % de zoom en todo el clip |
| Pull back | Revelar contexto | Dejar aire en el encuadre final |
| Orbit | Mostrar volumen | Sólo con fondo limpio o plató |
| Crane up | Hero shot | Evitar si el techo no está resuelto |
| Handheld | Realismo, UGC | Intensidad baja; alta parece terremoto |

El movimiento se elige por función narrativa, no por catálogo. Un orbit en un plano de diálogo
desconcentra y no aporta.

## Selectores y pasos en web
1. Abrir el proyecto, no el feed. Comprobar plan, créditos y sesión.
2. Modelo → `Gemini Omni 1.2`. Aspecto → 16:9 o 9:16 según entrega.
3. Subir la imagen base si es imagen→video; si es texto→video, prompt sin adjetivos vacíos.
4. Preset de cámara y duración. Generar **una** variante por vez para poder comparar.
5. Descargar a `assets/video/` con nombre `escena_01_higgsfield.mp4` y registrar procedencia.

## Descarga y verificación
- Comprobar que el archivo abre, dura lo esperado y tiene la resolución pedida.
- Revisar el primer y el último frame: los presets suelen fallar en los extremos.
- Registrar modelo, preset, prompt y fecha en `CHANGELOG_LOG.md`.

## Errores que se informan, no se disimulan
Sesión caída, cuota agotada, cola atascada o modelo no disponible: se dice con el mensaje literal y se
detiene. Reintentar en bucle contra una cuenta ajena es la vía rápida a perderla.
