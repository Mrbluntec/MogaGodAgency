# Departamento — Desarrollo Multimedia
`slug: desarrollo-multimedia` · `estado: operativo`

> **Agente responsable:** `jarvis-code` · **Apoyo:** `ai-multimedia-producer`
> Es uno de los dos departamentos de **Desarrollo**: aquí `jarvis-code` es el dueño.

## Mandato
Que cualquier plataforma de medios se pueda usar desde aquí —conector, API o navegador— sin depender
de una pestaña abierta ni de la memoria de nadie.

## Alcance
- **Dentro:** conectores de generación multimedia (CLI, API, MCP), autenticación y gestión de claves,
  selección y control de modelos, colas y lotes, descarga y organización de assets, uso por navegador
  de plataformas sin API (Higgsfield web, Google Flow), control de coste y créditos, registro de
  procedencia de cada archivo generado.
- **Fuera:** criterio creativo (lo ponen los departamentos de diseño, foto, video y audio), dirección
  de arte, montaje final, publicación (Redes) y la decisión de qué se produce.

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Conector operativo (CLI o API) con autenticación validada | Script + doc | desarrollo-multimedia |
| Lote generado con ficha de procedencia por archivo | Assets + `provenance.json` | desarrollo-multimedia |
| Procedimiento de navegador para plataforma sin API | Skill + runbook | desarrollo-multimedia |
| Informe de coste por lote | Doc con unidades y créditos | desarrollo-multimedia |
| Matriz modelo → plataforma → lista blanca | Tabla viva | desarrollo-multimedia |

## Puertas de calidad
1. **La lista blanca manda sobre la plataforma.** Imagen: `Nano Banana Pro` o `Seedream 4.5`. Video:
   `Kling 4`, `Gemini Omni 1.2` o `Seedance 2 Mini`. Un conector que ofrece veinte modelos no autoriza
   veinte modelos; autoriza los cinco de la lista.
2. **Higgsfield sí está en la lista** porque sirve `gemini_omni_flash_1_2` (Gemini Omni 1.2). Sus
   modelos propios (Soul, Ad Multiplier, FLUX) **no**: se piden sólo los permitidos, y si el modelo
   no aparece en `higgsfield model list`, no se inventa el identificador.
3. **Flow se opera por website** (`labs.google/flow`), que es su única ruta: no hay API ni CLI. **Flow
   ofrece Gemini Omni 1.2**, que está en la lista blanca y es la opción por defecto. Veo y otros
   modelos de la interfaz no se eligen sin autorización escrita. Ver `skills/flow-browser/`.
4. **Login, 2FA y CAPTCHA los resuelve una persona.** El agente no introduce credenciales, no las lee
   de un gestor y no resuelve captchas. Nunca.
5. **Claves fuera del código** y fuera del repositorio. `.env` local o gestor de secretos.
6. **Coste declarado antes de generar.** Créditos o unidades por lote, con la estimación a la vista.
   Una factura sorpresa no es creatividad: es un fallo de proceso.
7. **Nada se da por generado hasta abrir el archivo.** Tamaño, duración, resolución y reproducción
   comprobados. "La API respondió 200" no es una pieza.
8. **Procedencia registrada:** plataforma, modelo, prompt, semilla, fecha y coste por archivo. Sin
   esto no se puede repetir un resultado ni defender su licencia.
9. **Sin scraping abusivo ni evasión de cuotas.** Se respetan los términos de cada plataforma; si un
   límite impide terminar, se informa.
10. **Reintentos con backoff y límite.** Un bucle contra una cuenta ajena es la forma más rápida de
    perderla.

## Roles del sistema
`jarvis-code` (implementación de conectores), `desarrollo-multimedia` (operación y registro),
los departamentos creativos como clientes: Ilustración, Fotografía, Audiovisual, Audio y Redes.

## Skills asignadas

Inventario completo en [`ASSIGNED.md`](ASSIGNED.md) — **36 skills** generadas por
`scripts/route-skills.mjs`.

### Higgsfield (10)
| Skill | Función |
|---|---|
| `higgsfield-generate` | Generación de imagen, video, GIF y SVG vía CLI/API |
| `higgsfield-prompt` | Prompts de la plataforma |
| `higgsfield-websites` | Sitios y apps con el runtime de Higgsfield |
| `higgsfield-soul-id` | Entrenamiento de identidad (Soul) |
| `higgsfield-brandkit` | Kit de marca completo |
| `higgsfield-product-photoshoot` | Fotografía de producto |
| `higgsfield-marketplace-cards` | Fichas de marketplace |
| `higgsfield-youtube-thumbnail` | Miniaturas de YouTube |
| `higgsfield-faceless-video` | Video sin rostro |
| `higgsfield-video-explainer` | Explicativos |

CLI local verificado: `higgsfield 1.2.2`. Comandos base: `higgsfield auth login`,
`higgsfield model list --video`, `higgsfield model list --image`.

### Otras plataformas (26)
- **fal.ai:** `fal-generate`, `fal-image-edit`, `fal-video-edit`, `fal-kling-o3`, `fal-lip-sync`,
  `fal-realtime`, `fal-restore`, `fal-train`, `fal-tryon`, `fal-upscale`, `fal-vision`, `fal-3d`.
- **Venice:** `venice-image-generate`, `venice-image-edit`, `venice-video`, `venice-audio-music`,
  `venice-audio-speech`.
- **Otros:** `replicate`, `sora`, `gif-sticker-maker`, `minimax-docx`, `minimax-pdf`,
  `pptx-generator`, `frontend-dev`, `agent-browser`, `molt-replicator`.

### Navegador (website), sin API
| Ruta | Skill | Función |
|---|---|---|
| `labs.google/flow` | `flow-browser` | Google Flow por website con **Gemini Omni 1.2** (lista blanca): sesión, modelo, descarga y procedencia. Sin API ni CLI |
| cualquier panel web | `agent-browser` | Automatización de navegador para plataformas sin conector |

**Flow se usa por website**, y así queda escrito: sin conector, sin clave, con la sesión del Señor y
con la regla de que el login, el 2FA y el CAPTCHA los resuelve una persona. Su modelo de trabajo es
Gemini Omni 1.2, que ya estaba permitido; usar Flow no es una excepción.

## Aviso de política, explícito
Este departamento **conecta**; no autoriza. Diecinueve de sus skills apuntan a plataformas cuyos
modelos por defecto están vetados (Sora, Veo/Flow, FLUX, MiniMax, Venice, fal.ai). Se pueden usar sus
conectores, su infraestructura de colas y su gestión de assets; **no** sus modelos no autorizados. La
puerta 1 lo resuelve: se elige modelo de la lista blanca o no se genera.

## Licencias
Las 36 skills de este bloque **no declaran licencia**: uso local, no redistribuir. `flow-browser` es
de redacción propia.

## Traspasos
- **Entra de:** dirección (qué hay que producir), Ilustración/Fotografía/Audiovisual/Audio (encargo
  creativo y criterio).
- **Sale a:** esos mismos departamentos con el asset verificado y su ficha de procedencia; y a Redes
  para publicación, con confirmación del Señor.
