# Departamento — Ilustración y Arte Digital
`slug: ilustracion-arte-digital` · `estado: operativo`

> **Agente responsable:** `creative-director` · **Apoyo:** `ai-multimedia-producer`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Imagen propia donde la fotografía no alcanza: un universo visual que se reconozca sin leer la firma.

## Alcance
- **Dentro:** ilustración editorial y comercial, arte generativo y por código, acuarela y técnicas
  pictóricas programadas, diseño de personaje y mascota (IP), guía de estilo ilustrado, ingeniería
  inversa de referencias visuales, iconografía dibujada, stickers y piezas de arte digital.
- **Fuera:** carteles y portadas (Diseño Gráfico), maquetación (Editorial), modelado 3D y sus estilos
  (3D/Juegos), fotografía y su retoque (Fotografía), animación de piezas (Motion).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Obra generativa con semilla declarada | `.js` / `.html` + PNG | ilustracion-arte-digital |
| Ilustración pictórica por código | `.py` + PNG a resolución real | ilustracion-arte-digital |
| Guía de estilo ilustrado (paleta, trazo, textura) | Doc + muestras | ilustracion-arte-digital |
| Personaje IP: turnaround, expresiones, poses | Hoja de modelo + PNG | ilustracion-arte-digital |
| Prompt reproducido de una referencia | Doc con arquitectura visual | ilustracion-arte-digital |
| Set de stickers o iconos dibujados | PNG/SVG + fuente editable | ilustracion-arte-digital |

## Puertas de calidad
1. **Semilla declarada.** Toda obra generativa se reproduce con su semilla y su código. Una pieza que
   no se puede volver a generar no es una obra: es una captura de pantalla.
2. **Se extrae el mecanismo, no la firma.** `get-prompt-from-image` descompone iluminación, materiales,
   lente y composición. Copiar el trazo de un artista vivo es un problema legal y una falta de oficio.
3. **El prompt extraído se ejecuta con `Nano Banana Pro` o `Seedream 4.5`.** El repositorio de origen
   se llama GPT-Image2 y trae una skill `gpt-image` que genera con GPT Image 2/2.5/2.6: **no entra**.
   Se usa su ingeniería de prompt, no su motor.
4. **Código versionado junto a la imagen.** `.js` de p5.js o `.py` de paintkit se conservan al lado
   del PNG. Reeditar un PNG es pintar sobre una fotocopia.
5. **Verificación visual real.** La pieza se abre a resolución completa y a tamaño de consumo antes de
   entregarse. Sin renderizador, el estado es **render pendiente**.
6. **Coherencia de personaje antes de escenas.** Turnaround, expresiones y poses aprobados antes de
   producir viñetas. Un personaje que cambia de cara entre pieza y pieza no es un personaje.
7. **Paleta y trazo documentados.** `illustration-style` define lenguaje, color y reglas de aplicación
   antes de la tercera pieza. Sin guía, cada ilustración es una decisión nueva.
8. **Derechos de la referencia.** Una imagen de terceros se estudia, no se replica. Si el encargo exige
   parecido con una obra concreta, se dice al Señor que eso es un riesgo legal, no un estilo.
9. **Nada de modelos fuera de lista.** `smart-illustrator` (Gemini), `gif-sticker-maker` (MiniMax) y
   `gpt-image` quedan fuera por la misma razón: su motor no es el permitido.

## Roles del sistema
`creative-director` (dirección de arte y concepto), `ilustracion-arte-digital` (ejecución),
`jarvis-code` (arte por código, p5.js, OpenCV, export), `research-director` (lectura de referencias).

## Skills asignadas

### Arte por código
| Skill | Origen | Función |
|---|---|---|
| `algorithmic-art` | anthropics · Apache-2.0 | Arte generativo con p5.js: semillas deterministas, campos de flujo, sistemas de partículas |
| `paint` | local · Apache-2.0 | Acuarela dibujada con un `Canvas` de OpenCV, geometría sembrada, sin modelo de imagen |
| `huashu-art-motion` | local · MIT | 35 recetas de estilo artístico y dibujo determinista sobre canvas |

### Referencia y estilo
| Skill | Origen | Función |
|---|---|---|
| `get-prompt-from-image` | wuyoscar · MIT | Descompone una referencia en iluminación, materiales, lente, color y composición; devuelve el prompt |
| `illustration-style` | local | Define guía de estilo: lenguaje visual, color y reglas de aplicación |

### Personaje
| Skill | Origen | Función |
|---|---|---|
| `ip-design-agent` | local · MIT | Personaje IP y mascota: diseño, turnaround, expresiones, poses y extensiones |

Los adaptadores Flue de 3D (`flue-blender`, `flue-houdini`, `flue-autodesk`) **se mudaron al
departamento 16, Diseño 3D**, creado para darles casa. Aquí queda la ilustración 2D y el arte digital
plano.

## No asignadas, con motivo
| Skill | Motivo |
|---|---|
| `smart-illustrator` | Genera imágenes con la API de Gemini; fuera de la lista blanca |
| `gif-sticker-maker` | Genera con la API de MiniMax; fuera de la lista blanca |
| `gpt-image` | Genera con GPT Image 2/2.5/2.6; fuera de la lista blanca |
| Estilos `*-style` de Blender (unos 30, MIT) | Son dirección de arte 3D: pertenecen al pipeline de Blender, no a ilustración 2D |

## Fronteras que este departamento no cruza
- `poster-agent`, `banner-design`, `design` → **Diseño Gráfico**.
- `canvas-design` → **Diseño Gráfico**: produce piezas de diseño, no ilustración de autor.
- `logo-animation`, `motion-design` → **Animación y Motion**.
- `blender-image-to-3d`, `generate-low-poly-model`, `game-art` → **3D y Juegos**.
- `photo-editing-agent`, `old-photo-restoration`, `portrait-photo-agent` → **Fotografía**.

## Nota de procedencia
`anthropics/skills` se amplía con `algorithmic-art` (Apache-2.0, LICENSE propio): el pack declara
`license_file` y el texto ya está en `_licenses/`. Convive con `canvas-design`, que pertenece a otro
departamento: compartir pack no comparte dueño.

`wuyoscar/GPT-Image2-Skill` (`8a1e114`, MIT) es un repositorio de **527 MB** —galería de prompts— del
que se copia sólo `skills/get-prompt-from-image` (27 KB) mediante `include`. Su otra skill, `gpt-image`,
queda fuera por política de modelos. El nombre del repositorio se conserva en la procedencia: ocultar
de dónde viene sería peor que explicar por qué se tomó sólo una parte.

`paint` no declaraba licencia en el frontmatter, sino que delegaba en `LICENSE.txt`. El manifiesto
ahora lee ese archivo y lo identifica: **Apache-2.0**. Se prefería eso a etiquetar como incierta una
skill cuyo texto de licencia estaba a la vista.

## Traspasos
- **Entra de:** Branding (universo visual), Redacción (texto que ilustrar), Editorial (página y
  medida).
- **Sale a:** Diseño Gráfico (pieza), Editorial (libro o revista), Motion (arte que se anima),
  Diseño 3D (concept art y referencias).
