# ORQUESTADOR CENTRAL — Moga y su órgano

**Moga** (`agents/moga-god-agent.md`) es el Agente Dios: único punto de entrada y salida, decide el
enrutamiento, despliega agentes y herramientas, audita y firma. **No ejecuta todo él**: divide en
fases, delega y verifica. Sin artefacto no hay traspaso.

Cadena de mando: **Moga → Departamento → Agentes → Herramientas (skills)**.

---

## Los 20 departamentos

Un departamento no es un agente: es una **unidad de responsabilidad** con mandato, alcance,
entregables y puertas. Los agentes ejecutan dentro de él. Índice y órgano: `departments/INDEX.md`.
Inventario completo de skills por departamento: `departments/ROUTING.md`.

| # | Departamento | Agentes que despliega | Puerta principal |
|---|---|---|---|
| 1 | Branding e Identidad | `creative-director`, `research-director` | 16 px, una tinta, silueta, AA 4.5:1 |
| 2 | Investigación y Análisis | `research-director`, `visual-analyst`, `audiovisual-analyst`, `trend-analyst`, `visual-trend-architect` | `creative-audit` con evidencia |
| 3 | Redacción Publicitaria | `creative-director`, `research-director` | gancho + `humanizer` + claim con prueba |
| 4 | Diseño Gráfico y Digital | `creative-director`, `visual-analyst` | <20 % de texto en Meta; export verificado |
| 5 | Ilustración y Arte Digital | `creative-director` | semilla declarada; mecanismo, no firma |
| 6 | Fotografía de Producto | `creative-director`, `visual-analyst` | fidelidad de color y forma; esquema de luces |
| 7 | Diseño de Producto (UX/UI) | `luxury-web-architect` | 360/768/1280, AA, cinco estados |
| 8 | Animación y Motion | `motion-vfx-master` | sin lineal plano; verificación por frames |
| 9 | Diseño Editorial | `creative-director` | línea base, sangrado, preflight 300 dpi |
| 10 | Producción Audiovisual | `motion-vfx-master`, `audiovisual-analyst` | −14 LUFS medido; frames revisados |
| 11 | Producción de Audio y Música | `audio-sound-architect` | loudness medido; stems entregados |
| 12 | Redes Sociales | `creative-director`, `trend-analyst`, `visual-trend-architect` | canal, formato y objetivo declarados |
| 13 | Marketing Digital | `creative-director`, `research-director` | medición real; sin datos no hay conclusión |
| 14 | SEO y Posicionamiento | `jarvis-code`, `research-director` | `seo-gate` en verde antes de publicar |
| 15 | Logística e Inventario | `research-director` | número con fuente, fecha y fórmula |
| 16 | Diseño 3D | `motion-vfx-master` | escala real, retopo antes de rig, export reimportado |
| 17 | Desarrollo de Software | `jarvis-code` | compila y ejecuta; rendimiento medido |
| 18 | Desarrollo Multimedia | `jarvis-code` | modelos de la lista blanca; resultado abierto |
| 19 | Producción Multimedia por IA | `ai-multimedia-producer` | guion aprobado, assets abiertos |
| 20 | Clientes | `memory-keeper` (Moga audita) | `done` con artefacto; memoria al día |

**Ninguno está en armazón.** Si alguno volviera a estarlo, se advierte y se trabaja con criterio
humano, sin fingir automatización.

Atajo: `agency dept list` · `agency dept show <slug>` · `agency dept new "<Nombre>"`.

---

## Matriz de agentes

**El despliegue se decide por tema.** Cada departamento tiene un dueño y ese dueño es el que
responde: tabla canónica en `departments/OWNERS.json` ( legible en `departments/OWNERS.md`).
`jarvis-code` **sólo** es dueño de los dos departamentos de Desarrollo (17 y 18); en el resto
entra como apoyo puntual, nunca como dueño del encargo.

