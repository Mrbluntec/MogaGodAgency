---
id: REF-MOT-008
name: Anuncio 9:16 con trazo guía y titular por máscara
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/2dbml9i45
canonical_url: https://www.pinterest.com/pin/101894010309379067/
pinner: "Skillshare"
pin_date: 2021-09-15
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-008 · Anuncio 9:16 con trazo guía y titular por máscara

## Qué es
Anuncio vertical de 10 s de Skillshare. Un trazo verde continuo lleva la mirada del logo al metraje y luego a la oferta.

**Usar cuando:** Anuncio de rendimiento vertical, suscripción, curso, app.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 9:16 · 1080×1920 · 29.97 fps |
| duración | 10.01 s |
| cambios bruscos detectados | 1 (6/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 51 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#0E292E` 59% · `#67594F` 16% · `#3E1FCC` 12% · `#CFD1CC` 8% |
| contraste texto/fondo | 13.5:1 (`#FFFFFF` sobre `#01343A`) |
| tipografía | Geométrica bold en caja baja (tipografía de marca). Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Trazo guía (0.5–1.2 s y 5.8–6.5 s):** sale del logo, arrastra el cambio de plano y desaparece.
2. **Línea por máscara (3.10–3.25 s):** el texto anterior sale hacia arriba mientras entra el nuevo, en ~0.1 s.
3. **Lista que acumula (3.2–5.5 s):** storytelling → production → and more; la palabra nueva entra en verde y la anterior pasa a blanco.
4. **Cierre:** GET ONE MONTH FREE con FREE en verde, marco que se contrae y logo. La oferta queda ~2 s en pantalla.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Trazo: Shape con path curvo, Trim Paths Offset y End, Stroke 14 px, punta redonda, 20 f.
- Empuje de plano: el metraje nuevo entra por Position X y el trazo viaja con el borde.
- Lista: Fill Color animado por capa (acento→blanco en 4 f) al entrar la siguiente.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Que el trazo cruce el texto mientras se lee.
- **Patrones relacionados:** [PAT-MOT-004](../patterns/PAT-MOT-004-revelado-por-mascara.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-008.jpg)
