# Departamento — SEO y Posicionamiento
`slug: seo-posicionamiento` · `estado: operativo`

> **Agente responsable:** `research-director` · **Apoyo:** `luxury-web-architect`

## Mandato
Aparecer cuando alguien busca —en Google y en un motor generativo— y ser elegido sin pagar cada clic.

## Alcance
- **Dentro:** investigación de keywords e intención, arquitectura de información para buscadores,
  on-page, SEO técnico (indexabilidad, Core Web Vitals, schema, sitemap, robots, canonical),
  GEO / AI Search (citas en ChatGPT, Perplexity, AI Overviews), SEO programático a escala,
  contenido orgánico, enlaces y menciones.
- **Fuera:** redacción final del contenido (Redacción), desarrollo profundo (jarvis-code),
  conversión de la página (UX/UI).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Mapa keyword → URL → intención | `SEO_MAP.md` + hoja de cálculo | research-director |
| Auditoría técnica con prioridades y evidencia | Doc con hallazgos medidos | research-director |
| Informe de la puerta `seo-gate` sobre el artefacto a publicar | `seo-gate.json` + resumen | jarvis-code |
| Brief de contenido por URL (intención, subtemas, enlaces internos) | Doc | redacción-publicitaria |
| Reporte de posiciones, citas en IA y tráfico orgánico | Doc | research-director |

## Puertas de calidad
- **`seo-gate` en verde antes de publicar.** `--fail-on error`: cero errores. No hay excepciones
  por prisa; una página no indexable publicada con prisa sigue sin indexarse el lunes.
- Cada URL tiene una intención declarada y una keyword primaria. Sin canibalización.
- Core Web Vitals medidos con cifras y con el entorno de medición declarado (móvil emulado o campo).
  "Carga rápido" no es una métrica.
- `title` y `description` escritos para humanos, con la keyword dentro sin sonar a relleno.
- Nada se indexa por accidente: `robots`, canonical, `X-Robots-Tag` y sitemap revisados.
- Una afirmación de GEO ("la IA nos cita") se comprueba con la consulta, el motor y la fecha.

## Roles del sistema
`jarvis-code` (técnico, sitemap, schema, automatización), `luxury-web-architect` (estructura y UX),
`research-director` (demanda, auditoría y lectura de resultados), `redacción-publicitaria` (contenido).

## Skills asignadas

### Auditoría y arquitectura
| Skill | Origen | Función |
|---|---|---|
| `seo-audit` | coreyhaines | Diagnóstico completo y explicación de una caída de tráfico |
| `site-architecture` | coreyhaines | Qué páginas hacen falta y en qué orden se enlazan |
| `schema` | coreyhaines | Añadir, corregir y validar JSON-LD; qué tipo aplica |
| `link-building` | coreyhaines | Backlinks y menciones que suben rankings y citas de IA |
| `competitors` | coreyhaines | Páginas "X vs Y" y "alternativas a X" |

### GEO / AI Search
| Skill | Origen | Función |
|---|---|---|
| `ai-seo` | coreyhaines | Ser citado y recomendado en ChatGPT, Perplexity y AI Overviews |

### Escala y contenido
| Skill | Origen | Función |
|---|---|---|
| `programmatic-seo` | coreyhaines | Páginas a escala desde plantilla y datos, con criterio de calidad |
| `content-strategy` | coreyhaines | Qué tema o pieza priorizar y por qué |

### La puerta técnica
| Skill | Origen | Función |
|---|---|---|
| `seo-gate` | **propia** | Medición obligatoria antes de publicar: HTML semántico, metadatos, JSON-LD, indexabilidad, señales de rendimiento y respuesta HTTP real |
| `ai-ui-ux-motion-engine` | opace-ui-motion | Referencia de semántica, accesibilidad y disciplina de rendimiento en el sitio construido |

`seo-gate` no es una guía: es un script con código de salida. Se ejecuta, no se recuerda.

```bash
node skills/seo-gate/scripts/seo-gate.mjs <url|carpeta> --fail-on error              # estático
node skills/seo-gate/scripts/seo-gate.mjs <url|carpeta> --browser --fail-on error    # + Lighthouse
```

Dos niveles: el estático no necesita red ni navegador; el de navegador exige Chrome y Lighthouse y,
si no los encuentra, **sale con código 2 en vez de fingir que midió**. Accesibilidad y SEO deben
llegar a 0.9; el rendimiento informa y sólo bloquea si se fija `--min-perf`.

## Traspasos
- **Entra de:** Branding (tono y territorio), UX/UI (arquitectura de información),
  Redacción (contenido final).
- **Sale a:** Redacción (briefs), Diseño Gráfico (imágenes y OG), Marketing (orgánico + pago),
  y al orquestador como **bloqueo de despliegue** si `seo-gate` falla.

## Nota de alcance sobre `ai-ui-ux-motion-engine`
Ese pack es de diseño y motion web, no de SEO. Sus scripts validan el propio paquete, el brief
cinematográfico y la seguridad del movimiento; **no auditan HTML semántico, rendimiento ni SEO
técnico del sitio entregado**. Se cita aquí sólo como referencia de buenas prácticas
(`references/accessibility-performance.md`). Quien impone la puerta es `seo-gate`.
