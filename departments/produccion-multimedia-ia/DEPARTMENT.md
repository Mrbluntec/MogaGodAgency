# Departamento — Producción Multimedia por IA
`slug: produccion-multimedia-ia` · `estado: operativo`

> **Agente responsable:** `ai-multimedia-producer` · **Apoyo:** `motion-vfx-master`, `audio-sound-architect`

## Mandato
Convertir un guion aprobado en archivos: voz, video, avatar y sonido. Assets terminados, con nombre y
procedencia, listos para montaje.

## Alcance
- **Dentro:** locución sintética, diseño de SFX y foley, video generativo, control de cámara, avatares
  con lip-sync, escenas por keyframes, descarga y organización de assets, ficha de procedencia.
- **Fuera:** dirección creativa y guion (Redacción / Dirección), montaje y mezcla final (Producción
  Audiovisual / Audio), publicación (Redes), conectores e infraestructura (Desarrollo Multimedia, 18).

## Diferencia con el departamento 18
El 18 **conecta** —CLI, API, autenticación, colas, coste—. Este **produce**: elige motor, escribe el
prompt, genera, verifica y entrega. Si el 18 es la sala de máquinas, este es el plató.

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Locución aprobada | WAV + guion fonético | `ai-multimedia-producer` |
| Set de SFX con hoja de cues | WAV + tabla | `ai-multimedia-producer` |
| Escenas de video generadas | MP4 por escena | `ai-multimedia-producer` |
| Avatar con lip-sync | MP4 + audio fuente | `ai-multimedia-producer` |
| Ficha de procedencia por asset | `CHANGELOG_LOG.md` | `ai-multimedia-producer` |

## Puertas de calidad
1. **Guion aprobado antes de generar.** Sin guion no hay prompt, y sin prompt no hay asset.
2. **Audio primero.** La voz se aprueba antes de tocar el video; el avatar se sincroniza al audio ya
   generado, nunca al revés.
3. **Modelo permitido:** imagen `Nano Banana Pro` / `Seedream 4.5`; video `Kling 4`,
   `Gemini Omni 1.2`, `Seedance 2 Mini`. Flow y Higgsfield quedan dentro cuando sirven esos modelos.
4. **Sesión humana.** Login, 2FA y CAPTCHA los resuelve el Señor.
5. **Coste declarado antes de generar** —créditos o minutos—. Si el plan no alcanza, se dice.
6. **Nada se entrega sin abrirlo:** duración, aspecto, resolución y frames de los extremos revisados.
7. **Nomenclatura fija:** `escena_01_flow.mp4`, `escena_02_higgsfield.mp4`, `avatar_01.mp4`,
   `voz_01.wav`, `sfx_puerta_01.wav`.
8. **Procedencia registrada:** motor, modelo, prompt, semilla, fecha y ruta. Sin esto no se repite ni
   se defiende.
9. **Voz clonada sólo con consentimiento escrito** del titular.
10. **Publicar no es de este departamento.** Se entrega a montaje y de ahí a Redes, con confirmación.

## Roles del sistema
`ai-multimedia-producer` (ejecución), `creative-director` (guion y dirección), `audio-sound-architect`
(mezcla y loudness), `motion-vfx-master` (montaje y motion), `jarvis-code` (automatización del pipeline).

## Skills asignadas
| Módulo | Ruta | Función |
|---|---|---|
| `higgsfield-web` | `skills/ai-multimedia/higgsfield-web/` | Higgsfield por CLI o web: presets de cámara, imagen→video, descarga |
| `flow-web` | `skills/ai-multimedia/flow-web/` | Google Flow por website: escenas, keyframes, export con Gemini Omni 1.2 |
| `heygen-avatar` | `skills/ai-multimedia/heygen-avatar/` | Avatar y lip-sync exacto sobre el audio generado |
| `fish-audio-voice` | `skills/ai-multimedia/fish-audio-voice/` | Guion fonético, pausas y bloques de voz |
| `elevenlabs-sfx` | `skills/ai-multimedia/elevenlabs-sfx/` | SFX, foley, stings y mezcla con niveles medidos |

Los cinco módulos viven en una **colección** (`skills/ai-multimedia/`); `sync-env.sh` enlaza cada
módulo por separado, de modo que cualquier cliente los comparte sin copiar el árbol.

## Oficina virtual
Este departamento **define el estado** de su estación: qué motor está activo (`fish-audio`, `flow-web`,
`higgsfield`, `heygen`), qué escena y qué texto muestra el badge. La **construcción 3D de la isla es
del departamento 16 (Diseño 3D)**: geometría, materiales, luces, LOD y presupuesto de rendimiento. El
cableado del bus corre por el 18. Reparto explícito para que nadie modele a ciegas ni invente estados.

## Traspasos
- **Entra de:** Redacción (guion), Dirección (brief), Branding (voz y estilo).
- **Sale a:** Producción Audiovisual (escenas y avatar para montaje), Audio (mezcla final), Redes
  (piezas terminadas, con confirmación).
