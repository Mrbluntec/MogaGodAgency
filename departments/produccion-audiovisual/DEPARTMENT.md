# Departamento — Producción Audiovisual
`slug: produccion-audiovisual` · `estado: operativo`

> **Agente responsable:** `audiovisual-analyst` · **Apoyo:** `motion-vfx-master`, `visual-trend-architect`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Piezas en movimiento que retienen hasta el final y se entienden sin sonido. Si el espectador tiene
que esperar a que se lo expliquen, el montaje falló.

## Alcance
- **Dentro:** guion y escaleta audiovisual, montaje de formato corto y largo, corte de silencios,
  subtitulado y quema de captions, reencuadre por plataforma, b-roll, etalonaje y LUTs, mezcla de
  audio y loudness, doblaje, exportación, control de calidad y kit de publicación.
- **Fuera:** identidad y dirección de arte (Branding / Diseño Gráfico), redacción de piezas largas
  (Redacción Publicitaria), pauta y distribución pagada (Marketing Digital), animación de marca
  (Motion).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Escaleta y guion audiovisual | Doc con tiempos | produccion-audiovisual |
| Corte con silencios eliminados | MP4 + EDL/XML | produccion-audiovisual |
| Pieza final por plataforma (9:16, 1:1, 16:9) | MP4 por formato | produccion-audiovisual |
| Subtítulos | `.srt` + versión quemada | produccion-audiovisual |
| Informe de QC (loudness, duración, frames revisados) | Doc con cifras | produccion-audiovisual |
| Kit de publicación (miniatura, título, caption, hora) | Carpeta + doc | produccion-audiovisual |
| Versión doblada | MP4 + pista | produccion-audiovisual |

## Puertas de calidad
1. **Nada se entrega sin verlo.** Render terminado, frames extraídos y revisados (contact sheet por
   beat). "Debería verse bien" no es un control de calidad; es una esperanza.
2. **Loudness medido:** −14 LUFS para redes, −16 LUFS para web y podcast, con verdadero pico por
   debajo de −1 dBFS. Se mide con `ffmpeg`/`ebur128`, no se estima.
3. **Subtítulos verificados contra el audio.** Whisper sin revisión humana es un generador de
   erratas elegante. Palabra por palabra, nombres propios y cifras comprobados.
4. **Corte de silencios con umbral declarado.** −35 dB y 0,25 s por defecto; si se cambia, se dice.
   Un corte agresivo convierte una entrevista en un tartamudeo.
5. **Reencuadre, no recorte.** Pasar de 16:9 a 9:16 exige recomponer: sujeto, aire y textos. Un
   centro recortado decapita al protagonista.
6. **Modelos permitidos.** Imagen: sólo `Nano Banana Pro` o `Seedream 4.5`. Video: sólo `Kling 4`,
   `Gemini Omni 1.2` o `Seedance 2 Mini`.
7. **`media-use` con radio de acción limitado.** Se usan sus partes de etalonaje (LUTs), mezcla de
   audio, transcripción y recortes. Sus rutas de generación —avatar y video HeyGen, imágenes FLUX
   locales— **no** están en la lista blanca: quedan bloqueadas salvo autorización explícita del Señor.
8. **Publicar es irreversible.** `publish` no sube ni programa nada sin confirmación explícita, con
   cuenta, plataforma y hora a la vista. Es envío a terceros.
9. **Coste declarado antes de gastar.** Treg, ElevenLabs y cualquier API de pago se anuncian con
   estimación antes de la llamada. Sorpresas en la factura no son creatividad.
10. **Licencias de audio y fuentes.** Música y SFX con licencia verificable; tipografías con licencia.
    Un proyecto bloqueado por un reclamo es un proyecto fallido.

## Roles del sistema
`motion-vfx-master` (montaje y efectos), `audiovisual-analyst` (por qué retiene o no),
`redacción-publicitaria` (guion y voz), `audio-sound-architect` (mezcla y locución),
`jarvis-code` (automatización de render y pipelines).

## Skills asignadas

### Cadena de montaje
| Skill | Origen | Función |
|---|---|---|
| `ffmpeg-skill` | kajisho · MIT | 42 herramientas FFmpeg con contrato y MCP: silencios, escenas, loudness, captions, reencuadre, export |
| `video-pipeline` | local | Orquesta ingesta → recorte → gráficos → export sobre un `manifest.json` |
| `video-ingest` | local | Sondea con `ffprobe` y normaliza formato, resolución, fps y audio |
| `video-trim` | local | Recorta por silencio, cambio de plano, palabra clave o tramos manuales |
| `video-graphics` | local | Compone rótulos, lower thirds, capítulos y CTA |
| `video-render` | local | Exporta por plataforma con codec, bitrate y MD5 de cada salida |
| `video-shotcraft` | local | Recetas de plano y 2.5D sobre material real |
| `video-hyperframes` | local | Animación continua compatible con HyperFrames |
| `hyperframes` | hyperframes · Apache-2.0 | Editor HTML→video: timeline seekeada por frames, renders idénticos |

### Formato corto
| Skill | Origen | Función |
|---|---|---|
| `editing` | melvynx · MIT | Router de todo trabajo de video y continuación del proyecto en curso |
| `short-editing` | melvynx · MIT | Edición completa 1080×1920 con motor propio, whisper.cpp y −14 LUFS |
| `clips` | melvynx · MIT | Largo → cortos que se sostienen solos (20–60 s) |
| `broll` | melvynx · MIT | Biblioteca de b-roll propia, escaneada con `ffprobe` y etiquetada |
| `steal` | melvynx · MIT | Copia un estilo midiéndolo con `ffmpeg`, no mirándolo |
| `outliers` | melvynx · MIT | Outliers de Instagram y TikTok convertidos en guiones de rehacer |
| `studio-script` | melvynx · MIT | Guiones cortos con ganchos puntuados y pase de humanización |
| `short-translate` | melvynx · MIT | Doblaje con voz clonada (ElevenLabs) y captions en el idioma nuevo |
| `video-agent` | local · MIT | Storyboard, shot list y dirección de prompts de video |

