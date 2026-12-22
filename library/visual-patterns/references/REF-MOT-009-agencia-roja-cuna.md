---
id: REF-MOT-009
name: Reel de agencia con cuñas diagonales y rodillo
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/7g8rsQl2K
canonical_url: https://www.pinterest.com/pin/994451161490823744/
pinner: "Saifee Creations"
pin_date: 2026-07-03
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-009 · Reel de agencia con cuñas diagonales y rodillo

## Qué es
Presentación vertical de agencia en rojo, blanco y negro. Cada idea tiene su mecanismo y las cuñas diagonales las cosen.

**Usar cuando:** Presentación de empresa, credenciales, reel corporativo vertical.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 9:16 · 720×1280 · 29.97 fps |
| duración | 22.96 s |
| cambios bruscos detectados | 13 (34/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 37 % |
| tempo | 120 BPM (autocorrelación 0.68; sin comprobar a oído) |
| paleta dominante (k-means) | `#BE0612` 35% · `#FBFAFA` 31% · `#020102` 26% · `#3EB49C` 5% |
| contraste texto/fondo | 6.3:1 (`#FBFAFA` sobre `#BE0612`) |
| tipografía | Geométrica redondeada en caja baja. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Cámara que se aleja (0–0.9 s):** arranca dentro de una letra y retrocede con desenfoque hasta leer "your creative…".
2. **Cuña diagonal (≈3.5, 6.5, 8.8 s):** el borde se abre desde una esquina como una aguja.
3. **Rodillo (4.3–5.2 s):** "saifee / creations" gira en una ventana y frena en su sitio.
4. **Mosaico de palabras (9.6–11.9 s):** filas que entran una tras otra con desenfoque horizontal, con una palabra de color en cada una.
5. **Fondos por servicio (13.4–14.2 s)** y **contador 7+ → 15+ con texto vertical en desplazamiento (15.7–17.2 s)**.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Alejamiento: texto en precomposición vectorial, Scale 1400→100 % con curva exponencial, Motion Blur 270°.
- Rodillo: dos líneas repetidas (Motion Tile vertical), Offset con frenada larga, ventana con máscara.
- Contador: `Math.round(linear(time, t0, t1, 7, 15)) + "+"` en Source Text.
- Cuña: máscara triangular con un vértice fijo en la esquina, 10 f.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Una transición distinta por escena sin un elemento común.
- **Patrones relacionados:** [PAT-MOT-002](../patterns/PAT-MOT-002-eco-apilado.md), [PAT-MOT-003](../patterns/PAT-MOT-003-golpe-de-fondo.md), [PAT-MOT-004](../patterns/PAT-MOT-004-revelado-por-mascara.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-009.jpg)
