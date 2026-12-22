---
id: REF-MOT-016
name: Stomp condensado de contorno a relleno
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/1tQTnmoW4
canonical_url: https://www.pinterest.com/pin/973340538190499214/
pinner: "Footage Videos Earth"
pin_date: 2022-09-02
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-016 · Stomp condensado de contorno a relleno

## Qué es
Opener de moda donde cada palabra nace en contorno y se rellena letra a letra con un color de paso.

**Usar cuando:** Moda, belleza, tecnología con estilo.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 29.97 fps |
| duración | 31.06 s |
| cambios bruscos detectados | 6 (12/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 19 % |
| tempo | 75 BPM (autocorrelación 0.6; sin comprobar a oído) |
| paleta dominante (k-means) | `#0E0D1B` 59% · `#A6877D` 13% · `#E4E2D5` 11% · `#6B282B` 9% |
| contraste texto/fondo | 14.8:1 (`#E4E2D5` sobre `#0E0D1B`) |
| tipografía | Ultra condensada black en caja alta. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Contorno → relleno (2.2–2.7 s):** RHYTHM aparece dibujada; el relleno avanza de izquierda a derecha con destello rojo y amarillo.
2. **Letras cortadas y recompuestas (6.7, 9.8 s).**
3. **Tracking abierto (14–15 s).**
4. **Curvatura con aberración (11.9 s).**
5. **Metraje en ventanas** que cruzan y tapan el texto.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Dos copias: contorno (Stroke 2 px, sin relleno) y relleno.
- Relleno: Animator Opacity 0 con Range Selector Start 0→100 % en 10 f; segundo Animator Fill Color acento con un selector 2 f más estrecho.
- Corte: dos mitades con máscara y Position Y opuesta, 6 f.
- Curvatura: CC Lens 60→0 en 5 f.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Contorno fino sobre foto con detalle: desaparece.
- **Patrones relacionados:** [PAT-MOT-005](../patterns/PAT-MOT-005-separacion-rgb.md), [PAT-MOT-007](../patterns/PAT-MOT-007-reticula-multipantalla.md), [PAT-MOT-008](../patterns/PAT-MOT-008-contorno-gigante.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-016.jpg)
