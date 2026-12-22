# INDEX — Biblioteca de patrones visuales y conceptuales

Estado a **2026-12-22**. La biblioteca nació vacía: no se siembra con tendencias de memoria, se llena
con evidencia capturada y fechada.

**Regla de entrada:** solo aparecen aquí los patrones en estado `candidato` o superior. Las
`observacion` viven en `observations.md` y no se proponen a clientes.

## Patrones validados

| ID | Nombre | Dominio | Estado | Última verificación | Vida útil |
|---|---|---|---|---|---|
| — | *(vacío)* | — | — | — | — |

## Patrones candidatos

**Texto cinético para After Effects:** empezar por [CATALOGO-TEXTO-CINETICO.md](CATALOGO-TEXTO-CINETICO.md).

| ID | Nombre | Dominio | Evidencia | Vida útil estimada |
|---|---|---|---|---|
| [PAT-MOT-001](patterns/PAT-MOT-001-bloque-pivote-90.md) | Bloque que pivota 90° y hace de pilar | MOT | 4 casos | indeterminada |
| [PAT-MOT-002](patterns/PAT-MOT-002-eco-apilado.md) | Palabra repetida en eco vertical | MOT | 6 casos | indeterminada |
| [PAT-MOT-003](patterns/PAT-MOT-003-golpe-de-fondo.md) | Una palabra por golpe con fondo que cambia | MOT | 6 casos | indeterminada |
| [PAT-MOT-004](patterns/PAT-MOT-004-revelado-por-mascara.md) | Línea que sube tras un borde invisible | MOT | 4 casos | indeterminada |
| [PAT-MOT-005](patterns/PAT-MOT-005-separacion-rgb.md) | Separación RGB sólo en entrada y salida | MOT | 5 casos | indeterminada |
| [PAT-MOT-006](patterns/PAT-MOT-006-barrido-concentrico.md) | Formas concéntricas que borran la escena | MOT | 3 casos | indeterminada |
| [PAT-MOT-007](patterns/PAT-MOT-007-reticula-multipantalla.md) | Retícula multipantalla con palabra | MOT | 4 casos | indeterminada |
| [PAT-MOT-008](patterns/PAT-MOT-008-contorno-gigante.md) | Contorno gigante como segunda capa | MOT | 3 casos | indeterminada |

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
