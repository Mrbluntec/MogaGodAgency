# Departamento — Marketing Digital
`slug: marketing-digital` · `estado: operativo`

> **Agente responsable:** `creative-director` · **Apoyo:** `luxury-web-architect`, `research-director`

## Mandato
Convertir atención en ingreso medible. Este departamento responde por el coste de adquisición,
no por la belleza de la campaña.

## Alcance
- **Dentro:** paid media (Meta, Google, TikTok, LinkedIn), estructura de campañas, funnels,
  email y CRM, landing de campaña, tracking y atribución, presupuesto y pacing, pricing y oferta,
  experimentación, retención y churn, outbound.
- **Fuera:** el concepto creativo de marca (Branding), la pieza gráfica final (Diseño Gráfico),
  la web completa (UX/UI), el contenido orgánico sostenido (Redes Sociales).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Plan de marketing / GTM con presupuesto por canal | `MARKETING_PLAN.md` | creative-director |
| Estructura de campaña (conjuntos, públicos, creatividades) | Doc + capturas del gestor | jarvis-code |
| Mapa de tracking: evento → disparo → destino | Tabla en `ARCHITECTURE.md` | jarvis-code |
| Registro de experimentos (hipótesis, métrica, resultado) | Tabla | research-director |
| Reporte semanal: CAC, ROAS, CTR, frecuencia, LTV | Doc + gráficos | research-director |

## Puertas de calidad
- Todos los eventos disparan en real, verificados en el gestor de anuncios, no en el plan.
- UTMs homogéneos; sin `utm_source` inventados por campaña.
- Presupuesto con techo y regla de pausa escrita **antes** de lanzar.
- Ninguna campaña se publica sin creatividad aprobada por Branding.
- Ningún test se declara ganador sin muestra y potencia declaradas de antemano.
- Toda métrica del reporte tiene definición escrita; dos personas deben calcular el mismo número.

## Roles del sistema
`creative-director` (oferta, ángulo y copy de anuncio), `jarvis-code` (tracking, landing,
integraciones, automatizaciones), `luxury-web-architect` (landing de conversión),
`research-director` (lectura de resultados y auditoría de campaña),
`audiovisual-analyst` (rendimiento de creatividades en video).

## Skills asignadas

Dos packs empaquetados en `skills/vendor/`. **38 skills asignadas** a este departamento.

### Pack `coreyhaines-marketing` — MIT · Corey Haines · commit `73573e9` (26 skills)

Producto y growth: adquisición, conversión, medición y retención.

### Estrategia y plan
| Skill | Función |
|---|---|
| `marketing-plan` | Plan de marketing/GTM completo con presupuesto y canales |
| `marketing-ideas` | Tácticas de crecimiento para producto software |
| `marketing-loops` | Trabajos de marketing recurrentes por cadencia o disparador |
| `marketing-psychology` | Por qué el comprador valora, decide y paga |
| `marketing-council` | Varios criterios expertos sobre una misma decisión |
| `launch` | Lanzamiento de producto o funcionalidad: ¿listo?, ¿cuándo?, ¿a quién? |
| `offers` | Diseño de la oferta: por qué no vende y cómo rehacerla |
| `pricing` | Precio y empaquetado, subida de precio, planes |

### Adquisición de pago
| Skill | Función |
|---|---|
| `ads` | Google, Meta y LinkedIn: estructura, públicos, pujas, diagnóstico |
| `ad-creative` | Ángulo, gancho y juicio de creatividades de pago |
| `ab-testing` | Diseño, ejecución y lectura de tests A/B |
| `directory-submissions` | Listados en directorios de SaaS, IA y reviews |
| `free-tools` | Herramienta gratuita como motor de captación |

### Conversión
| Skill | Función |
|---|---|
| `cro` | Por qué una página o formulario no convierte y qué cambiar primero |
| `signup` | Alta y arranque de prueba: campos, fricción, verificación |
| `onboarding` | Activación: por qué el usuario nuevo no se queda |
| `popups` | Modales, slide-ins y barras sin destruir la experiencia |
| `paywalls` | Muro de pago y momentos de upgrade |

