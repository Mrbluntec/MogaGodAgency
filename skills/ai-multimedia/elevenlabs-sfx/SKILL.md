---
name: elevenlabs-sfx
description: Design sound effects, foley and voice with ElevenLabs, and mix them against the picture with measured levels. Use when the user asks for SFX, foley, stings, ambience or a voice take with the ElevenLabs stack.
---

# ElevenLabs — SFX, foley y locución

## Antes de generar
Un SFX se pide por **evento**, no por sonido: «clic metálico seco de un interruptor», no «sonido de
click». La descripción incluye material, tamaño y distancia.

| Capa | Qué aporta | Nivel típico |
|---|---|---|
| Foley | Contacto físico (pasos, tela, vasos) | −18 a −14 LUFS |
| SFX puntual | Acento en un corte o acción | −16 a −10, según el golpe |
| Ambiente | Sostiene la escena sin robar atención | −28 a −22 |
| Sting / logo | Firma sonora | −14, alineado al frame del cierre |

## Diseño
1. **Un SFX por evento.** Nada de paquetes genéricos que no encajan con la imagen.
2. **Duración al corte:** si el corte dura 12 frames, el SFX dura 12 frames o menos, salvo cola
   intencionada.
3. **Variación:** tres versiones por evento con distinta intensidad para no repetir el mismo archivo.
4. **Sin clipping y sin DC offset.** Normalizar a −1 dBFS de pico antes de mezclar.

## Mezcla
- Se mezcla **contra la imagen**, no en aislado: el mismo golpe suena distinto con plano cerrado o
  abierto.
- Prioridad: voz > SFX de acción > música > ambiente. Si el SFX tapa una consonante, baja.
- Loudness final por plataforma: −14 LUFS (redes/streaming), −16 LUFS (podcast/web), pico real < −1 dBFS.

## Verificación (obligatoria)
1. Escuchar en móvil, auriculares y altavoz pequeño.
2. Comprobar que ningún SFX cae fuera del corte.
3. Medir LUFS y pico real; anotar cifras, no impresiones.

## Entrega
`assets/audio/sfx/` con nombre por evento (`sfx_puerta_01.wav`), más una hoja de cues:
`escena | evento | archivo | nivel | frame`. Sin la hoja, el montador adivina.
