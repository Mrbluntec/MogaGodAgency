---
id: REF-MOT-007
name: Stomp tricolor con palabra repetida
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/WOJ1l53g3
canonical_url: https://www.pinterest.com/pin/734157176821871293/
pinner: "best graphic designs"
pin_date: 2026-12-14
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-007 · Stomp tricolor con palabra repetida

## Qué es
Stomp de una o dos palabras por golpe con tres colores que rotan entre fondo y texto. Es la referencia más completa de recursos cortos de este lote.

**Usar cuando:** Stomp de lanzamiento, evento, campaña joven.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 30.0 fps |
| duración | 23.03 s |
| cambios bruscos detectados | 35 (91/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 36 % |
| tempo | 178 BPM (autocorrelación 0.6; sin comprobar a oído) |
| paleta dominante (k-means) | `#181416` 53% · `#E5DBDF` 28% · `#B41C2F` 17% · `#A18488` 0% |
| contraste texto/fondo | 13.5:1 (`#E5DBDF` sobre `#181416`) |
| tipografía | Condensada alta combinada con geométrica black. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Cambio de fondo por golpe:** negro, hueso y rojo se alternan; 35 cambios bruscos detectados en 23 s.
2. **Columna repetida (4.4–5.0 s):** NEW se multiplica hacia abajo y empuja a THIS IS fuera de cuadro.
3. **Caída por letra (14.14–14.42 s):** H, O y W caen con ~0.07 s de diferencia.
4. **Barrido con inversión de color (12.4–12.9 s):** el panel claro avanza y LET'S pasa de rojo a negro justo en el borde.
5. **Contorno como eco (11.9 y 16.5 s).**
6. **Textura de puntos desgastada en posiciones cambiantes.**

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Inversión: dos copias del texto, cada una con Track Matte del panel (Alpha y Alpha Inverted). Nunca Difference: descontrola el color de marca.
- Columna: Repeater sobre texto convertido a formas; animar Copies 1→9 y Position.
- Caída: Animator Position Y -600, Based On Characters, desfase 2 f, Ease Low 100.
- Textura: puntos en Luma Matte con Posterize Time a 8 fps.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Más de dos palabras por golpe.
- **Patrones relacionados:** [PAT-MOT-002](../patterns/PAT-MOT-002-eco-apilado.md), [PAT-MOT-003](../patterns/PAT-MOT-003-golpe-de-fondo.md), [PAT-MOT-004](../patterns/PAT-MOT-004-revelado-por-mascara.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-007.jpg)
