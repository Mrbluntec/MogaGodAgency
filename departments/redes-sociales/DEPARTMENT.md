# Departamento — Redes Sociales
`slug: redes-sociales` · `estado: operativo`

> **Agente responsable:** `creative-director` · **Apoyo:** `motion-vfx-master`, `visual-trend-architect`, `ai-multimedia-producer`

## Mandato
Construir comunidad y distribución orgánica con una voz que se reconozca sin ver el logo.

## Alcance
- **Dentro:** estrategia por plataforma, pilares y parrilla, calendario editorial, formatos nativos,
  ganchos y copy de publicación, carruseles y piezas gráficas de feed, guion de reel, comentario
  fijado, community management, colaboraciones con creadores, perfil de LinkedIn, programación y
  publicación multicanal, lectura de métricas.
- **Fuera:** pauta y medios pagados (Marketing Digital), identidad y voz de marca (Branding),
  producción audiovisual compleja (Producción Audiovisual), dirección de arte (Diseño Gráfico),
  redacción de piezas largas (Redacción Publicitaria).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Estrategia por plataforma (pilares, formatos, cadencia) | Doc | creative-director |
| Parrilla mensual con copys, ganchos y piezas | Hoja de cálculo + piezas | redes-sociales |
| Matriz de 24–40 ideas (pilares × formatos) | Tabla | redes-sociales |
| Pieza gráfica de feed (PNG a resolución real) | PNG + HTML editable | redes-sociales |
| Carrusel 1080×1350 aprobado slide por slide | PNG por slide | redes-sociales |
| Hilo o post programado y publicado | Borrador o URL de Typefully | redes-sociales |
| Reporte de alcance, retención y guardados | Doc | research-director |

## Puertas de calidad
1. **Canal, formato y objetivo declarados** antes de escribir. Sin objetivo (alcance, comentario,
   clic, seguidor, registro) no se publica: es ruido con hora.
2. **Gancho en la primera línea o en los primeros 3 segundos**, escrito antes de editar. Si el
   gancho no detiene el pulgar, el resto del texto no existe.
3. **Dato con fuente y fecha.** `niche-research` exige enlace real y fecha verificada; una historia
   "de esta semana" sin fecha es un rumor.
4. **Pieza gráfica verificada, no declarada.** Se abre el PNG a resolución completa y a 360 px de
   ancho de feed, se revisan titular, elementos, recortes, contraste y atribución. Sin renderizador
   disponible, el estado es **render pendiente** y se dice cuál falta; nunca "verificado".
5. **Modelo de imagen: sólo `Nano Banana Pro` o `Seedream 4.5`.** Las skills del pack piden "Gemini"
   como interfaz; el parche declarado en `packs.json` fija el modelo en Nano Banana Pro. Gemini 2.5
   Flash aparece en `reels-scripting` para **analizar** un video de referencia, no para generarlo:
   es análisis, y se declara como tal.
6. **Puerta de aprobación entre brief y generación** en carrusel e infografía. Un carrusel de ocho
   slides generado sin aprobación previa es ocho veces el mismo error.
7. **Publicar es irreversible.** `typefully` no programa ni publica sin confirmación explícita del
   Señor, con zona horaria declarada y el texto final a la vista. Sin `TYPEFULLY_API_KEY` se redacta
   y se previsualiza; no se finge que se publicó.
8. **Sin datos no hay puntuación.** `post-scorer` exige historial real; cuando no lo hay, marca el
   resultado como **sólo editorial**. Un número inventado es peor que una opinión declarada.
9. **Adaptación, no copia.** El mismo mensaje se reescribe por plataforma; pegar el mismo texto en X,
   LinkedIn e Instagram es publicar en ninguno.
10. **Una sola CTA por pieza.** Y la voz se construye antes: sin `voice.md`/`about-me.md`,
    `voice-builder` corre antes de la tercera publicación.

## Roles del sistema
`creative-director` (voz, concepto y estrategia), `redacción-publicitaria` (copy largo y newsletter),
`motion-vfx-master` (video nativo), `audiovisual-analyst` (por qué retiene o no),
`research-director` (métricas y lectura de resultados), `jarvis-code` (automatización de publicación).

## Skills asignadas

### Estrategia y planeación
| Skill | Origen | Función |
|---|---|---|
| `social` | coreyhaines · MIT | Qué publicar, en qué formato y por plataforma (LinkedIn, X, IG, TikTok, FB) |
| `content-calendar` | panaversity · Apache-2.0 | Calendario editorial por canal y cadencia sostenible |
| `content-matrix` | charlie947 · MIT | 24–40 ideas cruzando pilares propios con 8 formatos probados |
| `niche-research` | charlie947 · MIT | 20 historias del nicho en 7 días, con fecha y enlace verificados |

