# Departamento — Diseño de Producto (UX/UI)
`slug: diseno-producto-ux-ui` · `estado: operativo`

> **Agente responsable:** `luxury-web-architect` · **Apoyo:** `creative-director`, `research-director`

## Mandato
Interfaces que se usan sin manual y convierten sin manipular.

## Alcance
- **Dentro:** arquitectura de información, flujos y wireframes, sistemas de diseño y tokens,
  componentes, estados (vacío, carga, error, offline), accesibilidad, responsive, micro-interacciones,
  handoff a desarrollo, auditoría de interfaz y dirección visual de producto.
- **Fuera:** identidad y voz de marca (Branding), piezas de campaña (Diseño Gráfico), copy final
  (Redacción), implementación profunda (jarvis-code), animación de marca (Motion).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Mapa de flujo y pantallas | Mermaid + wireframes | diseno-producto-ux-ui |
| Sistema de tokens (primitivo → semántico → componente) | JSON + doc | diseno-producto-ux-ui |
| Especificación de componentes y estados | Doc + muestras | diseno-producto-ux-ui |
| Handoff con medidas, comportamiento y criterios de aceptación | Doc | diseno-producto-ux-ui |
| Auditoría de accesibilidad y responsive | Informe con hallazgos medidos | diseno-producto-ux-ui |

## Puertas de calidad
1. **Mobile-first verificado a 360, 768 y 1280 px.** No se aprueba una pantalla que sólo se miró en
   escritorio.
2. **Contraste AA medido:** 4.5:1 en texto normal, 3:1 en texto grande. Se mide, no se estima.
3. **Cinco estados por pantalla:** vacío, carga, error, offline y éxito. El estado vacío no es un
   descuido de diseño; es la primera impresión.
4. **Teclado y foco:** orden de tabulación lógico, foco visible, sin trampas. Si no se puede usar sin
   ratón, no está terminado.
5. **Tokens en tres capas** y ningún color literal en el componente final.
6. **Handoff con comportamiento**, no con capturas: qué pasa al pulsar, qué se deshabilita, cuánto
   tarda. "Como en el Figma" no es una especificación.
7. **Cero "AI slop":** sin el look genérico de tarjetas moradas, degradados sin motivo y tipografía
   por defecto. `no-ai-design-slop` existe para nombrarlo.
8. **Movimiento con `prefers-reduced-motion`** y sin animar propiedades que provocan layout.
9. **Semántica primero:** roles, etiquetas, jerarquía de encabezados. La accesibilidad no es una capa
   que se añade al final.

## Roles del sistema
`luxury-web-architect` (ejecución e interfaz), `creative-director` (dirección y criterio),
`research-director` (usabilidad y evidencia), `jarvis-code` (implementación y tokens),
`motion-vfx-master` (micro-interacciones).

## Skills asignadas

### Sistemas y estilos (pack `bergside-design-styles`, 67)
| Familia | Ejemplos | Función |
|---|---|---|
| Estilos de sistema | `bento`, `brutalism`, `claymorphism`, `glassmorphism`, `minimal`, `editorial` | Dirección visual completa aplicable a un proyecto |
| Composición | `basic`, `bold`, `agentic`, `artistic` | Reglas de jerarquía, densidad y ritmo |

Son 67 estilos con su `DESIGN.md`; se elige uno por proyecto y se aplica, no se mezclan cuatro.

### Diseño web (pack `mengto-web-design`, 97)
| Familia | Ejemplos | Función |
|---|---|---|
| Layout | `agency-grid-layout-minimal`, `bento-*`, `editorial-*` | Retículas y composición de página |
| Material y luz | `beautiful-shadows`, `glass-*`, `progressive-blur` | Profundidad sin ensuciar |
| Scroll y movimiento web | `animation-on-scroll`, `marquee-loop`, `scroll-world-storytelling` | Efectos ligados al scroll con criterio |
| Sistemas | `animation-systems`, `scroll-progress-timeline` | Reglas reutilizables, no efectos sueltos |

### Criterio (pack `mengto-ui`, 3)
`no-ai-design-slop`, `audit-ai-design-slop`, `design-first-ui-prompting`.

### Local
| Skill | Origen | Función |
|---|---|---|
| `frontend-designer` | local · Apache-2.0 | Arquitectura CSS, tokens, responsive y accesibilidad |
| `ux-flow-designer` | local | Flujos y pantallas en Mermaid + wireframes HTML |
| `responsive-accessibility` | local | Layouts que resisten zoom y orientación |
| `design-handoff` | local | Especificación de entrega a desarrollo |
| `micro-interaction-spec` | local | Disparador, reglas, feedback y bucle de una interacción |
| `design-system` | local · MIT | Tokens en tres capas; compartida con Diseño Gráfico |
| `flue-figma` | local | Opera Figma por el Plugin API: variables, componentes y export desde el shell |

## Nota de escala
Los tres packs suman **167 skills**. No se listan una por una porque no se eligen leyendo el índice:
se eligen por descripción en el momento del encargo. El paquete las conserva, el manifiesto las
indexa y el orquestador selecciona. Añadir 167 fichas a mano sólo habría producido un documento que
nadie lee.

## Traspasos
- **Entra de:** Branding (voz y personalidad), Investigación (público y tareas), SEO (intención).
- **Sale a:** jarvis-code (implementación), Redacción (microcopy), Motion (micro-interacciones),
  Diseño Gráfico (piezas de campaña), SEO (metadatos y estructura).
