# Departamento — Diseño 3D
`slug: diseno-3d` · `estado: operativo`

> **Agente responsable:** `motion-vfx-master` · **Apoyo:** `ai-multimedia-producer`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Que lo imaginado tenga volumen, peso y escala, y que se abra en otro programa sin excusas.

## Alcance
- **Dentro:** modelado y escultura, retopología, UV y texel density, materiales PBR y lookdev,
  iluminación y render, rigging, animación de personaje, tela y pelo, simulaciones físicas,
  Geometry Nodes, LOD, colisiones, export a glTF/FBX/USD, archviz, arte de entorno, personaje,
  criatura, vehículo y vegetación, dirección de estilo 3D, escenas 3D en web y HUD de juego.
- **Fuera:** ilustración 2D (Ilustración), motion graphics (Motion), fotografía (Fotografía),
  composición de pieza impresa (Diseño Gráfico), sonido (Audio).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Asset listo para juego (malla, UV, PBR, LOD, colisión) | `.blend` + `.glb`/`.fbx` | diseno-3d |
| Personaje riggeado y animado | `.blend` + FBX/Alembic | diseno-3d |
| Escena o entorno modular | Colección + manifiesto | diseno-3d |
| Render de presentación con lookdev | PNG/TIFF a resolución declarada | diseno-3d |
| Ficha técnica del asset: polígonos, escala, materiales, texturas | Doc + JSON | diseno-3d |
| Escena 3D en web | HTML + assets + presupuesto de rendimiento | diseno-3d |

## Puertas de calidad
1. **Escala real y unidad declaradas.** Un metro es un metro. Un coche de 40 unidades rompe la
   física, la cámara y la cordura del que lo importa.
2. **Topología con intención:** cuádruples en zonas de deformación, sin n-gons sucios, y retopología
   hecha **antes** del rig. Riggear una malla sin retopologizar es contratar el dolor del martes.
3. **UV sin solapamientos** y texel density declarada. Dos objetos con densidades distintas en la
   misma escena se ven como dos escenas.
4. **Presupuesto de polígonos por plataforma**, escrito antes de modelar y medido al entregar.
5. **Export verificado por reimportación:** triángulos, materiales, escala y jerarquía comparados
   contra el original. Si no se reimporta, no está exportado.
6. **Nombres y jerarquía consistentes** (`SM_`, `SK_`, `UCX_`, `M_`, `T_`). Un archivo con nombres
   `Cube.001` es un archivo que nadie puede mantener.
7. **QA con capturas de viewport** (`qa-review`): malla, normales, pivotes y materiales revisados en
   imágenes, no en la memoria.
8. **PBR correcto:** base color en sRGB, normal/roughness/metallic en lineal. Un mapa mal asignado
   convierte el acero en plástico.
9. **LOD y colisión con nombres estándar** (`UCX_`), y colisión convexa donde el motor la exija.
10. **Nada se entrega sin abrirlo en el visor de destino.** Blender no es Unreal: se comprueba en el
    motor.

## Roles del sistema
`motion-vfx-master` (ejecución del pipeline), `creative-director` (dirección de estilo),
`visual-analyst` (auditoría de forma y material), `jarvis-code` (export, automatización y validación),
`research-director` (referencias y evidencia).

## Skills asignadas

### Dirección y pipeline
`blender-director`, `blender-modeler`, `blender-image-to-3d`, `blender-toolkit`, `blender-web-pipeline`,
`scene-assembly`, `asset-optimization`, `qa-review`.

### Modelado y detalle
`hard-surface`, `sculpting`, `retopology`, `procedural-modeling`, `geometry-nodes`, `uv-workflow`,
`texture-workflow`, `lod-pipeline`.

### Personaje y criatura
`character-artist`, `creature-artist`, `character-archetypes`, `rigging`, `animation`, `cloth-sim`,
`hair-groom`, `vegetation-artist`, `vehicle-artist`, `environment-artist`.

### Materiales, luz y render
`materials`, `lookdev`, `rendering`, `compositing`, `camera-cinematography`, `archviz`, `vfx-fx`,
`physics-sim`.

### Export y motores
`export-pipeline`, `godot-export`, `unity-export`, `unreal-export`, `collision-proxy`.

### Dirección de estilo (36)
`realistic-style`, `stylized-style`, `cartoon-style`, `anime-style`, `manga-style`, `comic-book-style`,
`painterly-style`, `hand-painted-style`, `lowpoly-style`, `voxel-style`, `hd-2d-style`,
`pixel-art-style`, `isometric-style`, `minimalist-style`, `vector-style`, `stop-motion-craft-style`,
`psx-horror-style`, `horror-style`, `indie-horror-aesthetics`, `cosmic-eldritch-horror`,
`body-horror-style`, `folk-horror-style`, `mascot-puppet-horror`, `dream-weirdcore-style`,
`liminal-space-style`, `analog-found-footage-horror`, `neon-retrofuturism`, `frutiger-aero-style`,
`noir-style`, `dark-gritty-mood`, `cozy-wholesome-mood`, `dream-surreal-mood`, `brutalist-mood`,
`visual-console-eras`, `retro-8bit-style`, `retro-16bit-style`.

