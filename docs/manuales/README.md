# Manuales de la agencia

Los documentos que se entregan al Señor y a los clientes. **El PDF es un artefacto**: se
regenera desde el HTML, nunca se edita a mano ni se "arregla" con un editor de PDF.

## Qué hay aquí

| Fichero | Qué es |
|---|---|
| `guia-chat.html` | Fuente del *Manual de campo · Chat, peticiones y capacidades* (Volumen II) |
| `MogaGod_Agency_Guia_Chat_Peticiones_y_Capacidades.pdf` | El PDF que se entrega y se sube al repositorio |
| `tutorial-antigravity-claude.html` | Fuente del *Tutorial de instalación y operación en Antigravity y Claude Code* |
| `MogaGod_Agency_Tutorial_Antigravity_Claude.pdf` | Su PDF |
| `assets/` | Las seis ilustraciones (transparentes), referenciadas por los HTML |
| `print.sh` | Imprime los HTML a PDF con Chrome headless |
| `to-md.py` | Convierte un manual a Markdown para el corpus consultable (`library/manuales/`) |

## Regenerar

```bash
cd docs/manuales
./print.sh              # los dos manuales
./print.sh guia         # sólo la guía
./print.sh tutorial     # sólo el tutorial
```

Requiere **Google Chrome** (probado con 158, la misma familia que generó los originales).
Sin LaTeX, sin Python para imprimir, sin dependencias externas.

Para que los agentes puedan consultarlos por memoria:

```bash
python3 to-md.py guia-chat.html > ../../library/manuales/guia-chat.md
python3 to-md.py tutorial-antigravity-claude.html > ../../library/manuales/tutorial-antigravity-claude.md
agency memory reindex library
```

## Diseño

Recuperado del PDF original, no inventado: **Arial Rounded MT Bold** en titulares,
**Helvetica / Helvetica Neue** en cuerpo, **Menlo** en etiquetas. Paleta: `#11131C`,
`#464D5E`, `#E3E5EE`, `#EEF0F6`, `#E2E8F0`, `#FFFFFF`, `#4C1D95`, `#7C3AED`, `#E2BE66`.

A4 vertical, 10 páginas por documento, pie `MOGA Agencia Digital · <título> · NN / 10`.
Todo el CSS va embebido y usa sólo fuentes del sistema: el HTML abre igual en cualquier
máquina, sin red.

Las ilustraciones viven en `assets/` y se referencian con ruta relativa, así que el manual viaja
completo: HTML + assets + PDF. Si mueves un HTML de carpeta, la imagen se pierde — se mueve la
carpeta entera o ninguna.

## Historia

La edición anterior se generó imprimiendo desde Chrome y **no se conservó el HTML**; para
poder actualizarla hubo que extraer el texto del PDF. Por eso el fuente vive ahora aquí, al
lado del PDF: el próximo cambio es editar el HTML y volver a imprimir.

## Cambios de la Rev. 2 (14 dic 2026)

| # | Qué | Dónde |
|---|---|---|
| 1 | `1.779 skills` → **`1.969 skills`** | Guía p. 2 · Tutorial p. 6 |
| 2 | `41 packs` → **`42 packs`** | Tutorial p. 3 |
| 3 | `14 agentes` → **`15 agentes`** (el canon tiene 15 desplegables; `agents/` guarda 17 ficheros porque incluye el orquestador y un alias legado) | Guía p. 2 |
| 4 | `Las 8 Reglas de Hierro` → **`Las 7`**: el contenido del original tenía 6 numeradas + la destacada de acciones irreversibles. **No se inventó la octava**; se corrigió el título para que diga la verdad | Tutorial p. 2 |
| 5 | Licencia de Remotion declarada: **Remotion License (source-available, no MIT)**, Free hasta 3 empleados, Company License por encima | Tutorial p. 3 |
| 6 | Banda de memoria: el MCP ya no es sólo `agency-core`, ahora también `motion` | Tutorial pp. 2–10 |
| 7 | Tarjeta nueva **«3D para navegador y referencia oficial»**: `threejs-official-docs` y `web3d-asset-pipeline` | Guía p. 7 |
| 8 | Tarjeta nueva **«Motion para web y MCP de documentación»**: pack `motiondivision-ai-kit`, MCP `motion`, y qué exige Motion+ de pago | Guía p. 7 |
| 9 | Bloque **REFERENCIA WEB** con las cinco fuentes y la regla «fuente de criterio, no de plagio» | Guía p. 9 |
| 10 | Coste medido del catálogo: ≈1,09 MB de frontmatter ≈ **273k tokens por sesión**; palanca = allowlist por cliente | Tutorial p. 8 |

Todo el texto restante es el del original, refluido a frases correctas. Las páginas de menos
carga usan la clase `airy` y la de plantillas `pocket` para que el pliego no quede medio vacío;
si al imprimir alguna respira de más, se ajusta la clase de esa `<section>`, no el texto.

**Verificado tras imprimir:** 10 páginas por manual, los 9 pies de página presentes (portada sin
pie), y ninguna página desbordada (el pie es lo último de cada pliego: si algo empujara, el pie
desaparecería).
