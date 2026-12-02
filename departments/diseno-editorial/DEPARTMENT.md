# Departamento — Diseño Editorial y Maquetación
`slug: diseno-editorial` · `estado: operativo`

> **Agente responsable:** `creative-director` · **Apoyo:** `visual-analyst`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Publicaciones que se leen de principio a fin, no que se hojean. La retícula sostiene la lectura.

## Alcance
- **Dentro:** retícula y línea base, escala tipográfica, jerarquía de lectura, maquetación en InDesign,
  páginas maestras, estilos de párrafo y carácter anidados, sangrado, CMYK, preflight a 300 DPI,
  cubiertas, memorias, catálogos, revistas, libros, presentaciones y plantillas editoriales.
- **Fuera:** redacción final (Redacción), ilustración (Ilustración), fotografía (Fotografía),
  identidad (Branding), piezas de campaña (Diseño Gráfico).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Sistema editorial: retícula, escala, jerarquía | Doc + muestras | diseno-editorial |
| Maqueta en InDesign con maestras y estilos | `.indd` + PDF | diseno-editorial |
| PDF listo para imprenta | PDF/X con marcas y sangrado | diseno-editorial |
| Informe de preflight | Doc con incidencias resueltas | diseno-editorial |
| Deck o memoria maquetada | PDF + fuente | diseno-editorial |

## Puertas de calidad
1. **Línea base declarada.** Todo el texto se apoya en la misma retícula vertical. Una maqueta que se
   "ve bien" con líneas a saltos no es una maqueta: es una coincidencia.
2. **Escala tipográfica modular** con interlineado proporcional. Se define antes de maquetar; no se
   improvisa por página.
3. **Sangrado de 3 mm y marcas** en toda pieza destinada a imprenta. Sin sangrado, la guillotina
   recorta el diseño.
4. **CMYK real, no convertido a ciegas.** Los negros ricos y los colores planos se declaran; el negro
   de texto va a 100 K.
5. **Preflight a 300 DPI ejecutado y resuelto**, con el informe a la vista. "Ya saldrá bien" no es un
   control de calidad; es una factura de reimpresión.
6. **Sin viudas ni huérfanas** en texto corrido; partición y justificación revisadas.
7. **Jerarquía comprobada a tamaño real:** si el titular y el cuerpo se confunden en la prueba impresa,
   la escala está mal.
8. **Fuentes con licencia** y empaquetadas. Una maqueta que no abre en otra máquina no es un entregable.
9. **Documento accesible** cuando el destino es digital: etiquetas, orden de lectura y texto alternativo.

## Roles del sistema
`creative-director` (sistema y jerarquía), `visual-analyst` (auditoría de la maqueta),
`jarvis-code` (PDF, marcas de corte y preflight automatizado), `research-director` (lectura y
hallazgos).

## Skills asignadas
| Skill | Origen | Función |
|---|---|---|
| `adobe-indesign-2026-workflow` | reason-machines · MIT | Páginas maestras, estilos anidados de párrafo y carácter, sangrado, CMYK y preflight a 300 DPI |
| `generate-design-md` | innei | Especificación canónica del sistema editorial: escalas, interlineado y jerarquía de lectura |
| `typography-scale` | local | Escala modular con tamaño, peso e interlineado relacionados |
| `layout-grid` | local | Retícula responsive: columnas, gutters, márgenes y puntos de ruptura |
| `slides` | local | Presentaciones HTML con tokens y gráficos |
| `deck-swiss-international` | local | Retícula de 16 columnas y 22 layouts bloqueados; disciplina suiza |
| `deck-guizang-editorial` | local | Revista editorial con 10 layouts y 5 paletas |
| `presentation-deck` | local | Estructura de presentación según audiencia y decisión |
| `flue-indesign` | local | Opera InDesign con ExtendScript: maquetar, estilos, export y preflight desde el shell |

## Nota de procedencia
`Aradotso/design-skills` **redirige** a `reason-machines/design-skills` (LICENSE = MIT, aunque GitHub
lo marque como NOASSERTION). De sus 121 skills se toma sólo la de InDesign: las demás son generación
visual genérica que ya cubren otros departamentos.

`Innei/SKILL` es un repositorio personal **sin licencia declarada**: `generate-design-md` se usa en
local y no se redistribuye. Se conserva porque es la mejor especificación de sistema editorial que
había instalada, y eso no lo arregla una licencia ausente: lo limita.

Las skills `docx`, `pdf` y `pptx` de Anthropic **no entran**: su licencia es propietaria
("Proprietary. LICENSE.txt has complete terms"). Se usan desde el entorno si están instaladas, pero
no viajan dentro del paquete.

## Traspasos
- **Entra de:** Branding (sistema visual), Redacción (texto final), Fotografía (imágenes),
  Ilustración (arte).
- **Sale a:** Diseño Gráfico (cubiertas y piezas), Producción Audiovisual (versión animada),
  Logística (arte final para imprenta).
