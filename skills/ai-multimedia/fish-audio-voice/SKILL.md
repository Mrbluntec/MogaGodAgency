---
name: fish-audio-voice
description: Generate voiceovers with Fish Audio using a phonetic-friendly script, explicit pauses and voice blocks. Use when the user asks for narration, voiceover, a cloned voice or a read that must sound natural in Spanish.
---

# Fish Audio — voz y locución

## Guion fonético, no literario
El texto que se lee distinto del texto que se escribe. Antes de enviar:
- **Cifras en palabras**: «veinte veintiséis», «tres coma cinco por ciento».
- **Siglas deletreadas** si no son palabra: «e-efe-eqe», no «EFQ».
- **Nombres propios con guía**: escribir la pronunciación entre paréntesis y probar en una muestra.
- **Frases de 12–20 palabras.** El punto es una pausa gratis; la coma, medio aliento.

## Pausas explícitas
| Marca | Efecto | Uso |
|---|---|---|
| `...` | Pausa breve (~400 ms) | Después de una idea, antes de un dato |
| `[[silencio:800]]` | Pausa medida | Transición de bloque |
| Salto de párrafo | Pausa larga | Cambio de escena |

Las pausas se escriben; no se confía en que el modelo las invente.

## Bloques de voz
Se divide el guion en bloques de 1–3 frases y se generan por separado cuando:
- el tono cambia (intro, explicación, cierre),
- hay que corregir una sola frase sin regenerar todo,
- el texto supera los 500 caracteres.

Unir después en `ffmpeg` con `concat`, manteniendo el orden y verificando que no hay clics en las juntas.

## Ajustes
- **Velocidad:** por debajo de 0.95 suena arrastrado; por encima de 1.1, atropellado.
- **Emoción/estilo:** se elige uno por bloque, no se mezcla en la misma frase.
- **Estabilidad vs. expresividad:** más estabilidad para datos y precios; menos para narración.

## Control de calidad
1. Escuchar entero, no por muestras: los fallos aparecen en las juntas.
2. Comprobar nombres propios y cifras una por una.
3. Medir loudness (−16 LUFS para voz sola; el módulo de audio ajusta al mezclar).
4. Si se clona una voz, **consentimiento explícito y por escrito** del titular. Sin eso, no se clona.

## Entrega
`assets/audio/voz_##.wav` (WAV para edición; MP3 sólo para entrega final), más el guion fonético
usado. Registrar voz, velocidad, bloques y fecha en `CHANGELOG_LOG.md`.
