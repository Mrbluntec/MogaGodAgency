# INDEX — Biblioteca de patrones visuales y conceptuales

Estado a **2026-12-05**. La biblioteca nace vacía: no se siembra con tendencias de memoria, se llena
con evidencia capturada y fechada.

**Regla de entrada:** solo aparecen aquí los patrones en estado `candidato` o superior. Las
`observacion` viven en `observations.md` y no se proponen a clientes.

## Patrones validados

| ID | Nombre | Dominio | Estado | Última verificación | Vida útil |
|---|---|---|---|---|---|
| — | *(vacío)* | — | — | — | — |

## Patrones candidatos

| ID | Nombre | Dominio | Evidencia | Vida útil estimada |
|---|---|---|---|---|
| — | *(vacío)* | — | — | — |

## Retirados

| ID | Nombre | Motivo | Fecha de retiro |
|---|---|---|---|
| — | *(vacío)* | — | — |

---

## Cómo se consulta

- **Por marca:** filtrar `archetypes` en las entradas y cruzar con el arquetipo del `BRAND_DNA.md`.
- **Por presupuesto:** filtrar `cost_tier`.
- **Por dominio:** prefijo del ID (`MOT`, `GRF`, `CPT`, `CAM`, `SND`).
- **Búsqueda libre:** `agency memory search <slug> "<término>"` — el índice vectorial cubre la carpeta
  `library/` en cuanto se reindexa.

## Cómo se mantiene

1. Toda captura nace en `observations.md` como fila fechada.
2. Al tercer caso independiente se promueve a `patterns/PAT-<DOM>-<NNN>.md`.
3. Cada 6 meses se re-verifica. Sin re-verificación, no se cita en propuesta.
4. Al retirarse, **no se borra**: pasa a `patterns/archive/`.
