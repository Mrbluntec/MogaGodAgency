---
id: REF-MOT-020
name: Pack vertical con cintas, contorno y texto en recorrido
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/2TiJ1Xkym
canonical_url: https://www.pinterest.com/pin/10485011625242252/
pinner: "Blinque | After Effects, Premier Pro Motion Graphics Templates"
pin_date: 2022-01-07
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-020 · Pack vertical con cintas, contorno y texto en recorrido

## Qué es
Pieza 9:16 de plantillas para TikTok: palabras en blanco y negro alterno, cartel central y texto que corre por el marco.

**Usar cuando:** Reels, historias, promoción joven.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 9:16 · 1080×1920 · 25.0 fps |
| duración | 13.0 s |
| cambios bruscos detectados | 6 (28/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 12 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#151515` 69% · `#FAF9F9` 21% · `#ACA397` 4% · `#5E513A` 2% |
| contraste texto/fondo | 17.4:1 (`#FAF9F9` sobre `#151515`) |
| tipografía | Extra ancha black en caja alta. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Alternancia de fondo (0–4 s):** MOTION, DESIGN, BE LIKE, 3, 2, 1.
2. **Estela horizontal de letras (1.4–2.1 s):** la E se estira hasta el borde y se recoge al fijarse.
3. **Cintas en marquesina (4.6–8.0 s):** HYPE repetida en bandas verdes cruzadas.
4. **Eco en contorno bajo el titular** y contorno vertical gigante en el lateral.
5. **Texto por el perímetro (8.5–12.8 s)** de un rectángulo redondeado.
6. **Deformación de ancho por letra (10.6–12.8 s):** FEELINGS se estira por columnas.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Cinta: texto repetido en una línea; Position X con `loopOut("cycle")` y ancho de ciclo exacto; precomposición rotada ±8°.
- Perímetro: Path Options → máscara rectangular redondeada; First Margin con `time*120`.
- Estela: CC Repetile o un fragmento de 1 px escalado en X; retirar en 5 f.
- Ancho: eje Width de una fuente variable, o Animator Scale X por carácter.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Personaje con derechos: en la fuente aparece uno de Disney. No se copia.
- **Patrones relacionados:** [PAT-MOT-002](../patterns/PAT-MOT-002-eco-apilado.md), [PAT-MOT-003](../patterns/PAT-MOT-003-golpe-de-fondo.md), [PAT-MOT-005](../patterns/PAT-MOT-005-separacion-rgb.md), [PAT-MOT-008](../patterns/PAT-MOT-008-contorno-gigante.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-020.jpg)
