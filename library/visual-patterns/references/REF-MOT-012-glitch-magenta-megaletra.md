---
id: REF-MOT-012
name: Opener magenta con glitch y letra que llena el cuadro
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/2aQlY64w0
canonical_url: https://www.pinterest.com/pin/1081215823068368341/
pinner: "Talent Touch"
pin_date: 2026-12-16
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-012 · Opener magenta con glitch y letra que llena el cuadro

## Qué es
Opener urbano en duotono magenta y morado. El texto salta entre tres tamaños: rótulo, media pantalla y letras que desbordan.

**Usar cuando:** Música, moda urbana, evento nocturno.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 29.97 fps |
| duración | 50.02 s |
| cambios bruscos detectados | 81 (97/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 24 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#1D1320` 35% · `#74155C` 22% · `#F5EFF8` 17% · `#E30478` 15% |
| contraste texto/fondo | 15.9:1 (`#F5EFF8` sobre `#1D1320`) |
| tipografía | Grotesca industrial bold en caja alta. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Salto de escala en corte (2.18–2.42 s):** EFFECTS pasa de rótulo a desbordar el cuadro en ~0.25 s.
2. **Contorno enorme en desplazamiento (12.5 y 29.2 s):** la persona queda visible a través.
3. **Separación RGB en los bordes** y retícula de puntos y cruces.
4. **Pantalla 3×3 (10.8, 34.2, 37.5 s)** con el rótulo en las celdas.
5. **Corte continuo:** 81 cambios bruscos detectados en 50 s, incluidos destellos.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Separación RGB: tres copias con Shift Channels (sólo R, G o B), modo Add, desplazadas 4–10 px con `wiggle(12,6)` durante 4 f.
- Megaletra: Scale 100→420 en claves Hold, 2–3 estados.
- Duotono: Tritone (sombra #1D1320, medio #74155C, luz #E30478).

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Destellos: no superar 3 por segundo; hay riesgo de fotosensibilidad.
- **Patrones relacionados:** [PAT-MOT-005](../patterns/PAT-MOT-005-separacion-rgb.md), [PAT-MOT-007](../patterns/PAT-MOT-007-reticula-multipantalla.md), [PAT-MOT-008](../patterns/PAT-MOT-008-contorno-gigante.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-012.jpg)
