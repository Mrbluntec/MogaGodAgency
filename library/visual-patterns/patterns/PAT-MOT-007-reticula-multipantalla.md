---
id: PAT-MOT-007
name: Retícula multipantalla con palabra
domain: MOT
status: candidato
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
archetypes: [Explorador, Creador, Héroe]
cost_tier: medio
tags: [kinetic-type, after-effects, texto-cinetico]
---

# PAT-MOT-007 · Retícula multipantalla con palabra

## Qué es
El cuadro se divide en paneles que se mueven o cambian de tono, y la palabra vive en una celda o cruza varias.

## Huella formal
Rangos de trabajo: estimados a partir de los casos de abajo, a ojo sobre fotogramas.

| Atributo | Valor |
|---|---|
| paneles | 2–9 |
| separación | constante |
| palabra | 1 |
| tono | un color de filtro |

## Mecanismo
Lectura del analista, no dato medido.
- **Insight:** Muchas pruebas a la vez parecen más que una detrás de otra.
- **Figura retórica:** Sinécdoque
- **Palanca psicológica:** Prueba social

## Receta After Effects
Reconstrucción propuesta. **Las expresiones no se han ejecutado todavía en After Effects**: probarlas en una composición vacía antes de producción.

1. Nulo `CTRL` con sliders `Columna` (posición de la división) y `Separación`.
2. Panel izquierdo, `Size` del rectángulo:
```js
var x = thisComp.layer("CTRL").effect("Columna")("Slider");
var g = thisComp.layer("CTRL").effect("Separación")("Slider");
[x - g / 2, thisComp.height];
```
   El derecho usa `[thisComp.width - x - g / 2, thisComp.height]`. Centrar cada uno en su mitad con la misma cuenta.
3. Metraje con Track Matte de su panel; `Scale` 110 → 100 % mientras el panel crece.
4. Animar sólo `Columna`: los paneles se empujan solos.
5. Palabra por encima de la división, con aparición de tono por letra (Randomize Order).

## Evidencia
"Autor" es la cuenta que publicó el pin; no siempre es quien creó la pieza.

| # | Autor del pin | Ficha | URL | Fecha del pin | Capturado | Qué se observó |
|---|---|---|---|---|---|---|
| 1 | Talent Touch | [REF-MOT-012](../references/REF-MOT-012-glitch-magenta-megaletra.md) | https://pin.it/2aQlY64w0 | 2026-12-16 | 2026-12-22 | 3×3 en 10.8, 34.2 y 37.5 s |
| 2 | EdgarAFMedia | [REF-MOT-014](../references/REF-MOT-014-multipantalla-rojo.md) | https://pin.it/4iR8oYzR3 | 2023-02-02 | 2026-12-22 | paneles que se empujan y 3×3 con palabras, 10.3 s |
| 3 | Lubov | [REF-MOT-015](../references/REF-MOT-015-deporte-bloques-glitch.md) | https://pin.it/3lRi4EcDG | 2021-09-10 | 2026-12-22 | cuatro ventanas con filtro rojo, 3.8 s |
| 4 | Footage Videos Earth | [REF-MOT-016](../references/REF-MOT-016-stomp-contorno-relleno.md) | https://pin.it/1tQTnmoW4 | 2022-09-02 | 2026-12-22 | 2×2 en 20.2 s |

## Transferencia
- **Núcleo transferible:** el mecanismo y sus tiempos.
- **Envoltura propietaria:** plantillas, metraje, logotipos y música de cada fuente.
- **Qué se sustituye por marca:** color, tipografía, textos y sonido, según `BRAND_DNA.md`.
- **Modos de fallo:** más de una palabra por celda en móvil; en 9:16 no pasar de 2×3.
- **Riesgo de saturación:** medio (juicio del analista, 2026-12-22).

## Historial
| Fecha | Cambio | Agente |
|---|---|---|
| 2026-12-22 | creado como candidato con 4 casos | visual-trend-architect |
