# Departamento — Redacción Publicitaria
`slug: redaccion-publicitaria` · `estado: operativo`

> **Agente responsable:** `creative-director` · **Apoyo:** `audio-sound-architect`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Palabras que venden sin mentir y se entienden a la primera. El copy no adorna: cierra.

## Alcance
- **Dentro:** naming, claim y eslogan, titular y promesa, copy de anuncio y de landing, asunto de
  email, CTA, microcopy de interfaz, textos de packaging, guion de voz, manifiesto, contenido largo
  (blog, caso de estudio, whitepaper, nota de prensa), edición y reescritura, voz y guía de estilo.
- **Fuera:** dirección de arte (Diseño Gráfico), estrategia de marca y posicionamiento (Branding),
  producción de la pieza (Audiovisual), estructura de campaña y medios (Marketing Digital),
  arquitectura de información para buscadores (SEO), conversión de flujo y A/B de interfaz (UX/UI).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Concepto y claim con 3 rutas alternativas | Doc | creative-director |
| Copy por pieza y por canal (titular, subtítulo, CTA) | Doc + piezas | redacción-publicitaria |
| Guion en doble columna (visual \| audio) | Doc | redacción-publicitaria |
| Microcopy de interfaz (botones, errores, estados vacíos) | Doc + ficheros de texto | redacción-publicitaria |
| Perfil de voz del cliente (`my-writing-style`) | Skill local | redacción-publicitaria |
| Informe de edición: qué se cortó, por qué y qué se ganó | Doc breve | redacción-publicitaria |
| Guion fonético para locución o TTS | Doc con pausas y énfasis | audio-sound-architect |

## Puertas de calidad
1. **Gancho.** En la primera línea, o en los primeros 3 segundos si hay voz o video. Si el inicio es
   débil, se rehace; no se "arregla" con tipografía.
2. **Cero clichés de la lista negra:** "líderes en el mercado", "calidad garantizada", "atención
   personalizada", "soluciones integrales", "en un mundo cada día más…".
3. **Cero marcas de IA.** Antes de entregar, todo texto pasa por `humanizer`. Contrastes
   "no es X, es Y", cierres de una línea, tríadas forzadas, guiones por todas partes, adjetivos
   inflados y vocabulario de fábrica: se eliminan. Un texto que suena a máquina no se entrega,
   aunque sea correcto.
4. **Una sola llamada a la acción por pieza.** Dos CTA es ninguna.
5. **Cada afirmación tiene prueba o se elimina.** Claim sin respaldo es pasivo legal, no audacia.
6. **Sentido intacto al editar.** Si se recorta o reescribe, la promesa y el dato sobreviven.
   `rewrite` cambia la forma, nunca el significado.
7. **Una variable por variante A/B, con hipótesis escrita.** "Probemos dos titulares" no es un test.
   Sin hipótesis declarada no hay variante: hay capricho con dos versiones.
8. **Voz verificada.** Si existe guía de marca, `brand-review` la aplica y reporta desviaciones por
   severidad. Si no existe, `setup-writing-style` construye el perfil antes de la tercera pieza.
9. **Copy publicado en web:** el artefacto pasa además `seo-gate` (metadatos, semántica, indexabilidad).
   El copy no se autoproclama publicable.

## Roles del sistema
`creative-director` (concepto, claim y dirección de voz), `redacción-publicitaria` (escritura y
edición), `research-director` (auditoría de mensaje y de campaña), `audio-sound-architect`
(guion fonético), `jarvis-code` (copy dentro del código, i18n y cadenas de interfaz).

## Skills asignadas

### Escritura nueva
| Skill | Origen | Función |
|---|---|---|
| `copywriting` | coreyhaines · MIT | Página, landing, pricing, hero: qué titular y qué promesa encabezan |
| `copywriting-panaversity` | panaversity · Apache-2.0 | Anuncio, asunto de email, CTA y variantes A/B con brief previo |
| `draft-content` | local | Blog, newsletter, nota de prensa, caso de estudio, con formato por canal |
| `content-creation` | panaversity · Apache-2.0 | Contenido largo: whitepaper, thought leadership, guion de webinar |