### Acabado
| Skill | Origen | Función |
|---|---|---|
| `media-use` | hyperframes · Apache-2.0 | Etalonaje con LUTs, mezcla de audio, transcripción y recortes |
| `color-motion` | local | Gradación, interpolación en OKLCH y deriva de gamma en render |
| `sound-design` | local | Diseño sonoro procedural contra la línea de tiempo |
| `sound-effects` | local | Pase de sonido medido: cue list, beat, −16 LUFS verificado |
| `multimedia-accessibility` | local | Subtítulos, transcripción y audiodescripción |
| `motion-broll` | local | B-roll de motion graphics en un solo trazo continuo |
| `beat-sync-editing` | local | Corte a ritmo, J-cut/L-cut y rampas de velocidad |

### Subtitulado y transcripción
| Skill | Origen | Función |
|---|---|---|
| `transcribe` | local | Transcripción con diarización e identificación de hablantes |
| `embedded-captions` | local | Captions incrustadas para talking-head, con temas y modos propios |
| `captions-overlay` | local | Doctrina del overlay: qué palabra cae, dónde y en qué momento |
| `talking-head-recut` | local | Reempaqueta entrevista o podcast con captions diseñadas y tarjetas |

### Fuentes y recorte
| Skill | Origen | Función |
|---|---|---|
| `youtube-clipper` | local | Clips desde YouTube con flujo automático |
| `adobe-edit-quick-cut` | local · Apache-2.0 | Sizzle reel con Adobe Quick Cut (widgets MCP de Adobe) |
| `adobe-create-social-variations` | local · Apache-2.0 | Variaciones por plataforma: recorte, resize y export de imagen y video |

### Publicación y escritorio
| Skill | Origen | Función |
|---|---|---|
| `publish` | melvynx · MIT | Kit de publicación; sube solo tras confirmación, vía Treg |
| `studio-setup` | melvynx · MIT | Instalación del estudio: herramientas, motor, voz, estilo |
| `flue-premiere` | local | Opera Premiere Pro desde el shell con ExtendScript, sin MCP |
| `flue` | local | Núcleo del puente y adapters (Premiere, AE, Audition, Blender y otros) |

## No asignadas, con motivo
| Skill | Motivo |
|---|---|
| `codex-images` | Genera imágenes con Codex; la lista blanca exige `Nano Banana Pro` o `Seedream 4.5`. Su oficio —thumbnails, covers, stills— se reutiliza con el modelo permitido |
| `vox` | Genera las capas de papel con Codex; misma objeción. El guion de animación sirve, el motor no |
| `insta-audit` | Mide cuentas de Instagram: es de **Redes Sociales**, no de producción |

## Fronteras que este departamento no cruza
- `logo-animation`, `frame-logo-outro`, `motion-*` de marca → **Animación y Motion**.
- `reels-scripting` → **Redes Sociales** (guion de reel desde referencia).
- `ad-creative`, `poster-agent` → **Diseño Gráfico**.
- `flue-after-effects`, `flue-illustrator` → sus departamentos cuando abran (Motion y Diseño ya lo están).

## Nota de procedencia
Tres packs nuevos, todos con commit fijado: `kajisho-ffmpeg` (`5055a42`, MIT), `melvynx-video`
(`f454292`, MIT) y `hyperframes-media` (`7658831`, Apache-2.0). Del repositorio de HyperFrames se
toman **dos** skills, `media-use` y `hyperframes`, porque la primera referencia
`../hyperframes/references/plugin-installation.md` y el CLI se invoca desde la segunda: empaquetar
`media-use` sola habría dejado un enlace roto y un comando imposible.

`ffmpeg-skill` es un repositorio que **es** la skill (`SKILL.md` en la raíz): entra con `single: true`
y con `exclude_paths` para no arrastrar 50 MB de documentación, tests y demos.

**Dieciséis skills locales** de este bloque no declaran licencia: uso local, no redistribuible. Sólo
`adobe-edit-quick-cut` y `adobe-create-social-variations` son Apache-2.0. Flue es MIT según su
repositorio, pero la copia instalada no lo dice en el frontmatter y no se asume.

`talking-head-recut` declara en su `NOTICE.md` que está adaptada de `notedit/vtake-skills`, con
transcripción repuntada a Whisper local y sin el outro de marca ajeno. Se conserva el aviso.

**Barrido de los entornos:** se revisaron las skills instaladas en OpenCode, Claude Code, Codex y
Antigravity. De 121 candidatas por palabra clave, la mayoría no era de este departamento (SwiftUI,
Twilio, plantillas de deck) o eran generadores de modelo vetado (`sora`, `venice-video`,
`replicate`, `codex-images`, `vox`). Entraron las siete que cubren huecos reales; el resto se queda
donde está y se usa desde su departamento.

## Traspasos
- **Entra de:** Redacción (guion), Motion (gráficos y rótulos), Audio (mezcla y locución),
  Diseño Gráfico (piezas para insertar).
- **Sale a:** Redes Sociales y Marketing Digital (piezas por plataforma) y a Moga para autorización
  de publicación.
