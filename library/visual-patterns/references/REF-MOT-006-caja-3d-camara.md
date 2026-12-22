---
id: REF-MOT-006
name: Tipografía plegada en 3D con cámara
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/3AZKLQBCj
canonical_url: https://www.pinterest.com/pin/1102607921264626049/
pinner: "Siuu Motion Studio"
pin_date: 2024-10-11
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-006 · Tipografía plegada en 3D con cámara

## Qué es
La frase se construye como las caras de una caja: cada palabra se pliega 90° respecto a la anterior y la cámara la persigue. Dura 161.9 s y el ritmo es de escena y negro.

**Usar cuando:** Manifiestos, lanzamientos, letras de canción.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 736×448 · 30.0 fps |
| duración | 161.87 s |
| cambios bruscos detectados | 1 (0/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 31 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#000000` 83% · `#FBFBFB` 13% · `#B6A081` 1% · `#4B4A4A` 1% |
| contraste texto/fondo | 20.3:1 (`#FBFBFB` sobre `#000000`) |
| tipografía | Condensada bold en caja alta (aspecto tipo Bebas Neue). Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Pliegue (16.8–17.3 s):** la cara con AND EVERY se tumba y WORD aparece en la cara perpendicular en ~0.45 s.
2. **Cámara muy cerca y angular:** la perspectiva deforma las letras y las recorta con el cuadro.
3. **Retirada final:** la cámara se aleja y enseña el bloque completo antes del negro.
4. **Un color por escena:** azul, amarillo o naranja en una sola palabra.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Capas de texto 3D con Anchor Point en la arista común; cada bisagra es un nulo 3D con Orientation 0→90°.
- Cámara de 15–24 mm emparentada a un nulo; claves de Position y Orientation de 14 f, Easy Ease 85/85, y deriva lenta entre golpes.
- Motion Blur 180°. Texto siempre vectorial (Continuously Rasterize) porque la cámara se acerca mucho.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Mover cámara y plegar a la vez sin una pausa de lectura ≥ 0.5 s.
- **Patrones relacionados:** [PAT-MOT-001](../patterns/PAT-MOT-001-bloque-pivote-90.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-006.jpg)
