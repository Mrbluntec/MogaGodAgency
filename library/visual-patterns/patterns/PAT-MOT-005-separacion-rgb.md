---
id: PAT-MOT-005
name: Separación RGB sólo en entrada y salida
domain: MOT
status: candidato
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
archetypes: [Rebelde, Mago, Explorador]
cost_tier: bajo
tags: [kinetic-type, after-effects, texto-cinetico]
---

# PAT-MOT-005 · Separación RGB sólo en entrada y salida

## Qué es
Los canales de color se separan mientras la palabra se mueve y se juntan al detenerse.

## Huella formal
Rangos de trabajo: estimados a partir de los casos de abajo, a ojo sobre fotogramas.

| Atributo | Valor |
|---|---|
| desplazamiento | 4–40 px → 0 |
| duración | 3–8 f |
| estado en reposo | limpio |
| fondo | oscuro |

## Mecanismo
Lectura del analista, no dato medido.
- **Insight:** El error hace visible la velocidad.
- **Figura retórica:** Contraste
- **Palanca psicológica:** Novedad

## Receta After Effects
Reconstrucción propuesta. **Las expresiones no se han ejecutado todavía en After Effects**: probarlas en una composición vacía antes de producción.

1. Precomponer el titular blanco. Tres copias con **Shift Channels**, dejando sólo R, sólo G y sólo B; modo **Add**.
2. Slider `RGB` en `CTRL` (40 → 0 en 8 f).
3. `Position` de la copia R: `value + [thisComp.layer("CTRL").effect("RGB")("Slider"), 0]`; en B, con signo negativo; G no se mueve.
4. Fallo intermitente: `posterizeTime(12); wiggle(12, 6)` sólo durante 4 f y con claves de opacidad.
5. Sobre fondo claro no funciona en Add: aplicar la separación a la composición completa.

## Evidencia
"Autor" es la cuenta que publicó el pin; no siempre es quien creó la pieza.

| # | Autor del pin | Ficha | URL | Fecha del pin | Capturado | Qué se observó |
|---|---|---|---|---|---|---|
| 1 | Talent Touch | [REF-MOT-012](../references/REF-MOT-012-glitch-magenta-megaletra.md) | https://pin.it/2aQlY64w0 | 2026-12-16 | 2026-12-22 | bordes RGB en rótulos y megaletras |
| 2 | Footage Videos Earth | [REF-MOT-016](../references/REF-MOT-016-stomp-contorno-relleno.md) | https://pin.it/1tQTnmoW4 | 2022-09-02 | 2026-12-22 | STYLE curvada con aberración, 11.9 s |
| 3 | best graphic designs | [REF-MOT-019](../references/REF-MOT-019-opener-moda-amarillo.md) | https://pin.it/nIG0oTejv | 2019-06-24 | 2026-12-22 | bordes cian y rojo en el metraje, ≈4 s |
| 4 | Blinque | After Effects, Premier Pro Motion Graphics Templates | [REF-MOT-020](../references/REF-MOT-020-tiktok-cinta-contorno.md) | https://pin.it/2TiJ1Xkym | 2022-01-07 | 2026-12-22 | estela de BE LIKE, 1.4–2.1 s |
| 5 | MotionLibrary.io | [REF-MOT-022](../references/REF-MOT-022-pack-nueve-titulos.md) | https://pin.it/2faFuisKO | 2026-12-04 | 2026-12-22 | entradas de las nueve celdas; limpia en reposo |

## Transferencia
- **Núcleo transferible:** el mecanismo y sus tiempos.
- **Envoltura propietaria:** plantillas, metraje, logotipos y música de cada fuente.
- **Qué se sustituye por marca:** color, tipografía, textos y sonido, según `BRAND_DNA.md`.
- **Modos de fallo:** dejarla encendida todo el plano; usarla en cuerpo pequeño.
- **Riesgo de saturación:** alto (juicio del analista, 2026-12-22).

## Historial
| Fecha | Cambio | Agente |
|---|---|---|
| 2026-12-22 | creado como candidato con 5 casos | visual-trend-architect |
