---
id: REF-MOT-019
name: Opener de moda gris con cursiva amarilla
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/nIG0oTejv
canonical_url: https://www.pinterest.com/pin/295056213087157708/
pinner: "best graphic designs"
pin_date: 2019-06-24
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-019 · Opener de moda gris con cursiva amarilla

## Qué es
Metraje en gris y una única palabra amarilla por plano. El color hace todo el trabajo de jerarquía.

**Usar cuando:** Moda, retail, tráiler de colección.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 29.97 fps |
| duración | 35.0 s |
| cambios bruscos detectados | 25 (43/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 4 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#1C1C1B` 39% · `#51504F` 24% · `#858482` 23% · `#CCCBCB` 8% |
| contraste texto/fondo | 13.5:1 (`#EAED27` sobre `#1C1C1B`) |
| tipografía | Geométrica black en cursiva. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Aparición por letra con opacidad desigual (4.0–4.6 s)** y línea fina que la cruza.
2. **Fallo por bloques en el corte (12.3, 22.8, 27.4 s):** la imagen se rompe en franjas y se recompone.
3. **Barrido de panel amarillo (1.8 s).**
4. **Giro de cámara con desenfoque (11.1, 21.6 s):** letras enormes cruzan el cuadro.
5. **Eco en contorno tenue** alrededor de la palabra.
6. Casi nunca se detiene: 4 % de fotogramas quietos.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Metraje: Black & White + Curves; amarillo sólo en texto y paneles.
- Bloques: Displacement Map con franjas en Hold, 4–6 f alrededor del corte.
- Giro: cámara 3D con Rotation Z 0→-35° y Scale alta, 8 f, Motion Blur 270°.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Segundo color de acento: anula el sistema.
- **Patrones relacionados:** [PAT-MOT-005](../patterns/PAT-MOT-005-separacion-rgb.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-019.jpg)
