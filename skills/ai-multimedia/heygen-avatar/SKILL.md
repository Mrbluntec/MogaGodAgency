---
name: heygen-avatar
description: Produce presenter and avatar videos with HeyGen, including script adaptation, exact lip-sync from a generated audio track, framing and resolution. Use when the user asks for a talking head, spokesperson, avatar presenter or dubbed presenter video.
---

# HeyGen — avatar y lip-sync

## Principio
El audio manda. Se genera la voz primero y **el video se sincroniza a ese audio**; nunca al contrario.
Un avatar que intenta seguir una voz sintetizada a posteriori produce el efecto «documental doblado».

## Pipeline
1. **Guion hablado**, no escrito: frases cortas, sin incisos anidados, cifras en palabras
   («tres coma cinco por ciento», no «3,5 %») salvo que el locutor deba leer el símbolo.
2. **Audio aprobado** en `assets/audio/` (Fish Audio o ElevenLabs, ver sus módulos).
3. **Avatar y vestuario** acordes a `BRAND_DNA.md`: nada de camisa corporativa si la marca es
   artesanal. Fondo coherente con la identidad o neutro.
4. **Lip-sync sobre el audio ya generado.** Subir el archivo, no reescribir el texto en HeyGen.
5. **Encuadre:** 16:9 para web, 9:16 para redes. Plano medio si hay gesticulación; primer plano si el
   mensaje es íntimo.
6. **Render** a la máxima resolución razonable: 1080p mínimo para redes; 4K sólo si hay recorte previsto.

## Control de calidad
| Comprobación | Umbral |
|---|---|
| Sincronía labial | Sin desfase perceptible en pausas y consonantes explosivas |
| Duración | ±1 % respecto al audio |
| Mirada | A cámara; desvío constante delata el montaje |
| Manos y dedos | Revisar: es donde aparecen artefactos |
| Fondo | Sin bordes que vibren ni texto deformado |
| Audio | Sin clipping; loudness del módulo de voz |

## Entrega
`assets/video/avatar_##.mp4`, transparencia sólo si la plataforma la soporta y se necesita composición.
Registrar en `CHANGELOG_LOG.md`: avatar, voz, guion, resolución y duración.

## Consumo y límites
HeyGen consume créditos por minuto. Declarar la estimación antes de renderizar. Si el plan no alcanza,
se dice y se propone alternativa (presentador real, o video sin avatar). No se renderiza «a ver qué
sale» con la cuenta del cliente.
