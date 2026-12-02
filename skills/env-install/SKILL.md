---
name: env-install
description: Inventariar e instalar las herramientas externas que el paquete necesita (ffmpeg, Flue, Lighthouse, yt-dlp, whisper.cpp) con aprobación explícita del usuario, plan previo y verificación posterior. Use when a capability is missing, when agency doctor reports a gap, or before a job that requires ffmpeg, Flue, Lighthouse or transcription.
---

# Instalar el entorno — con permiso, no por impulso

## Regla primera
**No se instala nada sin aprobación explícita del Señor.** Ni una dependencia «obvia», ni un gestor de
paquetes, ni un `sudo` silencioso. El agente propone; el Señor decide.

## Procedimiento
1. **Inventario**
   ```bash
   agency deps check
   ```
   Muestra qué está, qué falta y cuáles son obligatorias.
2. **Plan sin efectos**
   ```bash
   agency deps plan
   ```
   Lista comando, tamaño estimado y para qué sirve. No ejecuta nada.
3. **Aprobación**
   - Si el Señor aprueba el plan completo: `agency deps apply --yes`.
   - Si prefiere irlo aprobando: `agency deps apply` pregunta **elemento por elemento**.
   - Si aprueba sólo una pieza: `agency deps apply flue`.
4. **Verificación**
   ```bash
   agency deps check      # debe pasar a ✓
   flue version           # en Flue, además: flue setup
   lighthouse --version
   ```
5. **Registro.** `scripts/deps.mjs` escribe `state/deps.json` con qué se instaló, cuándo y con qué
   comando. El siguiente agente no repite el trabajo ni vuelve a pedir permiso por lo ya aprobado.

## Qué instala cada cosa
| Herramienta | Para qué | Obligatoria |
|---|---|---|
| `ffmpeg` | Montaje, loudness, captions, export | Sí |
| `node`, `python3`, `git` | CLI, scripts y packs | Sí |
| `flue` | Puente Adobe/Blender/Houdini | No |
| `lighthouse` | `seo-gate --browser` | No |
| `chrome` | Motor de Lighthouse | No |
| `yt-dlp` | Referencias y clips | No |
| `whisper.cpp` | Transcripción local | No |

## Límites
- **Nada de `sudo` sin mostrarlo antes.** Si el comando lo incluye, se ve en el plan y se confirma.
- **Un fallo no se reintenta en bucle.** Se informa con el mensaje y el código de salida.
- **No se instalan modelos ni pesos** (Whisper, embeddings) sin decirlo: ocupan cientos de MB y no
  están en el plan por defecto.
- **No se toca la configuración de otra app** (Adobe, Blender): Flue lo hace con `flue setup` y sólo
  cuando el Señor lo pide.
- **Herramienta ausente = capacidad declarada como ausente.** `seo-gate --browser` sin Lighthouse sale
  con código 2 y lo explica; no finge haber medido.
