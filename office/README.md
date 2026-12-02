# Oficina virtual — planta de los 20 departamentos

Interfaz isométrica de la agencia: **20 salas unidas alrededor de un hall central**, cada una con
el suelo, el mobiliario y la gente de su departamento, y estado en vivo por el bus.

## Vista oficial: `office/agency.html`

`agency.html` es **la vista oficial** de la agencia. Es la que abre `office/serve.sh` y
`office/tools/office-window.sh` (variable `VIEW`, sobreescribible con `OFFICE_VIEW`).

| Vista | Archivo | Estado |
|---|---|---|
| **Oficina de 20 salas (oficial)** | `agency.html` | Arte de Claude Office: suelos, mobiliario y personajes |
| Base Claude Office | `scene.html` | Vista anterior: la escena original como fondo |
| Isométrica + sprites propios | `isopixel.html` | Alternativa: geometría isométrica con muebles pixel |
| Isométrica vectorial | `preview.html` | Alternativa: salas de cristal y conductos, todo por código |
| Pixel top-down | `pixel.html` | Alternativa: sprites de Pixel Agents (MIT) |

`scene.html` e `isopixel.html` se conservan como alternativas; no se tocan.

## La planta: cruz, no anillo
Rejilla de **7 × 5 celdas** (6,2 × 5,2 unidades). El pasillo forma una **cruz**: la columna 3 y la
fila 2 son pasillo; la plaza central 3×3 (celdas 2-4 × 1-3) es el **núcleo** y coincide con el centro
geométrico de la isla (21,7 × 13). De la plaza salen los cuatro brazos.

- **20 salas**: 6 arriba, 4 + 4 en los laterales y 6 abajo, repartidas por orden de lectura.
- Doce salas dan al pasillo. Las ocho de las esquinas son **despachos cerrados**: se abren por una
  puerta interior hacia la sala vecina que sí llega al pasillo. El encadenamiento se resuelve por
  rondas, para que dos salas no se apunten mutuamente y queden sin ruta.
- La proyección es isométrica dimétrica 2:1 (`iso()`).

## La isla
Todo el edificio descansa sobre una isla con **canto oscuro** (`#4a3f35`), grosor visible (1 unidad)
y suelo de **arena** (`#e6d3ae`) con grano. El fondo es marfil cálido (`#f2ede3`) con viñeta suave.
Los muros perimetrales de los dos lados lejanos son opacos con ventanas; el interior son **mamparas de
cristal** (marco gris, montantes cada ~2 m, 1,62 m) con hueco de puerta donde el pasillo entra.

## Suelo: cómo se mapea la textura
Cada sala usa una textura de Claude Office (`assets/agents-office/floors/*-day-floor.png`, 512×384)
**mapped con una transformación afín 2D** sobre el paralelogramo isométrico de la sala:

- `drawFloor()` calcula `P00 = iso(x0,z0)`, `P10 = iso(x1,z0)` y el vértice de la arista `v`, y aplica
  `ctx.transform()` de modo que el rectángulo de textura caiga exactamente sobre el paralelogramo.
- El **espejo** invierte la arista `u` **y** la arista `v`: si sólo se invierte una, el cuadrilátero
  deja de ser paralelogramo y su cuarta esquina se sale de la sala (cuña fuera del perímetro).
- Se usan **sólo las tres texturas cálidas** (madera, damas, baldosa). La moqueta gris y el panel azul
  del set Claude Office convertían las salas en agujeros oscuros sobre la arena.
- Cada sala usa una **ventana de recorte** distinta (4 cuadrantes) y, en las de número par, el espejo.
- El **tinte de departamento** es un `multiply` del color del departamento al 8-12 %.

## Los rastros de neón
Cada departamento tiene una cinta luminosa que sale de su puesto y llega al núcleo **siguiendo el
pasillo**. La ruta se calcula con un Dijkstra sobre un grafo de salas, celdas de pasillo y núcleo
(`buildTrails()`): aristas sin dirección, para que el camino se pueda leer al revés. La cinta se dibuja
en cuatro pasadas —charco de luz, halo, halo medio y núcleo— y el **núcleo usa composición normal**:
con `globalCompositeOperation = "lighter"` sobre arena clara el color satura a blanco y el rastro
desaparece. El `lighter` se reserva para el pulso blanco que viaja cuando el departamento está
`working`; `done` pinta la cinta verde y `blocked` roja.

## Capa de tareas
Sobre el canvas, cada sala lleva su **tarjeta**: punto de color, nombre, **N AGENTES**, y una fila de
métricas (**ENTREGAS** = tareas con artefacto · **COSTE** = suma de `cost`, o «—» si no hay) y un pie
**DOING · DONE**. Sobre cada personaje va la **etiqueta del agente**, y un **trazo punteado** del color
del departamento une personaje y tarjeta, con un punto que viaja cuando la sala está en marcha.

