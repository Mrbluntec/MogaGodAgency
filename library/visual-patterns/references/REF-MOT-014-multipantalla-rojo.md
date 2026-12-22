---
id: REF-MOT-014
name: Multipantalla con filtro rojo y barrido de tono en letras
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/4iR8oYzR3
canonical_url: https://www.pinterest.com/pin/810999845416234846/
pinner: "EdgarAFMedia"
pin_date: 2023-02-02
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-014 · Multipantalla con filtro rojo y barrido de tono en letras

## Qué es
Opener de retícula: los paneles crecen, empujan a los vecinos y se tiñen de rojo. El texto se ilumina letra a letra.

**Usar cuando:** Turismo, estilo de vida, resumen de evento.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 29.97 fps |
| duración | 36.34 s |
| cambios bruscos detectados | 1 (2/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 10 % |
| tempo | 129 BPM (autocorrelación 0.59; sin comprobar a oído) |
| paleta dominante (k-means) | `#221B19` 25% · `#5D5548` 21% · `#9F8766` 21% · `#8B1605` 20% |
| contraste texto/fondo | 7.2:1 (`#E4E0D8` sobre `#8B1605`) |
| tipografía | Neogrotesca bold, caja alta y baja. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Paneles que se empujan:** separación estrecha y uniforme entre ellos.
2. **Texto que cruza de oscuro a claro por letra (4.2, 6.7, 10.3 s):** orden desigual.
3. **Filtro rojo que activa o desactiva paneles.**
4. **Retícula 3×3 con una palabra por celda (10.3–11.5 s).**
5. **Titular a caballo entre dos paneles (16.4–18.8 s).**

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Retícula: controlador nulo con sliders de columnas; tamaño y posición por expresión, separación única.
- Barrido de tono: Animator con Fill Color (o Brightness) + Opacity, Randomize Order, 10–14 f.
- Filtro: sólido rojo en Multiply con Opacity 0→100 en 6 f, desfase por panel.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Paneles moviéndose con párrafo dentro: nadie lo lee.
- **Patrones relacionados:** [PAT-MOT-007](../patterns/PAT-MOT-007-reticula-multipantalla.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-014.jpg)
