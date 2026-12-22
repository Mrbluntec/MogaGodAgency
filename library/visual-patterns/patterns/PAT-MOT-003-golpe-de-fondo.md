---
id: PAT-MOT-003
name: Una palabra por golpe con fondo que cambia
domain: MOT
status: candidato
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
archetypes: [Héroe, Rebelde, Bufón]
cost_tier: bajo
tags: [kinetic-type, after-effects, texto-cinetico]
---

# PAT-MOT-003 · Una palabra por golpe con fondo que cambia

## Qué es
Una o dos palabras ocupan el centro y el color de fondo cambia en corte seco con cada idea.

## Huella formal
Rangos de trabajo: estimados a partir de los casos de abajo, a ojo sobre fotogramas.

| Atributo | Valor |
|---|---|
| palabras en pantalla | 1–3 |
| permanencia | 0.4–2.0 s |
| colores de fondo | 2–4 |
| transición | corte (hold) |

## Mecanismo
Lectura del analista, no dato medido.
- **Insight:** Se lee sin decidir leer.
- **Figura retórica:** Contraste
- **Palanca psicológica:** Novedad

## Receta After Effects
Reconstrucción propuesta. **Las expresiones no se han ejecutado todavía en After Effects**: probarlas en una composición vacía antes de producción.

1. Un marcador de composición por golpe musical o por palabra de la locución.
2. Un solo texto con `Source Text` en claves Hold, una por marcador. El centro no se mueve.
3. Un solo sólido con Fill y color en claves Hold en los mismos marcadores.
4. Pequeño golpe de escala en cada marcador, en `Scale` del texto:
```js
var s = 0;
if (thisComp.marker.numKeys > 0) {
  var n = thisComp.marker.nearestKey(time);
  var i = n.time > time ? n.index - 1 : n.index;
  if (i > 0) s = 8 * Math.exp(-14 * (time - thisComp.marker.key(i).time));
}
value + [s, s];
```
5. Permanencia mínima: 0.3 s más 0.15 s por palabra.

## Evidencia
"Autor" es la cuenta que publicó el pin; no siempre es quien creó la pieza.

| # | Autor del pin | Ficha | URL | Fecha del pin | Capturado | Qué se observó |
|---|---|---|---|---|---|---|
| 1 | Freelance Jobs Ideas At Home | [REF-MOT-003](../references/REF-MOT-003-minimal-plano-salpicadura.md) | https://pin.it/4Ygrwh3I8 | 2024-01-21 | 2026-12-22 | azul, amarillo y negro por idea |
| 2 | best graphic designs | [REF-MOT-007](../references/REF-MOT-007-stomp-tricolor-eco.md) | https://pin.it/WOJ1l53g3 | 2026-12-14 | 2026-12-22 | 35 cambios bruscos en 23 s, tres colores |
| 3 | Saifee Creations | [REF-MOT-009](../references/REF-MOT-009-agencia-roja-cuna.md) | https://pin.it/7g8rsQl2K | 2026-07-03 | 2026-12-22 | un color por servicio, 13.4–14.2 s |
| 4 | sin dato | [REF-MOT-010](../references/REF-MOT-010-pinterest-palabra-central.md) | https://pin.it/64SuXO1ve | 2020-08-06 | 2026-12-22 | palabra central sobre rojo, morado y amarillo |
| 5 | Blinque | After Effects, Premier Pro Motion Graphics Templates | [REF-MOT-020](../references/REF-MOT-020-tiktok-cinta-contorno.md) | https://pin.it/2TiJ1Xkym | 2022-01-07 | 2026-12-22 | negro y blanco alternos, 0–4 s |
| 6 | AMR MOSAD | [REF-MOT-021](../references/REF-MOT-021-ult-tres-tarjetas.md) | https://pin.it/6rLbJiZOJ | 2026-11-11 | 2026-12-22 | tres tarjetas de 2.0 s |

## Transferencia
- **Núcleo transferible:** el mecanismo y sus tiempos.
- **Envoltura propietaria:** plantillas, metraje, logotipos y música de cada fuente.
- **Qué se sustituye por marca:** color, tipografía, textos y sonido, según `BRAND_DNA.md`.
- **Modos de fallo:** cambiar fondo, texto y posición a la vez; destellos por encima de 3 por segundo.
- **Riesgo de saturación:** medio (juicio del analista, 2026-12-22).

## Historial
| Fecha | Cambio | Agente |
|---|---|---|
| 2026-12-22 | creado como candidato con 6 casos | visual-trend-architect |
