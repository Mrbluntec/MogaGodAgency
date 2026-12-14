---
id: REF-MOT-001
name: Tipografía cinética en cadena de rotaciones 90° (L-Lockup)
domain: MOT
status: observacion
confidence: media
first_seen: 2026-12-07
last_verified: 2026-12-07
life_expectancy_months: indeterminado
archetypes: [Creador, Rebelde, Sabio, Héroe]
cost_tier: bajo
source_url: https://pin.it/1Z7UT2RO6
canonical_url: https://www.pinterest.com/pin/704109723012752151/
---

# REF-MOT-001 · Tipografía cinética en cadena de rotaciones 90° (L-Lockup)

## Qué es
Animación tipográfica promocional de alto ritmo donde cada bloque de texto entra por carácter/palabra y luego rota `-90°` para convertirse en el pilar vertical izquierdo que enmarca el siguiente bloque, conectando escenas mediante motion blur agresivo, zoom-out de profundidad y micro-bursts geométricos.

## Huella formal (medida sobre el video original)
| Atributo | Valor | Tolerancia |
|---|---|---|
| resolución / relación de aspecto | 16:9 (960×540 origen → 1920×1080 producción) | adaptable a 9:16 |
| tasa de cuadros | 59.94 fps (producción: 60 fps) | 30–60 fps |
| duración total | 40.59 s (38 s activos + 2.5 s salida) | 15–45 s |
| duración media por escena | 4.2 s (9 escenas) | ±1.5 s |
| familia de easing dominante | `easeOut` / `backOut` (entradas secas) + `easeInOut` (rotaciones de cámara/null) | — |
| motion blur | Activado (`shutter_angle: 180°`) en whip-pans, giros y entradas | obligatorio |
| color de fondo | `#213941` (petróleo pizarra oscuro) | sustituible por marca |
| color tipográfico primario | `#FFFFFF` (contraste 12.6:1 sobre `#213941`, AAA) | mínimo AA 4.5:1 |
| color de acento principal | `#70DCE5` (cian eléctrico, contraste 8.8:1 sobre `#213941`, AAA) | sustituible por marca |
| color de micro-acento (destellos) | `#F5C73B` (amarillo cálido) | opcional |
| familias tipográficas | 4 roles: Sans Geométrica Bold (`Avenir Next`), Condensada Alta (`Bebas Neue`), Script de acento (`Brush Script MT`), Slab Serif Bold (`American Typewriter`) | 2–4 familias |
| espacio negativo | ~60–70% del encuadre (foco central limpio) | ±10% |

## Gramática de movimiento (los 5 recursos clave)
1. **L-Lockup con rotación `-90°` (Null Parent)**: Un bloque horizontal de 3–4 líneas se construye con stagger rápido (`0.03s–0.05s` por carácter/palabra). Al completarse, un `Null` padre rota `-90°` y se desplaza a la izquierda (`x: -0.22`) para dejar el cuadrante derecho libre al siguiente bloque. Puede encadenarse dos veces (`0° → -90° → -180°`).
2. **Escala de profundidad (Z-Push / Stack)**: El bloque anterior se encoge (`scale: 1.0 → 0.55`) y sube a la esquina superior izquierda mientras el CTA principal entra en tamaño gigante abajo a la derecha.
3. **Transición de wipe circular lleno**: Un sólido circular del color de acento (`#70DCE5`) escala de `0.05 → 3.5` cubriendo el 100% del cuadro durante `0.45s` y se contrae para revelar la marca limpia en el centro.
4. **Inclinación tipográfica + línea divisoria**: Bloque en Slab Serif entra con golpe de escala, se inclina `-12°` y es subrayado por una barra fina del color de acento.
5. **Apertura por chevrons / X-split**: Dos líneas diagonales en `X` se abren horizontalmente como paréntesis (`<<< TEXTO >>>`) revelando el cierre de marca, y rematan con un anillo radial de destellos.

