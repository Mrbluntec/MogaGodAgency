---
id: REF-MOT-005
name: Títulos monocromos con degradado por letra
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/3rZUo48Pi
canonical_url: https://www.pinterest.com/pin/810999845419409904/
pinner: "EdgarAFMedia"
pin_date: 2023-06-20
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-005 · Títulos monocromos con degradado por letra

## Qué es
Serie de títulos en blanco sobre negro. La luz la pone un degradado dentro de cada letra, que hace leer el solape como volumen.

**Usar cuando:** Citas, títulos de autor, moda, arquitectura.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 60.0 fps |
| duración | 20.02 s |
| cambios bruscos detectados | 2 (6/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 53 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#000000` 79% · `#FCFCFC` 15% · `#D0D0D0` 2% · `#ABABAB` 1% |
| contraste texto/fondo | 20.5:1 (`#FCFCFC` sobre `#000000`) |
| tipografía | Extra ancha black, condensada bold y slab, más una firma script. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Letras en orden aleatorio (0.2–1.0 s):** aparecen dispersas y se acercan a su sitio con opacidad creciente.
2. **Despliegue vertical→horizontal (2.3–3.7 s):** RESTORE nace apilada, se abre y termina en línea.
3. **Tracking negativo con sombra entre letras:** cada letra oscurece a la vecina.
4. **Caja que barre (6.1–6.8 s):** un rectángulo crece, cubre el ancho y al recogerse descubre tres líneas.
5. **Bloque inclinado con marco (9.0 y 16.4 s):** skew vertical y recuadro de línea fina.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Aleatorio: Text Animator con Position y Opacity, Range Selector → Advanced → Randomize Order: On, Shape: Ramp Up, Ease High 100.
- Degradado por letra: Create Shapes from Text, relleno en degradado por grupo, o Per-character 3D con una luz lateral.
- Caja: Shape con Size X animado y texto con Alpha Matte de la misma caja; crecer 24 f, recoger 18 f.
- Inclinación: efecto Transform, Skew -10 con Skew Axis 90, sobre precomposición.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Tracking tan cerrado que se empasta en móvil.
- **Patrones relacionados:** [PAT-MOT-004](../patterns/PAT-MOT-004-revelado-por-mascara.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-005.jpg)
