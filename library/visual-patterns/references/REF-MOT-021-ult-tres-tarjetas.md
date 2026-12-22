---
id: REF-MOT-021
name: Tres tarjetas planas con rebote por línea
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/6rLbJiZOJ
canonical_url: https://www.pinterest.com/pin/270990102575253296/
pinner: "AMR MOSAD"
pin_date: 2026-11-11
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-021 · Tres tarjetas planas con rebote por línea

## Qué es
Anuncio de 6 s y tres tarjetas: "Don't watch this." / "Seriously." / "Still here?". La más austera del lote y la mejor resuelta en guion.

**Usar cuando:** Anuncio de 6 s, historia, teaser.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 9:16 · 720×1280 · 30.0 fps |
| duración | 6.03 s |
| cambios bruscos detectados | 2 (20/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 53 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#04452D` 38% · `#EBFCF3` 32% · `#F26CF2` 28% · `#878F9B` 0% |
| contraste texto/fondo | 4.3:1 (`#04452D` sobre `#F26CF2`) · **por debajo de AA 4.5:1** |
| tipografía | Condensada black en caja alta. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Entrada por línea con máscara y desenfoque (0–0.24 s):** sube, se pasa unos píxeles y baja a su sitio (~0.48 s).
2. **Reposo de ~1.2 s.**
3. **Salida simétrica:** pequeña subida y caída tras la misma máscara mientras el fondo funde.
4. **Ciclo exacto de 2.0 s por tarjeta.**
5. **Logo inmóvil arriba a la izquierda:** sólo cambia de color.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Por línea: Position Y 100 %→-6 %→0 en 0/7/14 f a 30 fps, desfase 1–2 f, Motion Blur 180°.
- Máscara: Track Matte por línea.
- Paleta: tres pares fondo/texto; el logo toma el acento de la tarjeta.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Alargar los textos: el recurso vive de tres palabras.
- **Patrones relacionados:** [PAT-MOT-003](../patterns/PAT-MOT-003-golpe-de-fondo.md), [PAT-MOT-004](../patterns/PAT-MOT-004-revelado-por-mascara.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-021.jpg)
