# Departamento — Diseño Gráfico y Digital
`slug: diseno-grafico-digital` · `estado: operativo`

> **Agente responsable:** `creative-director` · **Apoyo:** `visual-analyst`, `visual-trend-architect`, `ai-multimedia-producer`

## Mandato
Piezas que se entienden, se leen y se recuerdan en el canal donde viven. Si hay que explicar el
diseño, el diseño falló.

## Alcance
- **Dentro:** logotipo y sus versiones, sistema de identidad aplicado (CIP y mockups), banners y
  piezas de anuncio con zonas seguras, carteles y portadas, iconografía vectorial, miniaturas de
  YouTube, imágenes de ecommerce, composición con retícula y tipografía, exportación a PNG y PDF.
- **Fuera:** estrategia y voz de marca (Branding), interfaces y flujos (UX/UI), ilustración de
  autor (Ilustración y Arte Digital), fotografía de producto (Fotografía), animación (Motion),
  publicaciones de varias páginas (Editorial).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Logotipo con rutas alternativas y versiones (positivo, negativo, monocromo) | SVG + PNG + `.ai` maestro | diseno-grafico-digital |
| Sistema de identidad aplicado (papelería, packaging, señalética) | Mockups PNG | diseno-grafico-digital |
| Banner por canal con zona segura respetada | PNG por tamaño | diseno-grafico-digital |
| Pieza de anuncio con copy dentro de la imagen | PNG + HTML editable | diseno-grafico-digital |
| Set de iconos coherente | SVG | diseno-grafico-digital |
| Pieza editorial o cartel | PNG / PDF a 300 dpi | diseno-grafico-digital |
| Tokens de diseño (color, tipo, espaciado) | JSON + doc | diseno-grafico-digital |

## Puertas de calidad
1. **Retícula declarada antes de colocar.** Márgenes, columnas y línea base. Sin retícula no hay
   pieza: hay objetos posados.
2. **Tipografía con límite.** Dos familias como máximo, escala modular y contraste mínimo AA (4.5:1
   en texto normal). Si el texto no se lee a tamaño real, no está terminado.
3. **Zona segura y regla del <20 % de texto en anuncios.** En Meta el texto que cubre más del 20 %
   del área se penaliza: se mide el área, no se estima a ojo. Lo mismo con márgenes de recorte en
   cada plataforma.
4. **Modelo de imagen: sólo `Nano Banana Pro` o `Seedream 4.5`.** La skill `design` del pack traía
   `gemini-2.5-flash-image` por defecto; el parche declarado en `packs.json` lo sustituye por
   `gemini-3-pro-image`. El alias `flash` del CLI se conserva por compatibilidad y apunta al mismo
   modelo Pro: si alguien lee "flash" en la ayuda, el modelo que se ejecuta sigue siendo el permitido.
   Los proveedores alternativos del script (atlas, muapi, uberllm) quedan fuera de política aunque
   el código los ofrezca.
5. **Aprobación de concepto antes de producir en serie.** Un logo aprobado se aplica a 50 mockups;
   un logo sin aprobar se aplica a 50 errores.
6. **Logo probado en condiciones adversas:** monocromo, a 16 px, sobre fondo claro y oscuro y en
   bordado o vinilo. Un logo que sólo funciona en la presentación no funciona.
7. **Export verificado.** El PNG se abre a resolución completa y al tamaño real de consumo; el PDF
   se revisa página por página. Sin renderizador disponible, el estado es **render pendiente** y se
   dice qué falta. Nunca "verificado" sobre un archivo que nadie abrió.
8. **Maestro editable.** El `.ai` o el HTML se conserva junto al PNG. Reeditar un PNG es pintar
   sobre una fotocopia.
9. **Derechos en regla.** Fuentes con licencia (las OFL del pack viajan con su aviso), imágenes
   propias o licenciadas. Nada "sacado de Google" ni tipografías de dudosa procedencia.
10. **Consistencia con el sistema.** Si existe `DESIGN.md` o tokens, la pieza los usa; si no existe,
    se crean antes de la tercera pieza.

