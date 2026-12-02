# Departamento — Producción de Audio y Música
`slug: produccion-audio-musica` · `estado: operativo`

> **Agente responsable:** `audio-sound-architect` · **Apoyo:** `motion-vfx-master`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Sonido que sostiene la imagen y se entiende a la primera escucha, en un altavoz de cocina.

## Alcance
- **Dentro:** composición musical, letra y estructura de canción, ingeniería de mezcla y mastering,
  diseño de efectos (SFX), locución y síntesis de voz, doblaje, transcripción, aislamiento de voz,
  podcasts, jingles y entrega medida por plataforma.
- **Fuera:** montaje de video (Producción Audiovisual), jingle como pieza de campaña (Marketing
  decide el mensaje; aquí se produce el audio), partitura orquestal escrita a mano.

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Tema musical con estructura y stems | WAV/MP3 + stems | produccion-audio-musica |
| Letra con métrica y rimas revisadas | Doc | produccion-audio-musica |
| Mezcla y máster con objetivo de loudness | WAV + informe de medición | produccion-audio-musica |
| Kit de SFX | WAV por evento, normalizado | produccion-audio-musica |
| Locución o voz sintetizada | WAV + texto fuente | produccion-audio-musica |
| Versión doblada | WAV/MP4 + pista | produccion-audio-musica |

## Puertas de calidad
1. **Loudness medido, no estimado.** −14 LUFS para streaming y redes, −16 LUFS para podcast y web,
   con pico real por debajo de −1 dBFS. Se mide con medidor, no con el oído cansado.
2. **Nada de clipping.** Un limitador que "suena más fuerte" porque satura es un defecto, no una
   decisión de mezcla.
3. **Stems entregados** además del máster. Sin stems no hay reedición posible y el cliente vuelve a
   pagar la mezcla por un cambio de diez segundos.
4. **Letra revisada por métrica y sílabas**, no sólo por rima. Una letra que no cabe en el compás no
   se arregla con Auto-Tune.
5. **Licencia de cada sonido.** Música y SFX con procedencia verificable. Un reclamo de derechos
   tumba la campaña, no el archivo.
6. **Voz sintetizada declarada.** Si la locución es TTS o clonada, se dice y se conserva el
   consentimiento de la voz original.
7. **Referencia de escucha declarada:** altavoz de móvil, auriculares y coche. La mezcla se comprueba
   donde se va a oír, no sólo en los monitores del estudio.
8. **Nombres y cifras comprobados** en la locución. Un número mal pronunciado en un anuncio es un
   error de producto.

## Roles del sistema
`audio-sound-architect` (ejecución, mezcla y máster), `creative-director` (concepto y tono),
`motion-vfx-master` (sincronía con imagen), `redacción-publicitaria` (letra y locución),
`jarvis-code` (medición de loudness y automatización de entrega).

## Skills asignadas

### ElevenLabs (pack `elevenlabs-skills`, 7 · MIT)
| Skill | Función |
|---|---|
| `music` | Composición musical por API (`music.compose`) |
| `sound-effects-11l` | Diseño de efectos sonoros (renombrada al colisionar con la local) |
| `text-to-speech` | Síntesis de voz con control de voz y estilo |
| `dubbing` | Doblaje a otro idioma |
| `speech-to-text` | Transcripción |
| `voice-changer` | Cambio de voz |
| `voice-isolator` | Aislamiento de voz sobre fondo ruidoso |

Todas exigen clave de API de ElevenLabs: sin clave se planifica y se redacta, no se genera. Y no se
finge una generación que no ocurrió.

### Ingeniería musical (pack `bitwize-music`, 61 · CC0)
| Familia | Ejemplos | Función |
|---|---|---|
| Composición | `lyric-writer`, `lyric-refiner`, `lyric-reviewer`, `genre-creator`, `album-conceptualizer` | Letra, métrica, género y concepto de álbum |
| Producción | `suno-engineer`, `suno-voice`, `sound-effects-bw`, `mix-engineer`, `mastering-engineer` | Prompts de Suno, SFX, mezcla y máster con objetivos de LUFS |
| Control | `check-take`, `edit-take`, `next-step`, `health-check`, `plagiarism-checker`, `explicit-checker`, `pronunciation-specialist` | Tomas, continuidad, calidad y revisión legal |
| Investigación | `researchers-*`, `verify-sources` | Documentación previa cuando la canción se basa en hechos |
| Publicación | `release-kit`, `release-director`, `promo-writer`, `album-art-director` | Kit de lanzamiento; la portada la ejecuta Diseño Gráfico |

Es una suite de 61 piezas; se usan por familia, no todas en cada encargo.

### Local
| Skill | Origen | Función |
|---|---|---|
| `sound-design` | local | Diseño sonoro procedural contra la línea de tiempo |
| `sound-effects` | local | Cue list y pase medido de SFX |
| `speech` | local | Locución y voiceover por API |
| `suno-composer-v2` | local | Letra y prompt optimizado para Suno |
| `music-to-video` | local | Convierte una pista en pieza audiovisual |
| `voice-interaction` | local | Diseño de interacción por voz accesible |
| `flue-audition` | local | Opera Audition con ExtendScript: limpieza, restauración y export desde el shell |

**Tres skills llamadas `sound-effects`.** El empaquetador resolvió la colisión sin sobrescribir:
`sound-effects` (local, pase medido sobre la línea de tiempo), `sound-effects-11l` (ElevenLabs, diseño
por API) y `sound-effects-bw` (bitwize, dentro del flujo de álbum). Se elige por contexto, no por
costumbre.

## Nota de licencias
`bitwize-music` es **CC0-1.0**: sin obligación de atribución, se conserva por cortesía. `elevenlabs`
es MIT, pero su uso real depende de la cuenta y del plan contratado. Las locales `speech`,
`suno-composer-v2`, `music-to-video` y `voice-interaction` **no declaran licencia**: uso local.

## Traspasos
- **Entra de:** Redacción (guion y letra), Branding (tono), Producción Audiovisual (imagen a la que
  se ajusta el sonido).
- **Sale a:** Producción Audiovisual (mezcla final), Motion (ritmo y beats), Redes Sociales (audio de
  pieza), Marketing (jingle de campaña).