### Escritura y gancho
| Skill | Origen | Función |
|---|---|---|
| `hook-generator` | charlie947 · MIT | 6 ganchos de dos líneas: apertura de 40 caracteres + contraste |
| `post-writer` | charlie947 · MIT | Redactar en la voz del usuario a partir de notas o transcripciones |
| `post-formatter` | charlie947 · MIT | PAS, AIDA, BAB, STAR o SLAY con formato móvil y límite de líneas |
| `pinned-comment` | charlie947 · MIT | Comentario fijado con gancho y su prompt de imagen |
| `quote-post` | charlie947 · MIT | Cita corta original y pieza que la acompaña |
| `community-marketing` | coreyhaines · MIT | Conversación y comunidad, no sólo emisión |
| `influencer-marketing` | coreyhaines · MIT | Creadores y colaboraciones con criterio de encaje |

### Voz
| Skill | Origen | Función |
|---|---|---|
| `voice-builder` | charlie947 · MIT | Construye `about-me.md` y `voice.md` desde entrevista y muestras |
| `newsletter-voice` | charlie947 · MIT | Voz específica de newsletter; compartida con Redacción Publicitaria |

### Piezas visuales
| Skill | Origen | Función |
|---|---|---|
| `graphic-designer` | charlie947 · MIT | Decide HTML/CSS estructurado o infografía IA; exporta PNG verificado |
| `gemini-carousel` | charlie947 · MIT | Carrusel 1080×1350 con puerta de aprobación entre brief y generación |
| `gemini-infographic` | charlie947 · MIT | Infografía de pizarra a mano, con brief estructurado |
| `reels-scripting` | charlie947 · MIT | Guion de reel propio desde una referencia analizada |
| `social-video-editor` | local | Edición de video para redes: cortes, subtítulos, ritmo |

### Medición y perfil
| Skill | Origen | Función |
|---|---|---|
| `post-scorer` | charlie947 · MIT | Puntuar un borrador contra el historial real; fallback editorial etiquetado |
| `analytics-dashboard` | charlie947 · MIT | Export de LinkedIn → dashboard y 5 recomendaciones con datos |
| `profile-optimizer` | charlie947 · MIT | Perfil de LinkedIn que convierte: titular, about, destacados |

### Distribución
| Skill | Origen | Función |
|---|---|---|
| `typefully` | typefully · MIT | Redactar, programar y publicar en X, LinkedIn, Threads, Bluesky, Mastodon y Substack Notes |

## Fronteras que este departamento no cruza
- `ads`, `sms` → **Marketing Digital**. Pauta y canal directo de CRM no son orgánico.
- `video` (corey) → **Producción Audiovisual**. Pieza audiovisual completa, no post.
- `youtube-thumbnail` (charlie947) → **Producción Audiovisual**. Miniatura de YouTube, no feed
  social; se queda en el paquete y se usa desde allí cuando el canal lo exija.
- `copywriting`, `copy-editing` → **Redacción Publicitaria**. Aquí se consume su salida.

## Dependencias externas y credenciales
| Skill | Necesita | Sin ello |
|---|---|---|
| `typefully` | `TYPEFULLY_API_KEY` | Redacta y previsualiza; no publica |
| `post-scorer` | Historial propio o `APIFY_API_TOKEN` | Sólo puntuación editorial, declarada |
| `reels-scripting` | `APIFY_API_TOKEN` + `GOOGLE_AI_API_KEY` | Sólo con guion o transcripción aportados |
| `niche-research` | Acceso a búsqueda o navegador | No investiga; lo dice |
| `graphic-designer`, `gemini-carousel` | Renderizador de navegador | **Render pendiente** + instrucción de exportación |

Ninguna de estas ausencias se disimula: la skill declara qué le falta y entrega lo que sí puede.

## Nota de procedencia
Dos packs nuevos, ambos MIT y con commit fijado: `charlie947-social` en `10ca79c`
(Copyright © 2026 Charlie Hills) y `typefully-agent-skills` en `badd2a8`.
El repositorio que pidió el Señor, `typefully/typefully`, **no existe**; el oficial es
`typefully/agent-skills`. Sus parches declarados (`Nano Banana` → `Nano Banana Pro`) se aplican en
cada sincronización y quedan registrados en `skills/vendor/.provenance.json`.

## Traspasos
- **Entra de:** Branding (voz y territorio), Producción Audiovisual (material), Diseño Gráfico
  (piezas), Redacción (copy largo), Investigación (qué funciona y por qué).
- **Sale a:** Marketing Digital (lo orgánico que funciona se convierte en pauta), Research
  (lectura de resultados), SEO (contenido que se indexa), Producto (feedback de comunidad).
