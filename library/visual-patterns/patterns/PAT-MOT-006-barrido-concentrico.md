---
id: PAT-MOT-006
name: Formas concéntricas que borran la escena
domain: MOT
status: candidato
confidence: media
first_seen: 2026-12-07
last_verified: 2026-12-22
life_expectancy_months: indeterminado
archetypes: [Bufón, Creador, Héroe]
cost_tier: bajo
tags: [kinetic-type, after-effects, texto-cinetico]
---

# PAT-MOT-006 · Formas concéntricas que borran la escena

## Qué es
Dos o tres formas planas crecen con desfase hasta tapar el cuadro, y la última es el fondo siguiente.

## Huella formal
Rangos de trabajo: estimados a partir de los casos de abajo, a ojo sobre fotogramas.

| Atributo | Valor |
|---|---|
| duración total | 0.4–0.6 s |
| formas | 1–4 |
| desfase | 2–4 f |
| colores | los de la paleta |

## Mecanismo
Lectura del analista, no dato medido.
- **Insight:** Un corte que se ve venir da permiso para cambiar de tema.
- **Figura retórica:** Elipsis
- **Palanca psicológica:** Novedad

## Receta After Effects
Reconstrucción propuesta. **Las expresiones no se han ejecutado todavía en After Effects**: probarlas en una composición vacía antes de producción.

1. Una Shape Layer con 3 formas (Rect a 45°, Ellipse o Rect inclinado), una por color de la paleta.
2. `Size` 0 → 2.4 × ancho de comp en 12 f, curva de aceleración y frenada fuerte; desfase 3 f.
3. La última lleva el color de fondo de la escena siguiente. El corte real se hace cuando cubre el 100 %.
4. Variante inversa: marcos huecos que cierran de los bordes al centro con `Rotation` 25° → 0.

## Evidencia
"Autor" es la cuenta que publicó el pin; no siempre es quien creó la pieza.

| # | Autor del pin | Ficha | URL | Fecha del pin | Capturado | Qué se observó |
|---|---|---|---|---|---|---|
| 1 | Promo genérica (Fiverr) | [REF-MOT-001](../references/REF-MOT-001-kinetic-typography-90deg.md) | https://pin.it/1Z7UT2RO6 | sin dato | 2026-12-07 | círculo lleno que cubre el cuadro en 0.45 s |
| 2 | ProgressOne | Top Freelance services | [REF-MOT-002](../references/REF-MOT-002-sampler-lockups-cintas.md) | https://pin.it/jVyd77ADS | 2024-10-18 | 2026-12-22 | cuadrados girados 30.5–30.7 s |
| 3 | FivAffliate Hub | [REF-MOT-004](../references/REF-MOT-004-bebas-pivote-rombos.md) | https://pin.it/5tdcFskHC | 2024-03-01 | 2026-12-22 | rombos 2.2–2.7 s, círculos 4.7 s, franjas 17.3 s |

## Transferencia
- **Núcleo transferible:** el mecanismo y sus tiempos.
- **Envoltura propietaria:** plantillas, metraje, logotipos y música de cada fuente.
- **Qué se sustituye por marca:** color, tipografía, textos y sonido, según `BRAND_DNA.md`.
- **Modos de fallo:** más de dos en 30 s; un color ajeno a la paleta.
- **Riesgo de saturación:** medio (juicio del analista, 2026-12-22).

## Historial
| Fecha | Cambio | Agente |
|---|---|---|
| 2026-12-22 | creado como candidato con 3 casos | visual-trend-architect |
