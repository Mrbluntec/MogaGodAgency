---
id: PAT-MOT-001
name: Bloque que pivota 90° y hace de pilar
domain: MOT
status: candidato
confidence: media
first_seen: 2026-12-07
last_verified: 2026-12-22
life_expectancy_months: indeterminado
archetypes: [Creador, Héroe, Rebelde]
cost_tier: bajo
tags: [kinetic-type, after-effects, texto-cinetico]
---

# PAT-MOT-001 · Bloque que pivota 90° y hace de pilar

## Qué es
Un bloque de texto terminado gira 90° y se convierte en el lateral que enmarca el siguiente.

## Huella formal
Rangos de trabajo: estimados a partir de los casos de abajo, a ojo sobre fotogramas.

| Atributo | Valor |
|---|---|
| giro | 0.25–0.45 s |
| palabras por bloque | 2–5 |
| desenfoque de movimiento | sí, 180° |
| familia de easing | easeInOut fuerte |

## Mecanismo
Lectura del analista, no dato medido.
- **Insight:** Lo dicho no se borra: sostiene lo que viene.
- **Figura retórica:** Contraste
- **Palanca psicológica:** Curiosidad

## Receta After Effects
Reconstrucción propuesta. **Las expresiones no se han ejecutado todavía en After Effects**: probarlas en una composición vacía antes de producción.

1. Bloque A en su precomposición. Nulo `PIVOTE` en la esquina que hará de bisagra; emparentar A al nulo.
2. `Rotation` 0 → -90° en 8–12 f, influencia 80/80. `Position` y `Scale` (100 → 60 %) del nulo en los mismos fotogramas.
3. El bloque B empieza a entrar 2–3 f antes de que acabe el giro.
4. Motion Blur en capas y comp, obturador 180°.
5. Versión 3D: capas 3D, nulo en la arista y giro en Y (pared) o X (suelo). La cámara acompaña con 2 f de retraso.

## Evidencia
"Autor" es la cuenta que publicó el pin; no siempre es quien creó la pieza.

| # | Autor del pin | Ficha | URL | Fecha del pin | Capturado | Qué se observó |
|---|---|---|---|---|---|---|
| 1 | Promo genérica (Fiverr) | [REF-MOT-001](../references/REF-MOT-001-kinetic-typography-90deg.md) | https://pin.it/1Z7UT2RO6 | sin dato | 2026-12-07 | rotaciones -90° encadenadas |
| 2 | ProgressOne | Top Freelance services | [REF-MOT-002](../references/REF-MOT-002-sampler-lockups-cintas.md) | https://pin.it/jVyd77ADS | 2024-10-18 | 2026-12-22 | pivote en ≈5 s; bloque vertical a la izquierda |
| 3 | FivAffliate Hub | [REF-MOT-004](../references/REF-MOT-004-bebas-pivote-rombos.md) | https://pin.it/5tdcFskHC | 2024-03-01 | 2026-12-22 | pivotes encadenados 6.8–8.9 s |
| 4 | Siuu Motion Studio | [REF-MOT-006](../references/REF-MOT-006-caja-3d-camara.md) | https://pin.it/3AZKLQBCj | 2024-10-11 | 2026-12-22 | versión 3D: pliegue de ~0.45 s en 16.8–17.3 s |

## Transferencia
- **Núcleo transferible:** el mecanismo y sus tiempos.
- **Envoltura propietaria:** plantillas, metraje, logotipos y música de cada fuente.
- **Qué se sustituye por marca:** color, tipografía, textos y sonido, según `BRAND_DNA.md`.
- **Modos de fallo:** girar sin desenfoque; encadenar más de tres giros; bloques de ancho desigual que dejan hueco en la bisagra.
- **Riesgo de saturación:** medio (juicio del analista, 2026-12-22).

## Historial
| Fecha | Cambio | Agente |
|---|---|---|
| 2026-12-22 | creado como candidato con 4 casos | visual-trend-architect |
