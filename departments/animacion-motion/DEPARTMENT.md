# Departamento — Animación y Motion
`slug: animacion-motion` · `estado: operativo`

> **Agente responsable:** `motion-vfx-master` · **Apoyo:** `visual-trend-architect`, `ai-multimedia-producer`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Movimiento con intención. Si algo se mueve sin decir nada, se queda quieto.

## Alcance
- **Dentro:** motion graphics, animación de marca y logotipo, tipografía cinética, micro-interacciones
  de producto, transiciones, Lottie, Remotion, GSAP, HyperFrames, After Effects por puente,
  storyboards de movimiento y verificación frame a frame.
- **Fuera:** montaje de video y piezas de formato corto (Producción Audiovisual), arte estático
  (Ilustración / Diseño Gráfico), 3D de assets (3D y Juegos), sonido (Audio).

## Biblioteca de referencia
Para texto animado, antes de proponer: `library/visual-patterns/CATALOGO-TEXTO-CINETICO.md` (patrones
`PAT-MOT` con receta de After Effects y fichas `REF-MOT` con tiempos).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Storyboard de movimiento con tiempos en frames | Doc + frames | animacion-motion |
| Pieza renderizada (MP4 / WebM / GIF) | Archivo + ajustes de export | animacion-motion |
| Animación web (GSAP/Framer/CSS) | Código + demo | animacion-motion |
| Lottie optimizado | `.json` verificado | animacion-motion |
| Logo reveal y pack de marca animada | MP4 + fuente editable | animacion-motion |
| Informe de verificación por frames | Contact sheet + notas | animacion-motion |

## Puertas de calidad
1. **Nada de interpolación lineal plana.** Todo movimiento entra y sale con easing declarado
   (spring, bezier, curva con intención). Lo exige el pack de haidrrrry y es correcto: el lineal
   plano es el ruido por defecto de la animación automática.
2. **Coreografía escalonada.** Los elementos no arrancan todos a la vez: 3–6 frames entre ellos, con
   jerarquía —lo importante se mueve primero.
3. **Bucle de verificación obligatorio.** Renderizar → extraer frames → inspeccionar → corregir →
   volver a renderizar. Una animación no se aprueba mirando el preview: se aprueba mirando frames.
4. **Grano, viñeta y textura sólo si sirven a la pieza.** El pack los pide por defecto; aquí se
   justifican o se quitan.
5. **Duración y fps declarados antes de animar**, con ritmo o BPM si hay música.
6. **Lottie: sólo lo que Bodymovin exporta.** Sin efectos nativos no exportables; peso optimizado.
7. **`prefers-reduced-motion`** en toda animación de interfaz, con versión estática funcional.
8. **Sesenta frames por segundo no arreglan una mala curva.** El rendimiento se mide (frame time),
   no se promete.
9. **Nada sale sin abrirse.** Frames extraídos y revisados; sin renderizador, estado **render
   pendiente**.

## Roles del sistema
`motion-vfx-master` (ejecución y timing), `creative-director` (concepto y dirección de arte),
`audiovisual-analyst` (por qué retiene o no), `audio-sound-architect` (ritmo y beats),
`jarvis-code` (implementación web y build de Lottie).

## Skills asignadas

### Remotion y programático
| Skill | Origen | Función |
|---|---|---|
| `remotion-motion-graphics` | haidrrrry · MIT | 17 patrones de movimiento, springs, coreografía, grano/viñeta y bucle de verificación con FFmpeg |
| `remotion-best-practices`, `remotion-create`, `remotion-captions`, `remotion-render` | remotion-dev | Creación, captions dinámicos, render y buenas prácticas oficiales |
| `remotion-multimedia`, `remotion-maps`, `remotion-interactivity`, `remotion-markup`, `remotion-studio`, `remotion-saas`, `remotion-upgrade`, `remotion-docs`, `remotion-license` | remotion-dev | Multimedia, mapas, interacción, markup, Studio, SaaS, actualización, documentación y licencia |

### Web e interacción
| Skill | Origen | Función |
|---|---|---|
| `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react`, `gsap-plugins`, `gsap-utils`, `gsap-performance`, `gsap-frameworks` | local · MIT | Suite oficial de GSAP: easings, timelines, scroll, React y rendimiento |
| `motion-lab` | local · MIT | 160 casos de animación web con parámetros e índice |
| `oil-motion` | local · MIT | Compila scroll, puntero y arrastre a animación |
| `animate` | local · MIT | Easing, springs, interrupción y salidas en interfaces |

### Marca y piezas
| Skill | Origen | Función |
|---|---|---|
| `logo-animation` | local | Reveal de logo, stinger, splash y loader en bucle |
| `frame-logo-outro` | local | Ensamblaje segmentado, bloom y tagline |
| `vfx-text-cursor` | local | Estela de cursor, rayos cromáticos y flare para tipografía cinética |
| `motion-doctrine` | local | Ley de movimiento que se carga antes de componer |

### After Effects
| Skill | Origen | Función |
|---|---|---|
| `flue-after-effects` | local | Control de AE por shell con ExtendScript, sin MCP |

### Ya empaquetadas y compartidas
`motion-design`, `motion-art-direction`, `beat-sync-editing`, `color-motion`, `shot-composition`,
`review-loop`, `animate-react`. `motion-broll` pertenece a Producción Audiovisual.

## Cobertura verificada
Inventario de los cinco entornos (OpenCode, Claude Code, Codex, Antigravity, agents): **118 skills** con
perfil de animación por nombre o descripción. **110 están asignadas a este departamento.** El resto no
es animación o pertenece a otro dueño, y se dice cuál:

| Fuera, con motivo | Dónde |
|---|---|
| `shorts`, `video-graphics`, `video-hyperframes`, `video-shotcraft`, `general-video`, `talking-head-recut`, `onetake`, `codex-video-editor`, `primer-reel` | Producción Audiovisual: montaje y piezas |
| `sound-design`, `sound-effects`, `music-to-video` | Producción de Audio |
| `rigging`, `unreal-export`, `stop-motion-craft-style`, `shader-dev` | Diseño 3D |
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry` | Producción Audiovisual: motor de video |
| `apple-*`, `figma*`, `ui-ux-pro-max`, `impeccable`, `web-design-guidelines`, `frontend-skill`, `modern-web-guidance` | Interfaz, no animación: falsos positivos de la búsqueda |
| `moga-god-agent`, `moga-reel-animation`, `mem-search`, `timeline-report`, `weekly-digests`, `ccs-align`, `state-machine`, `audit` | Sistema: infraestructura del agente |

El traslado se hizo con **overrides explícitos por nombre** en `scripts/route-skills.mjs`, no cambiando
la regex: así el movimiento es auditable y no un efecto colateral. **Ninguna skill del paquete queda
sin departamento** — el reparto cubre las 1.779.

## Nota de licencias
`remotion-dev/skills` **no declara licencia**: uso local, no redistribuible. Además Remotion tiene su
propio modelo de licencia por empresa —la skill `remotion-license` explica cuál aplica—, y eso es
independiente de que el texto de la skill sea libre. Los `gsap-*` y `motion-lab`/`oil-motion`/`animate`
sí declaran MIT.

## Traspasos
- **Entra de:** Branding (personalidad de marca), UX/UI (micro-interacciones), Diseño Gráfico (pieza
  estática que se anima), Audio (ritmo y beats).
- **Sale a:** Producción Audiovisual (cuando el motion es parte de un montaje), Redes Sociales
  (piezas animadas), jarvis-code (implementación web).