### Medición
| Skill | Función |
|---|---|
| `analytics` | Instrumentación y auditoría: ¿la métrica está bien calculada? |
| `conversion-tracking` | Tracking a Google Ads, Meta, GA4, LinkedIn, TikTok |
| `attribution` | Qué canal genera realmente el ingreso |

### Canales directos y relación
| Skill | Función |
|---|---|
| `emails` | Secuencias automatizadas: qué enviar, cuándo, a quién |
| `cold-email` | Outbound B2B: apertura, razón para responder, seguimiento |
| `prospecting` | A quién targeting primero y cómo calificarlo |
| `sms` | SMS, MMS y WhatsApp: ¿vale la pena o quema la lista? |

### Retención e ingreso
| Skill | Función |
|---|---|
| `churn-prevention` | Por qué cancelan y qué hacer antes de ofrecer descuento |
| `referrals` | Programa de referidos y afiliados: qué recompensar |
| `revops` | Cuándo un lead pasa a ventas y por qué se cae el pipeline |

### Pack `panaversity-sales-marketing` — Apache-2.0 · Panaversity · commit `4497a99` (12 skills)

Ventas, RevOps y marketing B2B. Donde el pack anterior termina en el formulario, este empieza:
cuentas, señales, pipeline y seguimiento.

| Skill | Función |
|---|---|
| `sales-marketing-global-router` | Enrutador del plugin: decide qué skill aplica y en qué jurisdicción (US, EU, PK, GCC) |
| `persona-icp` | Perfil de cliente ideal y persona compradora; base de todo lo demás |
| `prospect-research` | Investigación de cuenta antes de hablar con ella |
| `lead-scoring` | Puntuación de leads con criterio explícito, no con intuición |
| `crm-enrichment` | Enriquecimiento y limpieza de datos de CRM |
| `pipeline` | Análisis de pipeline: dónde se atasca y por qué |
| `outreach` | Mensaje de primer contacto: las cinco leyes del outreach |
| `sequence` | Secuencia multicanal: cadencia, canal, motivo de cada toque |
| `follow-up` | Seguimiento sin convertir el correo en acoso |
| `pre-call-brief` | Dossier de llamada: qué sabe, qué quiere, qué riesgo tiene |
| `performance-analysis` | Lectura de resultados de campaña y canal |
| `campaign-planning` | Plan de campaña con objetivo, público, mensaje y medición |

La licencia Apache-2.0 del pack se guarda junto al código:
`skills/vendor/_licenses/panaversity-sales-marketing-LICENSE.txt`.

## Traspasos
- **Entra de:** Branding (identidad y tono), Redacción (copy), Diseño Gráfico (piezas),
  SEO y Redes (lo orgánico que funciona).
- **Sale a:** Investigación y Análisis (rendimiento real con evidencia), UX/UI (iteración de
  landing y flujo), Producción Audiovisual (creatividades que piden rodaje).

## Skills compartidas con otros departamentos
Los packs también cubren áreas que no son de este departamento. Asignadas a quien corresponde:

- `coreyhaines-marketing` → `seo-audit`, `ai-seo`, `programmatic-seo`, `schema`, `site-architecture`,
  `link-building`, `content-strategy` → **SEO y Posicionamiento**. `social`, `community-marketing` →
  **Redes Sociales**. `copywriting`, `copy-editing` → **Redacción Publicitaria**.
  `competitor-profiling`, `customer-research`, `reverse-engineer-marketing` → **Investigación**.
- `panaversity-sales-marketing` → `content-calendar` → **Redes Sociales**. `content-creation`,
  `copywriting-panaversity` → **Redacción Publicitaria**. `persona-icp` → compartida con **Branding**
  (posición y público) e **Investigación** (evidencia de cliente real).

**Nota de colisión:** ambos packs traen una skill `copywriting`. La de Panaversity se empaquetó como
`copywriting-panaversity` (frontmatter renombrado, procedencia registrada) para no sobrescribir la de
Corey Haines en silencio. La primera está orientada a anuncio y landing; la segunda, a diagnóstico de
copia de página. Si alguna vez sobran, se elimina con criterio, no por accidente.
