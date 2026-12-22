---
id: REF-MOT-010
name: Palabra central sincopada y titulares fijos sobre metraje
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/64SuXO1ve
canonical_url: https://www.pinterest.com/pin/517562182182619398/
pinner: "sin dato"
pin_date: 2020-08-06
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-010 · Palabra central sincopada y titulares fijos sobre metraje

## Qué es
Pieza de marca de Pinterest: palabras sueltas al centro sobre rojo, círculos que abren metraje y titulares grandes donde sólo cambia la última palabra.

**Usar cuando:** Película de marca, manifiesto, resumen de beneficios.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 640×368 · 24.0 fps |
| duración | 49.25 s |
| cambios bruscos detectados | 23 (28/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 56 % |
| tempo | 81 BPM (autocorrelación 0.67; sin comprobar a oído) |
| paleta dominante (k-means) | `#F3F3F2` 26% · `#AB001D` 25% · `#7E7889` 24% · `#31342A` 16% |
| contraste texto/fondo | 6.9:1 (`#F3F3F2` sobre `#AB001D`) |
| tipografía | Neogrotesca bold con tracking cerrado. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Una palabra por golpe, siempre en el mismo punto:** el ojo no busca.
2. **Letra gigante como ventana (2.5 s):** la cámara atraviesa la W y dentro aparece otro color.
3. **Círculo de marca que cede paso a la foto (9.0–12.3 s).**
4. **Titular fijo con última palabra variable (35.3–40.2 s):** "Inspire people to design / style / dance / discover", cada una con su plano.
5. **Retícula de imágenes que se aparta (23.8–28.8 s):** abre hueco para consider / possibilities.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Palabra central: una capa con Source Text en claves Hold; escala 104→100 en 4 f en cada cambio.
- Última palabra: el titular nunca se mueve; cambia sólo la capa inferior, a la vez que el corte.
- Retícula: posiciones emparentadas a un nulo; Scale por capa según distancia al centro.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Animar también la parte fija del titular: rompe el recurso.
- **Patrones relacionados:** [PAT-MOT-003](../patterns/PAT-MOT-003-golpe-de-fondo.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-010.jpg)
