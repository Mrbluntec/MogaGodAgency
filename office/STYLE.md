# Hoja de estilo de la oficina — MogaGod Agency

Regla de `isometric-art-direction` (MIT, 0xheycat): **una sola hoja de estilo** que todos los assets
deben obedecer. Sin ella, doscientas piezas parecían dos juegos distintos.

## Vista oficial
`office/agency.html` es **la vista oficial** de la agencia (la abren `office/serve.sh` y
`office/tools/office-window.sh`). `scene.html`, `isopixel.html`, `preview.html` y `pixel.html` son
alternativas y no mandan. Si una regla de esta hoja contradice a una vista alternativa, manda la
hoja; si una regla contradice a la vista oficial, se corrige la vista oficial.

La planta es una **cruz**: rejilla 7×5, pasillo en la columna 3 y la fila 2, plaza central 3×3 que
coincide con el centro geométrico de la isla. Veinte salas: doce con puerta al pasillo y ocho
despachos cerrados que se abren por una puerta interior hacia la sala vecina.

## Proyección
- Isométrica **dimétrica 2:1** (dos por uno). Todo el mundo: suelo, muros, sprites y sombras.
- Azimut 45°, elevación 30°. Sin excepciones.

## Luz
- **Siempre desde arriba-izquierda.** Cara superior 100 %, izquierda 78 %, derecha 62 %.
- Ningún sprite cambia la dirección de la luz. Si un mueble se ve iluminado de otro lado, está mal.

## Paleta
| Uso | Color |
|---|---|
| Fondo (marfil cálido) | `#f2ede3` → `#faf6ee` al centro, `#e3dbc9` en la viñeta |
| Canto de la isla | `#4a3f35` · grosor `#3d342c` / `#332c26` |
| Arena de la isla | `#e6d3ae` |
| Muro exterior (opaco) | `#efe9dc` / `#e7e0d1` · zócalo `#dcd3bf` / `#d5cbb5` |
| Mampara de cristal | `#cfe6ef` al 24 % · marco `#7d838b` |
| NÚCLEO | orbe cian `#96f6ff` · ondas `#4ade80` · cristal `#cfeaf2` |
| Racks | cuerpo `#23262e`/`#171a20`/`#2c3038` · LED `#60a5fa` / `#4ade80` / magenta `#f472d0` |
| Personajes | paleta de Claude Office |

Sin colores fuera de la lista. Un departamento tiene **un** color, el suyo, y sólo en su tinte de
suelo, su etiqueta, su tarjeta y su rastro de neón.

## Isla
El edificio **siempre** flota sobre una isla: canto oscuro, grosor visible (1 unidad) y arena. Sin
isla, la planta flota sobre el fondo y el conjunto pierde escala.

## Neón
- El rastro va del puesto al núcleo **siguiendo el pasillo**: se calcula sobre el grafo de celdas de
  pasillo, nunca en línea recta.
- Cuatro pasadas: charco de luz, halo, halo medio y núcleo. El **núcleo va en composición normal**:
  con `lighter` sobre arena clara el color satura a blanco y el rastro se pierde. El `lighter` se
  reserva para el pulso blanco de las salas en marcha.
- `working` → el rastro late con un pulso blanco que viaja · `done` → verde · `blocked` → rojo.

## Cristal
Las mamparas llevan marco gris fino y montantes cada ~2 m, con **hueco de puerta** donde entra el
pasillo. Nada de muros opacos salvo el perímetro exterior.

## Suelo: la regla de la transformación afín
El suelo de cada sala es una textura de Claude Office (512×384) **mapped al paralelogramo isométrico
de la sala con `ctx.transform()`**, no estirada sobre un rectángulo.

1. El destino es **exactamente** el paralelogramo de los cuatro confines de la sala. Un vértice mal
   calculado convierte el suelo en un cuadrilátero que se sale de la sala.
2. Si la textura va **espejada**, se invierten **las dos aristas** (`u` y `v`). Invertir sólo una deja
   una cuña fuera del perímetro: es el defecto más caro de esta vista.
3. El recorte de origen se **clampa siempre dentro de la textura**: un rectángulo de fuente fuera de
   la imagen lo recorta el canvas y aparecen manchas.
4. El grano se lee a **escala de sala**: ventana de ~50 % de la textura, teselado en el hall. Nunca
   una sola textura estirada sobre 18×26 unidades.
5. El tinte de departamento es un `multiply` de su color al **8-12 %**. Más y la sala deja de ser de
   Claude Office; menos y no se lee como el departamento.

## Anclas
- Muebles: base en el suelo, centro-abajo en el PNG recortado.
- Personajes: 1,85 m de alto; el origen es el centro de los pies.
- Sprites generados: 64×64 antes de recortar; el recorte define el tamaño final.

## Orden de profundidad
`depth = x + z` (fila + columna), y para objetos de varias casillas, **la casilla frontal**. Se
despacha antes el segundo plano. Empates se rompen con el orden de inserción.

Los **tabiques** van con la profundidad de su punto más cercano (`max(x+z)` de sus extremos), no
después de todo: un muro dibujado al final se come el pasillo y lo que tiene delante. Las mamparas
de cristal del hall también entran en la cola de profundidad.

## Etiquetas
- Una por sala, sobre el puesto de trabajo: `short` en versalitas, barra del color del departamento.
- Sobre fondo claro se lee en tinta oscura; sobre fondo oscuro, con halo. Nunca texto de actividad
  flotando sobre el suelo: eso vive en el HUD y en la ficha de la sala.

## Fuentes de assets
| Origen | Licencia | Uso |
|---|---|---|
| `assets/agents-office/floors/` | MIT (Claude Office) | Suelos de sala y de hall |
| `assets/agents-office/furniture/` | MIT (Claude Office) | Puestos de trabajo (4 orientaciones) |
| `assets/agents-office/decoration/`, `appliances/`, `office/props/` | MIT (Claude Office) | Pizarras, plantas, impresoras, café, trastos |
| `assets/agents-office/characters/` | MIT (Claude Office) | Personajes: 10 roles × 3 direcciones × 4 fotogramas |
| `assets/iso/` | propio, generado | Muebles de las vistas alternativas |
| `assets/pixel/` | MIT (Pixel Agents) | Personajes de respaldo de las vistas alternativas |
