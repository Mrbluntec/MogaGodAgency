# Departamento — Fotografía de Producto
`slug: fotografia-producto` · `estado: operativo`

> **Agente responsable:** `visual-analyst` · **Apoyo:** `ai-multimedia-producer`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Que el producto se vea como es, y se desee como no es. La fidelidad es el contrato; el deseo, el oficio.

## Alcance
- **Dentro:** fotografía de producto y packshot, bodegón, iluminación de estudio, dirección de arte
  fotográfica (esquema de luces, profundidad de campo, material, ángulo), mockups en dispositivo,
  héroes de ecommerce, retrato comercial y corporativo, edición y retoque, restauración de originales
  antiguos, composición de varias tomas, probador virtual, fotografía para documento, staging de
  interiores y optimización de entrega (WebP, CDN, variantes).
- **Fuera:** logotipo e identidad (Branding), piezas de campaña y banners (Diseño Gráfico), video
  (Producción Audiovisual), ilustración de autor (Ilustración), maquetación (Editorial).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Packshot sobre fondo neutro, con sombra y reflejo coherentes | PNG/TIFF + JPG optimizado | fotografia-producto |
| Set de catálogo: frontal, lateral, detalle, escala, uso | Carpeta por SKU | fotografia-producto |
| Hero de ecommerce y galería de PDP | JPG/WebP por tamaño | fotografia-producto |
| Mockup en dispositivo con captura real | PNG + plantilla editable | fotografia-producto |
| Retrato comercial con esquema de luces documentado | RAW/PNG + ficha técnica | fotografia-producto |
| Original restaurado, con antes y después | PNG + informe de daños | fotografia-producto |
| Ficha de entrega: formatos, pesos, CDN | Doc + archivos | fotografia-producto |

## Puertas de calidad
1. **Fidelidad primero.** El producto no cambia de color, forma ni proporción para "quedar mejor".
   Un rojo que en la foto es bermellón y en la mano es ladrillo es una devolución, no un retoque.
2. **Esquema de luces declarado.** Dirección, dureza, ratio y número de fuentes antes de disparar o
   generar. Sin esquema no hay fotografía: hay suerte repetible por accidente.
3. **Material y óptica nombrados.** Textura (rugoso, satinado, mate), ángulo y distancia focal
   declarados. "Que se vea profesional" no es una instrucción; es una vaguedad.
4. **Sombra y contacto.** Todo objeto apoyado proyecta sombra coherente con la luz y el plano. Un
   producto flotando con sombra de otro foco se detecta en tres segundos.
5. **Modelo permitido: `Nano Banana Pro` o `Seedream 4.5`.** La skill `image` de Corey Haines traía
   instrucciones con Flux, Gemini e Ideogram; el parche declarado en `packs.json` sustituye la línea
   imperativa. Su tabla comparativa de modelos se conserva como referencia de mercado, no como
   autorización: la lista blanca manda.
6. **Mockup con captura real.** Para mostrar interfaz se captura el producto; los modelos inventan
   UI y la inventan mal. La skill lo dice y aquí se cumple.
7. **Entrega optimizada y verificada.** WebP con respaldo JPEG, peso y dimensiones medidos, y la
   variante por plataforma generada desde el maestro. "Optimizado" sin cifras es una intención.
8. **Restauración sin inventar.** Se repara lo dañado; no se cambia la cara de nadie ni se añaden
   detalles que no estaban. La restauración devuelve la foto, no la mejora.
9. **Derechos y consentimiento.** Personas identificables con permiso; imágenes de referencia de
   terceros se estudian, no se replican.
10. **Nada sale sin abrirse.** La imagen se revisa a resolución completa y a tamaño de ficha de
    producto. Sin visor disponible, el estado es **render pendiente**.

## Roles del sistema
`creative-director` (dirección de arte), `fotografia-producto` (ejecución y retoque),
`jarvis-code` (optimización, WebP, CDN, export por lote), `research-director` (auditoría de pieza).

## Skills asignadas

### Producto y ecommerce
| Skill | Origen | Función |
|---|---|---|
| `image` | coreyhaines · MIT | Flujos de imagen comercial: héroe de blog, mockup de producto, banner, OG y optimización WebP/CDN |
| `ecommerce-image-agent` | local · MIT | Héroes, packshots sobre blanco, galerías de PDP e infografías de ficha |
| `ecommerce-image-workflow` | local | Flujo compacto de imágenes fieles al producto de referencia |
| `mockup-device-3d` | local | Presentación estática en iPhone y MacBook con HTML real embebido |