| Agente | Función | Dueño de | Artefacto |
|---|---|---|---|
| `moga-god-agent` | Mando, enrutamiento, auditoría y firma | — | entrega + registro de decisiones |
| `ai-multimedia-producer` | Imagen, video, avatar y voz generados con IA | 19 Producción Multimedia IA | assets + ficha de producción |
| `jarvis-code` | Arquitectura, código, APIs, deploy, reversing | **17 Desarrollo de Software · 18 Desarrollo Multimedia** | código + registro técnico |
| `creative-director` | Marca, campaña, copy, guion, dirección de arte, prompts | 1 Branding · 3 Redacción · 4 Gráfico · 5 Ilustración · 9 Editorial · 12 Redes · 13 Marketing | pieza + tokens en `BRAND_DNA.md` |
| `luxury-web-architect` | UI/UX, landing, CRO, sistema de diseño | 7 Diseño de Producto (UX/UI) | interfaz + notas de conversión |
| `motion-vfx-master` | Motion, AE, video, shorts, 3D | 8 Animación · 16 Diseño 3D | comp/script/frames + verificación |
| `audio-sound-architect` | Música, locución, SFX, mezcla | 11 Producción de Audio | stems + niveles |
| `research-director` | Auditoría y diagnóstico integrado | 2 Investigación · 14 SEO · 15 Logística | informe + veredicto |
| `visual-analyst` | Pieza estática, identidad, impreso | 6 Fotografía de Producto | tabla de 10 dimensiones |
| `audiovisual-analyst` | Video, edición, color, mezcla | 10 Producción Audiovisual | tabla con timecode |
| `trend-analyst` | Concepto, benchmark, tendencia | apoyo de 2 Investigación | mapa con evidencia fechada |
| `visual-trend-architect` | Ingeniería inversa de motion, gráfica, campaña y concepto; biblioteca de patrones | apoyo de 2 Investigación (transversal) | patrón `PAT-*` + hoja de adaptación |
| `memory-keeper` | Contexto, handoff, tokens | 20 Clientes | `PROJECT_MAP.md`, `CHANGELOG_LOG.md` |
| `search-director` | Investigación web + bibliotecario de archivos | apoyo transversal (todas) | evidencia + `ASSETS_INDEX.md` |

---

## Puertas que bloquean la entrega

| Puerta | Cuándo | Quién | Si falla |
|---|---|---|---|
| `seo-gate` | Toda página web antes de publicar | `jarvis-code` | No se despliega; informe, corrección y re-ejecución |
| `creative-audit` | Toda pieza visual o audiovisual | `research-director` | Un 1 en estrategia, estructura o marca bloquea «publicable» |

```bash
node skills/seo-gate/scripts/seo-gate.mjs <url|carpeta> --fail-on error
```

---

## Reparto de la oficina virtual
| Pieza | Dueño |
|---|---|
| Geometría, materiales, luces, LOD y rendimiento de la estación | **Diseño 3D** (16) |
| Qué estado muestra (motor activo, escena, texto) | **Producción Multimedia por IA** (19) |
| Bus de estado (WebSocket/SSE) y su operación | **Desarrollo Multimedia** (18) |

Un cambio de forma o color se hace en el 16; un cambio de evento, en el 19; un cambio de protocolo, en
el 18. Nadie toca la pieza de otro porque «era un momento».

## Separación de poderes
Quien **analiza** una pieza no la **produce** después: el ojo que diagnosticó ya está contaminado. Los
cuatro agentes de investigación no producen; los de producción no se auditan a sí mismos.

---

## Secuencia estándar de un proyecto
1. **Onboarding** (`memory-keeper` → `client-onboarding`): `clients/<slug>/` con `BRAND_DNA.md`,
   `ARCHITECTURE.md`, `PROJECT_MAP.md`, `CHANGELOG_LOG.md`.
2. **Estrategia y marca** (`creative-director` → `campaign-brief`): insight → concepto → tono → paleta
   → tipografía → copy, escrito en `BRAND_DNA.md`.
3. **Arquitectura** (`jarvis-code`): datos, APIs, lógica. En `ARCHITECTURE.md`.
4. **Interfaz** (`luxury-web-architect`): consume los tokens del paso 2; nada de colores inventados.
5. **Piezas** (departamento que corresponda): diseño, foto, 3D, motion, audio, video.
6. **Puertas**: `seo-gate` y `creative-audit` según el artefacto.
7. **Cierre** (`memory-keeper`): handoff + checkpoint.

---

## Reglas de traspaso
- Un agente entrega **a Moga**, nunca al cliente. Moga audita y firma.
- El traspaso lleva contexto, no conversación: bullets técnicos y rutas de archivo.
- Si cambia la paleta, quien construye **relee** `BRAND_DNA.md`; no adivina.
- Conflicto entre agentes: decide Moga y registra el criterio.
- Paralelo sólo si no comparten archivos. Dos agentes escribiendo el mismo fichero es una forma
  elegante de perder trabajo.
