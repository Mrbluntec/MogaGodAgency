---
id: PAT-MOT-008
name: Contorno gigante como segunda capa
domain: MOT
status: candidato
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
archetypes: [Creador, Rebelde, Amante]
cost_tier: bajo
tags: [kinetic-type, after-effects, texto-cinetico]
---

# PAT-MOT-008 · Contorno gigante como segunda capa

## Qué es
Una palabra en contorno, mayor que el cuadro, se desliza por detrás o por delante de la imagen sin taparla.

## Huella formal
Rangos de trabajo: estimados a partir de los casos de abajo, a ojo sobre fotogramas.

| Atributo | Valor |
|---|---|
| trazo | 1–3 px a 1080p |
| tamaño | 100–250 % del ancho |
| deriva | lenta y continua |
| relleno | ninguno |

## Mecanismo
Lectura del analista, no dato medido.
- **Insight:** La marca puede llenar la pantalla sin quitarle sitio al producto.
- **Figura retórica:** Hipérbole
- **Palanca psicológica:** Identidad aspiracional

## Receta After Effects
Reconstrucción propuesta. **Las expresiones no se han ejecutado todavía en After Effects**: probarlas en una composición vacía antes de producción.

1. Texto con Stroke 2 px y sin Fill; All Strokes Over All Fills. Rasterizado continuo activo.
2. `Position` X con deriva constante: `value + [-40 * time, 0]`. Es fondo: aquí sí vale lineal.
3. Detrás del sujeto: recorte con Roto Brush por encima del contorno.
4. Paso a relleno: copia rellena con Text Animator Opacity 0 y Range Selector `Start` 0 → 100 % en 10 f.

## Evidencia
"Autor" es la cuenta que publicó el pin; no siempre es quien creó la pieza.

| # | Autor del pin | Ficha | URL | Fecha del pin | Capturado | Qué se observó |
|---|---|---|---|---|---|---|
| 1 | Talent Touch | [REF-MOT-012](../references/REF-MOT-012-glitch-magenta-megaletra.md) | https://pin.it/2aQlY64w0 | 2026-12-16 | 2026-12-22 | contorno desbordado sobre la persona, 12.5 y 29.2 s |
| 2 | Footage Videos Earth | [REF-MOT-016](../references/REF-MOT-016-stomp-contorno-relleno.md) | https://pin.it/1tQTnmoW4 | 2022-09-02 | 2026-12-22 | N R Y a 14.0 s y PROGRESS a 25.4 s, con paso a relleno |
| 3 | Blinque | After Effects, Premier Pro Motion Graphics Templates | [REF-MOT-020](../references/REF-MOT-020-tiktok-cinta-contorno.md) | https://pin.it/2TiJ1Xkym | 2022-01-07 | 2026-12-22 | contorno vertical en el lateral, 4.6–8.0 s |
| — | VideoHive | [REF-MOT-011](../references/REF-MOT-011-opener-contorno-duotono.md) | https://pin.it/1158Uv49h | sin dato | 2026-12-22 | sólo imagen fija; no cuenta como caso |

## Transferencia
- **Núcleo transferible:** el mecanismo y sus tiempos.
- **Envoltura propietaria:** plantillas, metraje, logotipos y música de cada fuente.
- **Qué se sustituye por marca:** color, tipografía, textos y sonido, según `BRAND_DNA.md`.
- **Modos de fallo:** trazo de menos de 2 px en vertical comprimido; titular y contorno con el mismo contraste.
- **Riesgo de saturación:** medio (juicio del analista, 2026-12-22).

## Historial
| Fecha | Cambio | Agente |
|---|---|---|
| 2026-12-22 | creado como candidato con 3 casos | visual-trend-architect |
