---
id: REF-MOT-002
name: Muestrario de lockups, cintas y transición de cuadrados
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/jVyd77ADS
canonical_url: https://www.pinterest.com/pin/719027896792239420/
pinner: "ProgressOne | Top Freelance services"
pin_date: 2024-10-18
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-002 · Muestrario de lockups, cintas y transición de cuadrados

## Qué es
Carrete de vendedor con unos ocho estilos de texto cinético seguidos. Vale como catálogo de recursos, no como pieza única.

**Usar cuando:** Promos con varios mensajes seguidos y sin metraje.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 736×414 · 29.97 fps |
| duración | 63.7 s |
| cambios bruscos detectados | 19 (18/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 30 % |
| tempo | 140 BPM (autocorrelación 0.58; sin comprobar a oído) |
| paleta dominante (k-means) | `#57629A` 29% · `#344C60` 25% · `#F8F9F9` 22% · `#191A27` 19% |
| contraste texto/fondo | 8.5:1 (`#F8F9F9` sobre `#344C60`) |
| tipografía | Geométrica ultra bold, slab bold, condensada y script, según el estilo. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Lockup que se apila (9.0–9.7 s):** HELLO / EVERYBODY / WHAT'S / UP entran cada ~0.2 s; el bloque sube y se encoge para hacer sitio a la línea nueva, y UP entra a escala muy superior.
2. **Pivote 90° (≈5 s):** el bloque anterior queda en vertical a la izquierda del nuevo.
3. **Letras gigantes + cintas (22.2–22.7 s):** cada letra llega enorme desde la derecha y encaja en ~0.1 s; una cinta la rodea y el fondo entra en escalones.
4. **Cuadrados concéntricos girando (30.5–30.7 s):** tapan el encuadre desde los bordes hacia el centro.
5. **Neón manuscrito (≈37–39 s)** y **slab con sombra larga sobre patrón (≈45–58 s)**.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Lockup: cada línea en su capa, emparentada a un nulo; clave de posición y escala del nulo en cada entrada (6 f, Easy Ease 80 %).
- Cintas: Shape Layer con trazo grueso, Trim Paths (Start y End desfasados 6–8 f) y copia oscura detrás para el reverso.
- Neón: texto a trazo, Trim Paths y dos Glow (radio 15 y 60).

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Mezclar los ocho estilos en una sola marca: elegir uno.
- **Patrones relacionados:** [PAT-MOT-001](../patterns/PAT-MOT-001-bloque-pivote-90.md), [PAT-MOT-006](../patterns/PAT-MOT-006-barrido-concentrico.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-002.jpg)