### Dirección fotográfica
| Skill | Origen | Función |
|---|---|---|
| `get-prompt-from-image` | wuyoscar · MIT | Descompone una referencia en luces, materiales, lente, color y composición y devuelve el prompt |
| `seedream-anatomy-prompts` | local | Ingeniería de prompt para Seedream 4.5: fotografía de personas con anatomía correcta |
| `image-quality-agent` | local · MIT | Convierte una petición vaga en un prompt con composición, color, luz, lente y material |

### Retrato y personas
| Skill | Origen | Función |
|---|---|---|
| `portrait-photo-agent` | local · MIT | Retrato realista, cine, coreano, japonés, retro y headshot corporativo; retoque identitario |
| `id-photo-agent` | local · MIT | Foto de documento conforme: fondo, encuadre, tamaño y hoja de impresión |
| `adobe-retouch-portraits` | local · Apache-2.0 | Retoque por lote de carpetas de retrato con herramientas Adobe |
| `virtual-try-on-agent` | local · MIT | Probador virtual: la prenda sobre la persona, sin inventar el cuerpo |

### Edición y recuperación
| Skill | Origen | Función |
|---|---|---|
| `photo-editing-agent` | local · MIT | Quitar o cambiar objetos y fondos, retocar piel, color, luz y estilo |
| `photo-composite-agent` | local · MIT | Fusionar varias fotos con escala, oclusión, perspectiva y sombra consistentes |
| `old-photo-restoration` | local · MIT | Reparar roturas, moho, desenfoque y amarilleo; colorear sin cambiar identidades |
| `interior-design-agent` | local · MIT | Staging fotográfico de interiores: amueblar o vaciar sin mover la arquitectura |
| `flue-photoshop` | local | Opera Photoshop con ExtendScript: capas, máscaras, lotes y export desde el shell |

## No asignadas, con motivo
| Skill | Motivo |
|---|---|
| `fal-generate`, `fal-restore`, `fal-tryon` | Ejecutan modelos alojados en fal.ai fuera de la lista blanca |
| `gpt-image`, `smart-illustrator`, `gif-sticker-maker` | Motores no permitidos (GPT Image, Gemini, MiniMax) |

## Fronteras que este departamento no cruza
- `design`, `banner-design`, `ad-creative-agent`, `logo-creator` → **Diseño Gráfico**.
- `virtual-try-on` de prenda completa con catálogo → comparte con **Diseño Gráfico** si la salida es
  pieza de venta; aquí se produce la imagen, allí se compone la pieza.
- `canvas-design`, `paint` → **Ilustración y Arte Digital**.
- `video-shotcraft`, `media-use` → **Producción Audiovisual**.

## Nota de procedencia y cambios de dueño
`image` y `ecommerce-image-agent` **cambian de dueño**: estaban en Diseño Gráfico y su contenido es
fotografía comercial de producto. Diseño Gráfico conserva las piezas de campaña, banners, carteles,
logotipo y sistema; este departamento produce la imagen de producto y su entrega optimizada.
Compartir una skill no comparte la firma, pero sí exige un dueño: se mueve, no se duplica.

El aporte de `wuyoscar/GPT-Image2-Skill` a este departamento es el mismo `get-prompt-from-image` que
entró para Ilustración: su `category-guides.md` cubre producto, tipografía y logotipo. Su skill
`gpt-image` sigue fuera por política de modelos. El repositorio no aporta nada más que sobreviva al
filtro: la galería de prompts de 527 MB es material de consulta, no una capacidad ejecutable.

Tres skills locales de este bloque **no declaran licencia** (`ecommerce-image-workflow`,
`mockup-device-3d`, `seedream-anatomy-prompts`): uso local, no redistribuible. `adobe-retouch-portraits`
es Apache-2.0; las demás son MIT y pueden redistribuirse con atribución.

## Traspasos
- **Entra de:** Branding (territorio visual), Diseño Gráfico (necesidad de pieza), Marketing Digital
  (qué debe vender la imagen).
- **Sale a:** Diseño Gráfico (composición de campaña), Marketing Digital y ecommerce (ficha de
  producto), Logística (volumen y empaque), Redes Sociales (contenido de producto).
