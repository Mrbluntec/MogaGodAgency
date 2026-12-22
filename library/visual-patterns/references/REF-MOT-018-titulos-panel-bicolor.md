---
id: REF-MOT-018
name: Títulos en panel con color según el fondo
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/4dz5pQQex
canonical_url: https://www.pinterest.com/pin/435441857725285902/
pinner: "sin dato"
pin_date: 2020-05-18
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-018 · Títulos en panel con color según el fondo

## Qué es
Cinco rótulos sobre metraje de DJ. El panel rojo entra y el titular cambia de color, o deja ver el vídeo, donde lo pisa.

**Usar cuando:** Rótulos de evento, lower third grande, promo de local.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 29.97 fps |
| duración | 22.62 s |
| cambios bruscos detectados | 1 (3/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 9 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#1F1D21` 37% · `#514848` 26% · `#81807E` 15% · `#EA1E45` 14% |
| contraste texto/fondo | 16.7:1 (`#FFFFFF` sobre `#1F1D21`) |
| tipografía | Geométrica black, en cursiva y recta. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Panel inclinado unos 8°** con el titular apoyado sobre su borde.
2. **Texto que cambia en el límite del panel (8.7–14 s):** blanco fuera, oscuro o calado dentro.
3. **Entrada y salida lateral en bloque (3.15–3.6 s):** todo sigue el mismo eje inclinado.
4. **Tres niveles:** etiqueta fina, primera línea y segunda línea desplazada.
5. Permanencia de unos 2.5 s por rótulo.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Doble copia del titular con Track Matte del panel (Alpha e Inverted).
- Calado: Silhouette Alpha o Track Matte invertido sobre el panel.
- Todo emparentado a un nulo rotado -8°; se anima la X local del nulo para respetar el eje.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Calado sobre vídeo claro: se pierde la palabra.
- **Patrones relacionados:** ninguno todavía
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-018.jpg)