## Estructura temporal de referencia (9 escenas)
| Escena | Tiempo | Texto / Contenido | Recurso de movimiento |
|---|---|---|---|
| 1 | `0.0–2.5s` | `YOUR` / `SALE` / `NOT BIG` (cian) / `ENOUGH` + `?` (contorno cian) | Stagger rápido por carácter/palabra (`pop` / `drop`) |
| 2 | `2.5–5.5s` | Bloque 1 gira `-90°` izquierda · `NEED` / `KINETIC` (cian) / `TYPOGRAPHY` + círculo hueco cian | Null parent `-90°` + whip-pan salida izquierda |
| 3 | `5.5–11.8s` | `we want TO CHANGE the world` → gira `-90°` → `WE WANT TO` → gira `-90°` → `CHANGE YOUR WORLD` | Doble rotación encadenada `-90°` + micro-bursts |
| 4 | `12.0–15.8s` | `THE BEST PLACE` + `TO` gigante + `promote` (script cian) + `YOUR PRODUCT` | Bloque editorial condensado + contraste script |
| 5 | `15.8–21.5s` | Wipe círculo cian → `COMPANY` → `NAME HERE` (cian) + `YOURSITE.COM` → anillo radial | Transición circular de pantalla completa + revelación limpia |
| 6 | `21.5–26.8s` | `THE BEST SOLUTION for your BUSINESS` → encoge arriba-izq → `CONTACT US TODAY!` (cian) | Z-Push / jerarquía por escala |
| 7 | `26.8–30.5s` | `KINETIC TYPO TO PROMOTE` (thin) + `YOUR SERVICES` (bold cian) | Contraste de peso tipográfico + slide/pop |
| 8 | `30.5–33.8s` | `THANKS` (cian) / `FOR WATCHING` (slab serif) + barra cian | Zoom golpe + tilt `-12°` |
| 9 | `33.8–38.0s` | `X` cian → abre en chevrons → `EXCLUSIVELY ON FIVERR` → burst radial → salida limpia | Apertura simétrica por chevrons |

## Receta técnica en Deathcore Studio (`mogavideoedit`)
- **Secuencia**: `1920×1080`, `60 fps`, `motion_blur: true`, `shutter_angle: 180`.
- **Fondo**: `add_solid` color `#213941` en `V1` cubriendo toda la duración.
- **Grupos rotacionales**: crear `add_null_3d` por escena, emparentar los títulos con `set_parent`, activar `motion_blur: true` en cada capa con `set_transform`, y animar `rotation`, `x`, `y`, `scale` del Null con `set_keyframes` (`ease: "easeInOut"` / `"easeOut"`).
- **Entradas de texto**: `set_title_style` con `animation: { preset: "pop" | "drop" | "slide" | "rise", by: "character" | "word", duration: 0.18, delay: 0.03 }`.
- **Gráficos de acento**: `add_solid` con `shape: { kind: "ellipse" | "rectangle" | "star", ... }` animados con `set_keyframes` en `scale`, `rotation`, `opacity`.

## Transferencia a clientes
- **Núcleo transferible:** La arquitectura de rotaciones `-90°` (L-lockup), el ritmo de 3–5 s por bloque, el contraste de pesos tipográficos y los micro-bursts geométricos funcionan en cualquier marca SaaS, agencia, fintech o promo de producto.
- **Envoltura propietaria:** Los textos genéricos de Fiverr y la pista dubstep con marca de agua "AudioJungle".
- **Qué se sustituye por marca:** Fondo (`#213941`), color de acento (`#70DCE5`), tipografías del `BRAND_DNA.md` y música con licencia.
- **Modos de fallo:** (1) Rotar sin motion blur se ve robótico; (2) usar más de 4–5 palabras por bloque destruye la legibilidad; (3) no alinear la caja tipográfica antes de rotar genera huecos asimétricos; (4) tiempos > 0.35s en las rotaciones vuelven lento el ritmo.
- **Riesgo de saturación:** Medio — estilo clásico de promos corporativas/motion graphics; se mantiene vigente si se moderniza la tipografía y el diseño sonoro.

## Evidencia
| # | Marca | Pieza | URL | Publicado | Capturado | Qué se midió |
|---|---|---|---|---|---|---|
| 1 | Fiverr (promo genérico) | Kinetic Typography Promo (40.59s) | https://pin.it/1Z7UT2RO6 | — | 2026-12-07 | Paleta `#213941`/`#FFFFFF`/`#70DCE5`, 59.94fps, 9 escenas, 4 roles tipográficos, rotaciones `-90°` con motion blur. |

## Historial
| Fecha | Cambio | Agente |
|---|---|---|
| 2026-12-07 | Creada ficha de referencia y registrada observación inicial en `observations.md` | motion-vfx-master |