A la derecha, el **panel de tareas**: filtros con contadores (TODAS / EN CURSO / HECHO / ESPERANDO /
BLOQUEADA), la lista (barra de color, acción, `agent · client`, estado y tiempo relativo) y un campo
para **asignar tarea**: escribe y pulsa ADD y la entrada se crea de verdad en el worklog del cliente.

| Endpoint | Qué hace |
|---|---|
| `GET /tasks?limit=200` | todas las entradas de todos los clientes, de más reciente a más antigua |
| `POST /task` | crea una entrada real en `clients/<cliente>/worklog.json` y la difunde por SSE |

Si no hay ninguna tarea, el panel lo dice y no inventa cifras.

## Mobiliario y gente
Del set de Claude Office: `furniture/standing-desk-{left,right}-{front,rear}.png` (dos por sala, la
variante según el muro de fondo: la banda superior mira al sur, la inferior al norte, la izquierda al
este, la derecha al oeste), `decoration/` (pizarra, plantas, impresoras, aire, árbol del dinero),
`appliances/coffee-on.png` y `office/props/` (14 trastos). Se reparten por número de sala para que no
parezca copia y pega.

Los personajes son los webp de Claude Office: 10 roles, 3 direcciones (`front-left`, `front-right`,
`rear-left`; **no existe `rear-right`**) y 4 fotogramas de andar. `walk1` hace de pose quieta: no hay
fotogramas de reposo.

## Atribución de sprites
`assets/agents-office/` (Claude Office, MIT) contiene **todos** los suelos, muebles y personajes de la
vista oficial: https://github.com/W17ant/Claude-Office — licencia en
`assets/agents-office/LICENSE-MIT.txt` y aviso en `NOTICE.md`. Se usan sin modificarlos.
`assets/pixel/` (Pixel Agents, MIT) queda sólo para las vistas alternativas.

## Hoja de estilo
Toda la oficina obedece `office/STYLE.md`: proyección 2:1, luz fija arriba-izquierda, paleta cerrada,
anclas y orden de profundidad. Es la regla de `isometric-art-direction`: una hoja, no una intuición.

## Decisión: código, no Blender
El panel es **código** (canvas 2D isométrico, cero dependencias, sin build). Motivo: la planta es un
**panel de estado**, no una pieza de marketing. Cambia con los datos —20 salas, nombres, colores,
actividad— y necesita actualizarse en vivo. Un render de Blender sería una foto preciosa y muerta.

Blender tiene su sitio: **una pieza cinematográfica de lanzamiento** (un vídeo de 30-60 s con cámara),
no el panel operativo.

## Ver la planta ahora
```bash
cd ai-agency-core
./office/serve.sh            # bus de estado + servidor estático, y abre la oficina
# o: python3 -m http.server 8080   →  http://localhost:8080/office/agency.html
```
Arrastrar para mover, rueda para acercar, clic en una sala para ver departamento, slug y agentes.
Con el bus de estado arriba, la sala de un departamento en trabajo se ilumina y late un halo.

## Arrancar el bus de estado
```bash
node office/server/status-server.mjs
agency media-status flow-web "Renderizando Escena 03…" 03
agency media-status idle ""
```

## Estado y registro
| Endpoint | Qué devuelve |
|---|---|
| `GET /state` | último estado vivo por departamento + cola de 200 eventos |
| `GET /worklog` | última entrada de `worklog` por departamento (histórico real) |
| `GET /health` | clientes conectados y último evento |

La planta muestra **actividad en vivo** si el bus la tiene; si no, cae al **último registro** del
`worklog`. Nunca inventa: si no hay ni una cosa ni la otra, la sala queda neutra.

## Estructura
| Archivo | Qué es |
|---|---|
| `data/departments.json` | **Fuente única**: 19 departamentos, color, posición, agentes, cuál emite estado |
| `src/departments.ts` | Tipado e importación del JSON |
| `src/OfficeFloor.tsx` | Planta completa: suelo, paredes, cristal, racks, mesa, holograma, estaciones |
| `src/ProductionMultimediaStation.tsx` | Estación detallada del 19 (monitores, rack con LEDs, badge) |
| `src/useProductionStatus.ts` | WebSocket con reconexión y caída a SSE |
| `server/status-server.mjs` | Bus de estado sin dependencias |

## Criterio de diseño
Reparto escrito en `core/ORCHESTRATOR.md`: **Diseño 3D (16)** gobierna geometría, materiales, luces y
rendimiento; **Producción Multimedia (19)** define qué estado se muestra; **Desarrollo Multimedia (18)**
opera el bus. Un cambio de forma se hace en el 16; uno de evento, en el 19; uno de protocolo, en el 18.

El color de cada departamento es identidad, no decoración: el mismo tono aparece en la camiseta de sus
agentes, en el borde de su monitor y en su etiqueta. Si dos departamentos comparten color, la planta
miente.

## Rendimiento
- Previsualización 2D: un solo canvas, sin dependencias, redibuja a `requestAnimationFrame`.
- R3F: geometrías simples, sin sombras dinámicas por estación, `Text` sólo para etiquetas cortas.
- Si el bus no responde, la estación queda en espera: **nunca simula trabajo**.