## Roles del sistema
`creative-director` (dirección de arte y concepto), `diseno-grafico-digital` (ejecución),
`jarvis-code` (export por código, SVG, HTML→PNG, tokens), `research-director` (auditoría de pieza).

## Skills asignadas

### Identidad y logotipo
| Skill | Origen | Función |
|---|---|---|
| `design` | nextlevelbuilder · MIT | Logotipos en 55 estilos, CIP con 50 entregables y mockups, banners, iconos, slides |
| `logo-creator` | local · MIT | Wordmark, monograma, emblema, marca combinada y abstracta |
| `adobe-illustrator-logo-designer` | local · sin licencia | Sistema de logo en Illustrator: diseñar, validar, exportar y cablear assets |
| `brand-visual-system-agent` | local · MIT | Sistema de identidad completo; compartida con Branding |

### Piezas y campaña
| Skill | Origen | Función |
|---|---|---|
| `canvas-design` | anthropics · Apache-2.0 | Piezas .png y .pdf desde una filosofía visual: composición, retícula, tipografía |
| `banner-design` | local · MIT | Banners de redes, anuncios, hero web e impreso con dirección de arte múltiple |
| `ad-creative` | coreyhaines · MIT | Juicio de pieza de pago: qué frena el clic y por qué |
| `ad-creative-agent` | local · MIT | Creatividades de anuncio con copy en imagen y variantes A/B |
| `poster-agent` | local · MIT | Carteles y portadas para cine, libro, disco, exposición o evento |

### Canales
| Skill | Origen | Función |
|---|---|---|
| `youtube-thumbnail-agent` | local · MIT | Miniatura 1280×720 con zona segura del badge de duración |

`ecommerce-image-agent` e `image` **pasaron a Fotografía de Producto**: su contenido es fotografía
comercial y entrega optimizada, no composición de pieza. Aquí no se duplican.

### Sistema
| Skill | Origen | Función |
|---|---|---|
| `design-system` | local · MIT | Tokens en tres capas (primitivo → semántico → componente); compartida con UX/UI |

### Puente de escritorio (Flue)
| Skill | Origen | Función |
|---|---|---|
| `flue-illustrator` | local | Opera Illustrator con ExtendScript: artboards, capas, export y SVG |
| `flue-adobe` | local | Entrada genérica a las apps Adobe; se usa cuando el encargo cruza varias |

`flue` (núcleo) vive en Producción Audiovisual y es el contrato compartido por todos los adaptadores.

## Fronteras que este departamento no cruza
- `frontend-design`, `ui-styling`, `ui-ux-pro-max`, `design-system-*` → **Diseño de Producto (UX/UI)**.
- `brand`, `brand-guidelines`, `brand-extract`, `brandkit` → **Branding e Identidad**. Aquí se
  ejecuta la identidad aprobada; no se decide.
- `illustration`, `algorithmic-art` → **Ilustración y Arte Digital**.
- `logo-animation`, `frame-logo-outro` → **Animación y Motion**.
- `slides`, `deck-*` → **Diseño Editorial** (presentaciones y publicaciones).

## Nota de procedencia y alcance
`nextlevelbuilder/ui-ux-pro-max-skill` trae **siete** skills en `.claude/skills`. Aquí entra sólo
`design` (campo `include` en `packs.json`): las otras seis ya están instaladas en los entornos del
Señor y duplicarlas crearía dos fuentes de verdad. Si algún día hace falta congelarlas, se añaden a
`include` y se sincronizan con el commit fijado.

`anthropics/skills` **no tiene licencia en la raíz**; cada skill trae la suya y `canvas-design` es
Apache-2.0 con copyright de Anthropic, PBC. Se declara `license_file` para copiar el texto exacto a
`_licenses/`. Trae tipografías OFL consigo y sus avisos viajan dentro de la skill.

`adobe-illustrator-logo-designer` **no declara licencia**: se usa en local y no se redistribuye.
Es la única del bloque de identidad en esa situación.

## Traspasos
- **Entra de:** Branding (identidad aprobada), Fotografía (imagen de producto), Redacción (titulares),
  Ilustración (arte).
- **Sale a:** Editorial (piezas largas), Producción Audiovisual (versión animada), Redes Sociales
  (adaptaciones), Logística (arte final de empaque).
