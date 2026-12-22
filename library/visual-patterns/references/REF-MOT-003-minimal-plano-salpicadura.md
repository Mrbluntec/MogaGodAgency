---
id: REF-MOT-003
name: Palabra plana con salpicadura líquida y fondo que cambia
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/4Ygrwh3I8
canonical_url: https://www.pinterest.com/pin/704109723021990973/
pinner: "Freelance Jobs Ideas At Home"
pin_date: 2024-01-21
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-003 · Palabra plana con salpicadura líquida y fondo que cambia

## Qué es
Frase comercial contada palabra a palabra sobre colores planos (azul, amarillo, negro), con una salpicadura vectorial como único adorno.

**Usar cuando:** Oferta corta, servicio, precio; marcas de color plano.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 736×414 · 29.97 fps |
| duración | 20.69 s |
| cambios bruscos detectados | 8 (23/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 53 % |
| tempo | 123 BPM (autocorrelación 0.58; sin comprobar a oído) |
| paleta dominante (k-means) | `#000000` 33% · `#0300F1` 22% · `#212121` 19% · `#F5DC0B` 19% |
| contraste texto/fondo | 9.2:1 (`#FFFFFF` sobre `#0300F1`) |
| tipografía | Geométrica ultra bold en caja alta (aspecto tipo Futura Extra Bold). Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Aparición por escala (0.07–0.14 s):** la palabra pasa de diminuta a tamaño final en unos 2–3 fotogramas.
2. **Salpicadura (0.14–0.49 s):** una gota blanca recorre la palabra de izquierda a derecha y deja gotas sueltas.
3. **Línea por máscara (1.05–1.19 s):** la segunda línea sube desde un borde invisible mientras la primera cede sitio.
4. **Cambio de color en corte seco:** azul → amarillo → negro acompaña cada idea.
5. **Contraste de tamaño (12.1 s):** "WITH AFFORDABLE" pequeño sobre "PRICE" enorme.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Aparición: Scale 0→108→100 en 0/3/6 f, Motion Blur activo.
- Línea: Track Matte con rectángulo; Position Y +120 %→0 en 6 f, Easy Ease con influencia de entrada 85 %.
- Salpicadura: Shape Layer con path animado a 12 fps (Posterize Time) o elemento líquido con licencia.
- Fondo: un sólido por idea, corte en la primera sílaba.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Salpicadura en todas las palabras: cansa. Una por frase.
- **Patrones relacionados:** [PAT-MOT-003](../patterns/PAT-MOT-003-golpe-de-fondo.md), [PAT-MOT-004](../patterns/PAT-MOT-004-revelado-por-mascara.md)
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-003.jpg)
