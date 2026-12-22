---
id: PAT-MOT-002
name: Palabra repetida en eco vertical
domain: MOT
status: candidato
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
archetypes: [Rebelde, Bufón, Creador]
cost_tier: bajo
tags: [kinetic-type, after-effects, texto-cinetico]
---

# PAT-MOT-002 · Palabra repetida en eco vertical

## Qué es
La palabra se multiplica en filas hacia arriba o abajo, en relleno o en contorno, y se convierte en textura.

## Huella formal
Rangos de trabajo: estimados a partir de los casos de abajo, a ojo sobre fotogramas.

| Atributo | Valor |
|---|---|
| copias | 2–9 |
| separación | 0.9–1.1 × alto de letra |
| desfase | 1–2 f por copia |
| palabras | 1, corta |

## Mecanismo
Lectura del analista, no dato medido.
- **Insight:** Lo que se repite se recuerda.
- **Figura retórica:** Hipérbole
- **Palanca psicológica:** Anclaje

## Receta After Effects
Reconstrucción propuesta. **Las expresiones no se han ejecutado todavía en After Effects**: probarlas en una composición vacía antes de producción.

1. Titular en la capa 1. Duplicar N veces por debajo, en contorno (Stroke 2 px, sin relleno).
2. Slider `Separación` (0 → 1) en un nulo `CTRL`.
3. En `Position` de cada copia (la copia inmediatamente inferior es la 1):
```js
var c = thisComp.layer("CTRL").effect("Separación")("Slider");
var titular = thisComp.layer("TITULAR");
var k = index - titular.index;           // 1, 2, 3…
var alto = titular.sourceRectAtTime(time, false).height * 1.05;
titular.transform.position + [0, k * alto * c];
```
4. `Opacity`: `100 / (index - thisComp.layer("TITULAR").index + 1)`.
5. Slider 0 → 1 en 10 f con frenada larga; al salir, 1 → 0 en 6 f.
6. Muro: Motion Tile en la precomposición, con el Offset en claves Hold al golpe.

## Evidencia
"Autor" es la cuenta que publicó el pin; no siempre es quien creó la pieza.

| # | Autor del pin | Ficha | URL | Fecha del pin | Capturado | Qué se observó |
|---|---|---|---|---|---|---|
| 1 | best graphic designs | [REF-MOT-007](../references/REF-MOT-007-stomp-tricolor-eco.md) | https://pin.it/WOJ1l53g3 | 2026-12-14 | 2026-12-22 | NEW y VIDEO en columna, 4.4–5.0 s |
| 2 | Saifee Creations | [REF-MOT-009](../references/REF-MOT-009-agencia-roja-cuna.md) | https://pin.it/7g8rsQl2K | 2026-07-03 | 2026-12-22 | rodillo de nombre 4.3–5.2 s |
| 3 | Lubov | [REF-MOT-015](../references/REF-MOT-015-deporte-bloques-glitch.md) | https://pin.it/3lRi4EcDG | 2021-09-10 | 2026-12-22 | INTRO en filas como muro 2.0–2.6 s |
| 4 | best graphic designs | [REF-MOT-017](../references/REF-MOT-017-musica-impreso-pelicula.md) | https://pin.it/5Jb9arpBh | 2026-12-16 | 2026-12-22 | FREE ×3 con altura decreciente, 9.5 s |
| 5 | Blinque | After Effects, Premier Pro Motion Graphics Templates | [REF-MOT-020](../references/REF-MOT-020-tiktok-cinta-contorno.md) | https://pin.it/2TiJ1Xkym | 2022-01-07 | 2026-12-22 | eco en contorno bajo RATION y FEELINGS |
| 6 | MotionLibrary.io | [REF-MOT-022](../references/REF-MOT-022-pack-nueve-titulos.md) | https://pin.it/2faFuisKO | 2026-12-04 | 2026-12-22 | ecos en contorno en varias celdas |

## Transferencia
- **Núcleo transferible:** el mecanismo y sus tiempos.
- **Envoltura propietaria:** plantillas, metraje, logotipos y música de cada fuente.
- **Qué se sustituye por marca:** color, tipografía, textos y sonido, según `BRAND_DNA.md`.
- **Modos de fallo:** palabras de más de ocho letras; ecos con el mismo peso que el titular.
- **Riesgo de saturación:** medio (juicio del analista, 2026-12-22).

## Historial
| Fecha | Cambio | Agente |
|---|---|---|
| 2026-12-22 | creado como candidato con 6 casos | visual-trend-architect |