### Géneros y mundos (13 + 5)
`genre-action-combat`, `genre-shooter`, `genre-rpg`, `genre-stealth`, `genre-survival`,
`genre-soulslike`, `genre-strategy-sim`, `genre-racing-sports`, `genre-puzzle-platformer`,
`genre-metroidvania-roguelike`, `genre-open-world-sandbox`, `genre-narrative-vn`,
`genre-card-party-idle`; más `fantasy-worlds`, `sci-fi-punk-worlds`, `historical-worlds`,
`biome-worlds`, `apocalypse-worlds`.

### 3D en web y juego
`3d-games`, `3d-web-driving-portfolio`, `generate-low-poly-model`, `shader-dev`, `sky-box`,
`lighting`, `hud`, `inventory`, `player-controllers`, `world-environment`,
`procedural-scene-props`, `diegetic-world-text`.

### Propias: entrega de 3D al navegador
| Skill | Función |
|---|---|
| `web3d-asset-pipeline` (**propia**) | Cadena DCC → navegador: limpieza, export GLB, glTF Transform, Draco/Meshopt, KTX2/BasisU, colisión, LOD y verificación en runtime. Presupuesto de HUD 3D y pipeline de sprites 2D. |
| `threejs-official-docs` (**propia**) | API oficial de three.js r187 en disco (`llms.txt` + `llms-full.txt`): se busca con `grep`, nunca se vuelca. Frena las APIs alucinadas y el patrón `three.min.js` r128. |

### Puente de escritorio (Flue)
| Skill | Función |
|---|---|
| `flue-blender` | Opera Blender por `bpy` desde el shell |
| `flue-houdini` | Opera Houdini por `hou`: procedural, simulaciones y cachés |
| `flue-autodesk` | Opera 3ds Max y parientes de Autodesk |

## Oficina virtual 3D
La planta isométrica es un entregable de este departamento. El código vive en `office/`
(`ProductionMultimediaStation.tsx`) y aquí se gobierna lo que se ve:

| Elemento | Decisión | Regla |
|---|---|---|
| Isla de render | Caja de 6 × 0.6 × 4 con superficie oscura | Escala real: 6 m de ancho, no «lo que quepa» |
| Doble monitor | Dos paneles inclinados ±9° | Emisivo según motor activo, no luz propia inventada |
| Rack con LEDs | 8 luces sobre chasis metálico | El LED late sólo si hay generación; parado = atenuado |
| Figura | Cápsulas + camiseta `#a855f7` | El magenta identifica el departamento; no se cambia por gusto |
| Línea de flujo | Franja en el piso hacia Audiovisual | Late con el color del motor: se lee el destino |
| Badge | HTML 3D anclado sobre la isla | Muestra estado real; nunca animación de relleno |

Presupuesto: instancing para las estaciones repetidas, sin sombras dinámicas en los LEDs, y el badge
con `occlude={false}` para que no desaparezca al orbitar. La escena se mide en frame time, no se
supone.

**Reparto:** el estado lo emite Producción Multimedia (19), el bus lo opera Desarrollo Multimedia (18)
y la geometría, materiales y rendimiento son de este departamento. Un cambio de color o de forma en la
isla se hace aquí, no en el componente de estado.

## Nota de creación
Este departamento **no estaba en el órgano original de quince**. Se crea a petición del Señor al
detectarse que había más de cien skills de 3D sin dueño: estaban entrando por la puerta de
Ilustración, donde ejecutaban sin ser su casa. Con él, Ilustración vuelve a ser 2D y arte digital, y
los tres adaptadores Flue de 3D se mudan aquí.

## Licencias
La práctica totalidad del pipeline Blender es **MIT** y puede redistribuirse con atribución. Quedan
como uso local, sin licencia declarada: `3d-games`, `3d-web-driving-portfolio`, `generate-low-poly-model`,
`blender-web-pipeline`, `blender-toolkit`, `shader-dev`, `sky-box`, `lighting`, `hud`, `inventory`,
`player-controllers`, `world-environment`, `procedural-scene-props`, `diegetic-world-text`.

## Traspasos
- **Entra de:** Ilustración (concept art y referencias), Fotografía (referencias de producto),
  Branding (forma y material de marca), Diseño Gráfico (packaging a modelar).
- **Sale a:** Motion (assets animados), Producción Audiovisual (escenas y render), 3D web y juegos,
  Logística (volumen y peso real para empaque).
