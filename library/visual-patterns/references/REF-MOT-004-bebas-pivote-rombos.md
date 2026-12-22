---
id: REF-MOT-004
name: Condensada con pivotes de 90° y barrido de rombos
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/5tdcFskHC
canonical_url: https://www.pinterest.com/pin/134334001379506590/
pinner: "FivAffliate Hub"
pin_date: 2024-03-01
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-004 · Condensada con pivotes de 90° y barrido de rombos

## Qué es
Promo de un solo fondo violeta donde la frase se construye girando bloques y las ideas se separan con formas concéntricas.

**Usar cuando:** Explicador o promo sin imagen, tono cercano.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 736×414 · 30.0 fps |
| duración | 31.37 s |
| cambios bruscos detectados | 2 (4/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 29 % |
| tempo | 94 BPM (autocorrelación 0.58; sin comprobar a oído) |
| paleta dominante (k-means) | `#6C6BED` 85% · `#F5D24E` 6% · `#EFF1F6` 4% · `#000000` 3% |
| contraste texto/fondo | 3.7:1 (`#EFF1F6` sobre `#6C6BED`) · **por debajo de AA 4.5:1** |
| tipografía | Condensada alta en caja alta (aspecto tipo Bebas Neue). Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Pivotes encadenados (6.8–8.9 s):** WANNA gira a vertical, entra PROMOTE, vuelve a girar y ambos enmarcan el bloque siguiente.
2. **Rombos concéntricos (2.2–2.7 s):** crema, rojo y amarillo crecen desde el centro con desfase hasta llenar el cuadro.
3. **Círculos (4.7 s) y franjas diagonales (17.3 s):** misma transición con otra forma.
4. **Cilindro de texto (13–16 s):** un cursor arrastra una barra de scroll y las líneas ruedan comprimidas en el borde.
5. **Letras que caen con giro (24.6 s).**

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Pivote: nulo en la esquina del bloque, Rotation 0→-90° en 8–10 f, Motion Blur 180°.
- Rombos: un Shape con tres Rect rotados 45°, Size 0→2400 px, desfase 3 f; el último toma el color de fondo siguiente.
- Cilindro: líneas 3D emparentadas a un nulo con Rotation X, Anchor Point Z = radio, opacidad según ángulo.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Girar más de tres veces seguidas: se pierde el hilo de lectura.
- **Patrones relacionados:** [PAT-MOT-001](../patterns/PAT-MOT-001-bloque-pivote-90.md), [PAT-MOT-006](../patterns/PAT-MOT-006-barrido-concentrico.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-004.jpg)
