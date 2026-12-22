---
id: REF-MOT-013
name: Créditos de cine con tiras de vidrio diagonales
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
source_url: https://pin.it/4NoYghpNi
canonical_url: https://www.pinterest.com/pin/810999845414137833/
pinner: "EdgarAFMedia"
pin_date: 2022-11-08
tags: [kinetic-type, after-effects, texto-cinetico]
---

# REF-MOT-013 · Créditos de cine con tiras de vidrio diagonales

## Qué es
Secuencia de créditos tipo thriller en 2.35:1 aproximado. El archivo enseña la versión en blanco y negro y repite en color desde ≈82 s.

**Usar cuando:** Documental, thriller, presentación de equipo.

## Huella formal
| Atributo | Valor |
|---|---|
| formato medido | 16:9 · 1920×1080 · 30.0 fps |
| duración | 164.7 s |
| cambios bruscos detectados | 16 (6/min; incluye destellos y cambios de fondo, no ve transiciones continuas) |
| fotogramas casi quietos | 51 % |
| tempo | no fiable en la medición; no se declara |
| paleta dominante (k-means) | `#110F24` 63% · `#000001` 18% · `#3C343F` 10% · `#837572` 4% |
| contraste texto/fondo | 18.8:1 (`#FFFFFF` sobre `#110F24`) |
| tipografía | Grotesca bold pequeña con dos o tres cuerpos. Identificada por aspecto, sin confirmar |

## Gramática de movimiento
1. **Tiras diagonales que descubren el retrato:** cada banda desplaza la imagen un poco distinto.
2. **Texto pequeño y asimétrico:** cargo mínimo, nombre medio y apellido grande, escalonados.
3. **Desenfoque de entrada y salida (12.4 y 78.2 s)** en lugar de movimiento amplio.
4. **Barrido de tiras como transición (31.6, 34.3 s).**
5. Ritmo pausado: cerca de 2.8 s por nombre.

## Receta After Effects
Propuesta de reconstrucción: el proyecto original no se ha visto. Base 30 fps (f = fotograma).
- Tiras: 5–7 máscaras paralelas sobre copias del retrato con Position desfasada; borde claro de 1 px.
- Texto: Animator con Blur 20→0 y Opacity, Range Selector de 12–16 f.
- Deriva: Scale 100→104 lineal durante todo el plano. Única interpolación lineal admitida.

## Transferencia
- **Se sustituye por marca:** paleta, tipografía, textos, metraje y música.
- **No se copia:** plantilla, metraje, logotipos ni música de la fuente.
- **Modo de fallo:** Cuerpo mínimo ilegible en móvil: subirlo en 9:16.
- **Patrones relacionados:** ninguno todavía
- **Fotogramas (sólo en esta máquina):** [hoja de contacto](frames/REF-MOT-013.jpg)
