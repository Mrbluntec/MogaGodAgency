# Dueño temático de cada departamento

El agente principal **no ejecuta: delega**. Y delega **por tema**: cada departamento tiene un
dueño, y ese dueño es el que responde. `jarvis-code` no es un comodín.

Fuente de verdad: `departments/OWNERS.json`.

| # | Departamento | Dueño | Apoyo |
|---|---|---|---|
| 1 | Branding e Identidad | `creative-director` | research-director |
| 2 | Investigación y Análisis | `research-director` | trend-analyst, visual-analyst, visual-trend-architect, search-director |
| 3 | Redacción Publicitaria | `creative-director` | audio-sound-architect |
| 4 | Diseño Gráfico y Digital | `creative-director` | visual-analyst, visual-trend-architect, ai-multimedia-producer |
| 5 | Ilustración y Arte Digital | `creative-director` | ai-multimedia-producer |
| 6 | Fotografía de Producto | `visual-analyst` | ai-multimedia-producer |
| 7 | Diseño de Producto (UX/UI) | `luxury-web-architect` | creative-director, research-director |
| 8 | Animación y Motion | `motion-vfx-master` | visual-trend-architect, ai-multimedia-producer |
| 9 | Diseño Editorial | `creative-director` | visual-analyst |
| 10 | Producción Audiovisual | `audiovisual-analyst` | visual-trend-architect, motion-vfx-master |
| 11 | Producción de Audio | `audio-sound-architect` | motion-vfx-master |
| 12 | Redes Sociales | `creative-director` | motion-vfx-master, visual-trend-architect, ai-multimedia-producer |
| 13 | Marketing Digital | `creative-director` | luxury-web-architect, research-director |
| 14 | SEO y Posicionamiento | `research-director` | luxury-web-architect |
| 15 | Logística e Inventario | `research-director` | memory-keeper |
| 16 | Diseño 3D | `motion-vfx-master` | ai-multimedia-producer |
| 17 | **Desarrollo de Software** | **`jarvis-code`** | research-director |
| 18 | **Desarrollo Multimedia** | **`jarvis-code`** | ai-multimedia-producer |
| 19 | Producción Multimedia IA | `ai-multimedia-producer` | motion-vfx-master, audio-sound-architect |
| 20 | Clientes | `memory-keeper` | research-director |

## La reserva de `jarvis-code`

`jarvis-code` es **dueño de dos departamentos: 17 y 18, los de Desarrollo.** Es el único
agente que escribe código de producción, y su criterio de aceptación es distinto: compila,
se ejecuta, no hay placeholders.

Puede entrar como **apoyo puntual** en:
- Diseño Gráfico y Digital — export de piezas por código (SVG, HTML→PNG, tokens).
- SEO y Posicionamiento — sitemap, `schema.org`, automatización de despliegue.
- Logística e Inventario — scripts de cálculo o integración de sistemas.
- Investigación y Análisis — scripts de datos propios.

**Prohibido** que sea el dueño de un encargo de marca, copy, diseño, motion, audio, UX/UI,
producción IA, SEO o logística. Si el encargo no es código, su departamento trae otro dueño.
Delegar en `jarvis-code` por comodidad es exactamente el fallo que este mapa corrige.

## Encadenados

Un encargo que cruza temas **se encadena**, y cada tramo lo lleva su dueño:

- Campaña con web → `creative-director` (concepto, copy, tokens) → `luxury-web-architect`
  (UI/UX, CRO) → `jarvis-code` (implementación) → `memory-keeper` (cierre de checkpoint).
- Reel para redes → `creative-director` (guion) → `ai-multimedia-producer` (avatar/voz/imagen)
  → `motion-vfx-master` (animación) → `creative-director` (copy de publicación).
- Vídeo explicativo → `research-director` (contenido) → `audiovisual-analyst` (edición)
  → `motion-vfx-master` (motion) → `jarvis-code` (si hay que construir o integrar la pieza).

El traspaso se documenta en `PROJECT_MAP.md` y en el worklog: cada tramo declara su departamento
y su agente. Sin artefacto no hay entrega.
