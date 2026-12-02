# Departamento — Branding e Identidad
`slug: branding-identidad` · `estado: operativo`

> **Agente responsable:** `creative-director` · **Apoyo:** `research-director`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Que la marca se reconozca en cualquier soporte, a cualquier tamaño, sin necesidad de explicarla.

## Alcance
- **Dentro:** investigación de marca, posicionamiento, arquetipo, propósito y manifiesto, naming,
  arquitectura de marca, identidad verbal (voz, tono, mensajes), identidad visual (logo, color,
  tipografía, iconografía, jerarquía), manual y directrices, rebranding, medición de marca y
  aplicaciones (papelería, packaging, redes).
- **Fuera:** ejecución de piezas (Diseño Gráfico), redacción final de campaña (Redacción), medios y
  pauta (Marketing Digital), maquetación (Editorial), interfaz (UX/UI).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Brief de marca en 8 módulos, con Identity Strategy Statement | Doc | branding-identidad |
| Posicionamiento, arquetipo y propuesta de valor | Doc | branding-identidad |
| Naming con disponibilidad comprobada | Doc + informe de colisión | branding-identidad |
| Identidad verbal: voz, tono y mensajes clave | Doc con ejemplos | branding-identidad |
| Manual de marca accionable | Doc + carpetas `identity/logo/`, `colors.md`, `typography.md` | branding-identidad |
| Matriz "es / no es" y "di esto / no digas esto" | Tabla | branding-identidad |
| Informe de medición de marca | Doc con métricas | branding-identidad |

## Puertas de calidad
1. **Cero adjetivos vagos.** "Innovador", "cercano", "premium" no son estrategia: son relleno. Cada
   atributo se traduce en una decisión verificable —qué se hace, qué no se hace, cómo se ve.
2. **Brief completo en 8 módulos.** Del Identity Strategy Statement a las aplicaciones. Un brief a
   medias produce una marca a medias, y se paga dos veces.
3. **Prueba de legibilidad a 16 px.** El logo se mira como favicon. Si desaparece, no es un logo: es
   una ilustración con ínfulas.
4. **Reproducción a una tinta** y **prueba de silueta**: negro plano y contorno reconocible. Una
   marca que sólo funciona en degradado no funciona en un sello, un bordado o una factura.
5. **Contraste AA 4.5:1** entre texto y fondo en cada combinación del manual. Se mide, no se admira.
6. **Licencia de fuentes declarada:** web, variable y de escritorio. Una tipografía sin licencia web
   es una reclamación esperando su turno.
7. **Entrega estructurada:** `identity/logo/` con versiones y formatos, `colors.md` con HEX/RGB/CMYK
   y usos, `typography.md` con escala y reglas. Un manual en un PDF de 80 páginas no se usa; una
   carpeta ordenada sí.
8. **Matriz "es / no es"** y lista **"di esto / no digas esto"** con ejemplos reales de cada extremo.
9. **Don'ts visuales con ejemplo**: logo estirado, sobre foto ruidosa, con sombra, en color no
   permitido. Enseñar el error evita repetirlo.
10. **Naming con disponibilidad comprobada** en dominio, registro y redes. "Suena bien" no es un
    criterio: es una impresión.

## Roles del sistema
`creative-director` (dirección y criterio), `branding-identidad` (ejecución), `research-director`
(evidencia de mercado y auditoría), `redacción-publicitaria` (voz aplicada), `diseno-grafico-digital`
(aplicación visual).

## Skills asignadas

### Identidad y estrategia (pack `rampstack-brand`, 9 · MIT)
| Skill | Función |
|---|---|
| `brand-identity` | Sistema de identidad con pruebas duras: 16 px, una tinta, silueta, AA 4.5:1, licencia de fuentes y entrega en carpetas |
| `brand-style-guide` | Manual de estilo utilizable |
| `brand-archetype-system` | Arquetipo y personalidad con consecuencias |
| `brand-discovery` | Descubrimiento: qué es hoy la marca, no qué quisiera ser |
| `brand-ideation` | Exploración de territorios antes de decidir |
| `brand-voice` | Voz y tono con ejemplos |
| `logo-design` | Diseño de logotipo y sus versiones |
| `art-direction` | Dirección de arte de la identidad |
| `design-standards` | Estándares de diseño aplicables |

### Estrategia y arquitectura (pack `arnabbagxd-brand`, 20 · MIT)
`brand-strategy`, `brand-positioning`, `brand-architecture`, `brand-context`, `brand-audit`,
`brand-manifesto`, `brand-story`, `brand-messaging`, `brand-naming`, `brand-identity-arnab`,
`brand-guidelines-arnab`, `brand-voice-arnab`, `brand-launch`, `brand-measurement`,
`brand-packaging`, `brand-partnerships`, `competitor-branding`, `rebranding`, `target-audience`,
`personal-brand`.

### Manual y sistema visual (pack `skillmedev-brand`, 8 · MIT)
`brand-guidelines-smev`, `brand-naming-smev`, `color-palette-builder`, `typography-system`,
`icon-system-smev`, `logo-brief-writer`, `moodboard-builder`, `visual-hierarchy-smev`.

### Local
| Skill | Origen | Función |
|---|---|---|
| `brand` | local | Voz, identidad visual, mensajes y gestión de assets |
| `brand-visual-system-agent` | local · MIT | Sistema completo de identidad y extensiones de marca |
| `brand-guidelines` | local · Apache-2.0 | Directrices de marca aplicadas a artefactos |
| `brand-review` | local | Revisión de piezas contra voz y guía, con antes/después |
| `icon-system`, `visual-hierarchy` | local | Sistema de iconos y jerarquía visual, sin licencia declarada |

## Nota sobre colisiones de nombre
Tres repositorios traen skills con el mismo nombre. El empaquetador no sobrescribe: renombra y
registra. Resultado: `brand-identity` (rampstack) y `brand-identity-arnab`; `brand-guidelines`
(local), `brand-guidelines-arnab` y `brand-guidelines-smev`; `brand-voice` y `brand-voice-arnab`;
`brand-naming` y `brand-naming-smev`. Se eligen por procedencia, no por costumbre.

## Fronteras que este departamento no cruza
- `poster-agent`, `banner-design`, `ad-creative-agent` → **Diseño Gráfico**.
- `copywriting`, `copy-editing`, `humanizer` → **Redacción**.
- Las nueve skills de medios del pack de arnabbagxd quedaron **fuera por `include`**: `google-ads`,
  `meta-ads`, `email-marketing`, `influencer-marketing`, `aso`, `d2c-marketing`, `ugc-strategy`,
  `whatsapp-marketing` y `b2b-brand-marketing` (esta última es de demanda, no de identidad). Son de
  **Marketing Digital**.
- `design-system` → **UX/UI**; aquí se define la marca, allí se implementa el sistema.

## Traspasos
- **Entra de:** Investigación (mercado y público), dirección (visión del negocio).
- **Sale a:** Diseño Gráfico (aplicación), Redacción (voz aplicada), UX/UI (tokens de marca),
  Editorial (manual impreso), Redes Sociales (tono en canal), Fotografía (dirección de imagen).
