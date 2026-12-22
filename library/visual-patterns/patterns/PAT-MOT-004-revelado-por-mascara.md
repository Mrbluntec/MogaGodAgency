---
id: PAT-MOT-004
name: Línea que sube tras un borde invisible
domain: MOT
status: candidato
confidence: media
first_seen: 2026-12-22
last_verified: 2026-12-22
life_expectancy_months: indeterminado
archetypes: [Sabio, Gobernante, Creador]
cost_tier: bajo
tags: [kinetic-type, after-effects, texto-cinetico]
---

# PAT-MOT-004 · Línea que sube tras un borde invisible

## Qué es
Cada línea entra desde detrás de un borde que no se ve, y sale por el mismo sitio.

## Huella formal
Rangos de trabajo: estimados a partir de los casos de abajo, a ojo sobre fotogramas.

| Atributo | Valor |
|---|---|
| entrada | 0.1–0.3 s |
| desfase entre líneas | 1–3 f |
| rebote | 0–6 % del alto |
| easing | easeOut fuerte |

## Mecanismo
Lectura del analista, no dato medido.
- **Insight:** Lo que aparece en su sitio parece inevitable.
- **Figura retórica:** Elipsis
- **Palanca psicológica:** Coherencia

## Receta After Effects
Reconstrucción propuesta. **Las expresiones no se han ejecutado todavía en After Effects**: probarlas en una composición vacía antes de producción.

1. Una capa por línea y un rectángulo por línea como Track Matte (Alpha), del alto de la línea más un 10 % para los acentos.
2. `Position` Y: +110 % del alto → 0 en 7–9 f, influencia de entrada 85–95 %.
3. Con rebote: +110 % → -6 % → 0 en 0/7/14 f.
4. Desfase 2 f de arriba abajo. Salida: mismas claves invertidas, un 30 % más rápidas.
5. Alternativa en una capa: Text Animator con Position Y y Range Selector *Based On: Lines*, precomponiendo con máscara.

## Evidencia
"Autor" es la cuenta que publicó el pin; no siempre es quien creó la pieza.

| # | Autor del pin | Ficha | URL | Fecha del pin | Capturado | Qué se observó |
|---|---|---|---|---|---|---|
| 1 | Freelance Jobs Ideas At Home | [REF-MOT-003](../references/REF-MOT-003-minimal-plano-salpicadura.md) | https://pin.it/4Ygrwh3I8 | 2024-01-21 | 2026-12-22 | segunda línea 1.05–1.19 s |
| 2 | EdgarAFMedia | [REF-MOT-005](../references/REF-MOT-005-titulos-mono-degradado.md) | https://pin.it/3rZUo48Pi | 2023-06-20 | 2026-12-22 | caja que barre y descubre tres líneas, 6.1–6.8 s |
| 3 | Skillshare | [REF-MOT-008](../references/REF-MOT-008-skillshare-linea-guia.md) | https://pin.it/2dbml9i45 | 2021-09-15 | 2026-12-22 | relevo de líneas en ~0.1 s, 3.10–3.25 s |
| 4 | AMR MOSAD | [REF-MOT-021](../references/REF-MOT-021-ult-tres-tarjetas.md) | https://pin.it/6rLbJiZOJ | 2026-11-11 | 2026-12-22 | entrada con rebote 0–0.48 s y salida simétrica |

## Transferencia
- **Núcleo transferible:** el mecanismo y sus tiempos.
- **Envoltura propietaria:** plantillas, metraje, logotipos y música de cada fuente.
- **Qué se sustituye por marca:** color, tipografía, textos y sonido, según `BRAND_DNA.md`.
- **Modos de fallo:** máscara tan justa que corta tildes y la Ñ; desfases largos que retrasan la lectura.
- **Riesgo de saturación:** bajo (juicio del analista, 2026-12-22).

## Historial
| Fecha | Cambio | Agente |
|---|---|---|
| 2026-12-22 | creado como candidato con 4 casos | visual-trend-architect |