### Edición y voz
| Skill | Origen | Función |
|---|---|---|
| `copy-editing` | coreyhaines · MIT | Recortar, refrescar y probar una línea sin reescribir el mensaje |
| `humanizer` | blader · MIT | Quitar marcas de IA: contrastes, cierres, tríadas, guiones, claims inflados |
| `human-crypto-x-writing` | local | Voz humana en cripto y tech; referencia de tono para otros sectores |
| `brand-review` | local | Desviaciones de voz y guía de estilo, por severidad, con antes/después |
| `writing-guidelines` | local · MIT (Vercel Labs) | Reglas de estilo y auditoría de prosa contra el manual |
| `setup-writing-style` | local | Aprender la voz del cliente desde sus propios textos y guardarla como perfil |
| `rewrite` | local | Reescribir en lenguaje claro conservando el significado |

### Lenguaje llano y microcopy
| Skill | Origen | Función |
|---|---|---|
| `ux-copy` | local | Microcopy, errores, estados vacíos, botones, confirmaciones |
| `plain-language-design` | local | Lenguaje llano en interfaz, instrucciones y mensajes de error |
| `readable-content` | local | Estructura para lectores diversos y carga cognitiva alta |
| `apple-design-ux-writing` | local | Referencia: marco PACE, anatomía de alertas, nombres de funciones |

## Secuencia obligatoria
`brief` → `copywriting` / `copywriting-panaversity` / `content-creation` → `humanizer` →
`brand-review` (si hay guía) o `setup-writing-style` (si no la hay) → puertas 1–9 → entrega.

`humanizer` no es opcional ni decorativo: es el paso que separa un borrador de un entregable.

## Traspasos
- **Entra de:** Branding (voz y personalidad), Investigación (insight y público), SEO (brief por URL
  con intención y subtemas), UX/UI (necesidad de microcopy y flujo).
- **Sale a:** Diseño Gráfico (titulares y jerarquía), Audiovisual (guion y doblaje), Redes Sociales
  (ganchos y calendario), SEO (contenido final), UX/UI (cadenas de interfaz), Marketing Digital
  (copy de campaña dentro de la estructura de medios).

## Fronteras que este departamento no cruza
Los packs traen skills de copy que pertenecen a otros dueños. Asignarlas aquí duplicaría mando:

- `offers`, `pricing`, `emails`, `cold-email`, `ads` → **Marketing Digital** (oferta, precio,
  secuencias, outbound, medios).
- `cro` → **Diseño de Producto (UX/UI)** (por qué no convierte un flujo). El Señor pidió
  `page-cro`; en el repositorio de Corey Haines no existe con ese nombre: la equivalente es `cro`,
  y su dueño es UX/UI, no redacción.
- `content-strategy` → **SEO y Posicionamiento** (qué pieza priorizar). Aquí sólo se consume el brief.
- `content-calendar`, `social` → **Redes Sociales**.
- `ad-creative` (juicio de pieza de pago) → **Diseño Gráfico y Digital**.

Compartir la skill no comparte la responsabilidad: el copy lo firma este departamento; el medio, el
flujo y la estrategia los firma su dueño.

## Nota de licencias
`humanizer` entra como pack propio (`blader-humanizer`, commit `a48c60c`, MIT): repositorio de una
sola skill, con `SKILL.md` en la raíz, empaquetado con `single: true` en `packs.json`.
De las 30 skills locales empaquetadas en el paquete, la mayoría **no declara licencia**: se usan en
local y no se redistribuyen hasta verificar su origen. `writing-guidelines` es MIT de Vercel Labs y
sí puede redistribuirse con su aviso.
