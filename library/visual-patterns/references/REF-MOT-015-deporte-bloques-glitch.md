---
id: REF-MOT-015
name: Intro deportiva con bloques y palabra repetida
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/3lRi4EcDG
canonical_url: https://www.pinterest.com/pin/750834569132796538/
pinner: "Lubov"
pin_date: 2021-09-10
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-015 · Intro deportiva con bloques y palabra repetida

## Qué es
Intro de boxeo en negro, blanco y rojo. La palabra es unas veces rótulo y otras muro gráfico detrás del vídeo.

**Usar cuando:** Deporte, gimnasio, evento de alta energía.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 30.0 fps |
| duración | 25.23 s |
| cambios bruscos detectados | 12 (29/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 8 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#11121B` 47% · `#3D404A` 21% · `#BB1933` 11% · `#87848C` 9% |
| contraste texto/fondo | 16.4:1 (`#EFF0F2` sobre `#11121B`) |
| tipografía | Condensada bold cuadrada con textura de desgaste. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Muro de palabra (2.0–2.6 s):** INTRO repetida en filas, con tramos en negativo, detrás de una ventana de vídeo.
2. **Bloques rectangulares** que desplazan trozos de imagen y sirven de transición.
3. **Rótulo pequeño y quieto** en los planos de acción.
4. **Palabra cortada en franjas (5.5 s)** que se recompone.
5. Movimiento muy alto: sólo un 8 % de fotogramas casi quietos.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Muro: precomposición con la palabra + Motion Tile (altura 300 %), Offset animado en Hold.
- Bloques: Displacement Map con un mapa de rectángulos grises animado en Hold cada 2 f.
- Desgaste: textura en Luma Matte.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Muro y rótulo con la misma palabra a la vez.
- **Patrones relacionados:** [PAT-MOT-002](../patterns/PAT-MOT-002-eco-apilado.md), [PAT-MOT-007](../patterns/PAT-MOT-007-reticula-multipantalla.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-015.jpg)
