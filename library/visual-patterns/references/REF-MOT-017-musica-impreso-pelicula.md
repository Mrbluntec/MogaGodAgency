---
id: REF-MOT-017
name: Promo musical con textura impresa y tira de película
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/5Jb9arpBh
canonical_url: https://www.pinterest.com/pin/1016969159634539824/
pinner: "best graphic designs"
pin_date: 2026-12-16
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-017 · Promo musical con textura impresa y tira de película

## Qué es
Promo de músicos con papel, tinta y negativos. El naranja y el morado aparecen como fallo de registro.

**Usar cuando:** Festival, artista, cafetería, marca con oficio.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 30.0 fps |
| duración | 30.07 s |
| cambios bruscos detectados | 15 (30/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 21 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#1A1B23` 39% · `#DFDACB` 30% · `#443039` 19% · `#88786E` 6% |
| contraste texto/fondo | 12.3:1 (`#DFDACB` sobre `#1A1B23`) |
| tipografía | Condensada muy alta combinada con pixel-block black. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Letras que suben en ola (3.0–3.2 s):** PREMIUM y TEMPLATE entran con desfase por letra.
2. **Palabra apilada con altura decreciente (9.5 s):** FREE en tres filas cada vez más aplastadas.
3. **Tinta fuera de registro (2.5, 11.5 s):** copia naranja desplazada tras cada letra.
4. **Silueta plana que se vuelve foto (22.6–23.6 s).**
5. **Garabato rojo dibujado a mano (16.6–17.6 s).**
6. **Letras que bailan en dos filas (15.6 s).**

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Ola: Animator Position Y 300, Based On Characters, Ease High 100, 8 f, desfase 1.5 f.
- Registro: copia en Multiply, offset 6 px con `posterizeTime(8); wiggle(8,3)`.
- Altura decreciente: tres copias con Scale Y 100/55/40 y Anchor Point en el borde superior.
- Garabato: Pen + Trim Paths, 18 f, grosor variable (Taper).

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Textura encima del cuerpo pequeño.
- **Patrones relacionados:** [PAT-MOT-002](../patterns/PAT-MOT-002-eco-apilado.md), [PAT-MOT-007](../patterns/PAT-MOT-007-reticula-multipantalla.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-017.jpg)
