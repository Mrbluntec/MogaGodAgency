# Observations — capturas sueltas (estado `observacion`)

Registro append-only. Cada fila es una pieza vista y fichada. **No se propone a clientes nada que esté
aquí.** Al llegar a tres casos independientes con huella comparable, la observación se promueve a
patrón en `patterns/`.

| Fecha captura | Plataforma | Marca | Pieza / URL | Dominio | Qué llamó la atención | Agente |
|---|---|---|---|---|---|---|
| 2026-12-07 | Pinterest (Fiverr promo) | Fiverr (genérico) | [Pin 704109723012752151](https://pin.it/1Z7UT2RO6) (`https://www.pinterest.com/pin/704109723012752151/`) · Ficha técnica: [REF-MOT-001](references/REF-MOT-001-kinetic-typography-90deg.md) | `MOT` | Tipografía cinética 2D en cadena de rotaciones `-90°` con pivote en bloque (L-lockup), motion blur agresivo (180°), paleta bicromática de alto contraste (`#213941` fondo / `#FFFFFF` texto / `#70DCE5` acento cian / `#F5C73B` micro-destellos), 9 escenas en 40.59s a 59.94fps (~4.5s/escena), mezcla de sans geométrica, condensada alta, script de contraste y slab serif, más micro-bursts vectoriales (círculos huecos, anillos radiales, wipe circular y chevrons). | motion-vfx-master |

## Cómo se añade una fila

1. Fichar antes de juzgar: URL, fecha de publicación, fecha de captura, formato.
2. Medir lo que se pueda medir en ese material (segundos, cortes, HEX).
3. Si el material es una captura comprimida, se anota `material degradado` en la columna de notas.
4. Al tercer caso comparable, se crea el patrón con `_TEMPLATE.md` y se actualiza `INDEX.md`.
