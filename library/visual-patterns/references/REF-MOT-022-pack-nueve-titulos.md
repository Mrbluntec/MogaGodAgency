---
id: REF-MOT-022
name: Pack de nueve títulos con eco y aberración
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/2faFuisKO
canonical_url: https://www.pinterest.com/pin/1102467183820222545/
pinner: "MotionLibrary.io"
pin_date: 2026-12-04
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-022 · Pack de nueve títulos con eco y aberración

## Qué es
Muestrario 3×3 en bucle de 10 s: nueve entradas distintas a la vez. Sin audio.

**Usar cuando:** Banco rápido de entradas para un titular.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 5:4 aprox. · 696×552 · 30.0 fps |
| duración | 10.0 s |
| cambios bruscos detectados | 0 (0/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 44 % |
| tempo | sin audio |
| paleta dominante (k-means) | `#000008` 88% · `#F4F5F6` 4% · `#302D3D` 2% · `#64675E` 2% |
| contraste texto/fondo | 19.2:1 (`#F4F5F6` sobre `#000008`) |
| tipografía | Condensada bold y geométrica black cursiva. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Ecos en contorno** arriba y abajo que se separan de la palabra (NEURO-Z, STRONG, HEXOGEN, FUKUSIMA).
2. **Separación RGB muy abierta** en entrada y salida; limpia en reposo.
3. **Palabra cambiante:** YOU CAN / SAY / SOMETHING / STRONG en la misma celda.
4. **Recorte circular** que revela NEXT GEN.
5. **Bloque inclinado de tres líneas.**
6. Dos pasadas: 0–5 s con color, 5–10 s en blanco.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Eco: 2–3 copias en contorno con Position Y ±n × alto de línea y Opacity decreciente; un slider de separación 0→1 en 10 f.
- Separación RGB: ver ficha REF-MOT-012; desplazamiento 40 px→0 en 8 f.
- Palabra cambiante: Source Text en Hold cada 6–8 f.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Usar varias a la vez en la misma pieza.
- **Patrones relacionados:** [PAT-MOT-002](../patterns/PAT-MOT-002-eco-apilado.md), [PAT-MOT-005](../patterns/PAT-MOT-005-separacion-rgb.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-022.jpg)
