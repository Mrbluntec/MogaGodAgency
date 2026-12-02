# Departamento — Clientes
`slug: clientes` · `estado: operativo`

> **Agente responsable:** `memory-keeper` · **Apoyo:** `research-director`

## Mandato
Que cada proyecto tenga memoria viva, estado y evidencia. Un cliente sin registro es un cliente que se
va a perder en la tercera conversación.

## Alcance
- **Dentro:** onboarding, ficha del cliente, registro único de trabajo (`WORKLOG`), estado del
  proyecto, índice de memoria, control de entregables, alertas de inactividad y auditoría de
  consistencia entre lo declarado y lo producido.
- **Fuera:** ejecutar el trabajo creativo o técnico (lo hacen los otros 19 departamentos), fijar precio
  (Marketing), decidir el alcance (el Señor).

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Ficha de cliente con brand DNA y arquitectura | `clients/<slug>/` | `memory-keeper` |
| Registro de trabajo por acción y artefacto | `WORKLOG.md` + `worklog.json` | `memory-keeper` |
| Estado del proyecto en una pantalla | `PROJECT_MAP.md` por cliente | `memory-keeper` |
| Índice de memoria vectorial al día | `memory/index.json` | `memory-keeper` |
| Informe de auditoría de cartera | Doc | `moga-god-agent` |

## Puertas de calidad
1. **Ningún `done` sin artefacto.** Una entrega que no apunta a un archivo o URL no está entregada.
2. **Ningún cliente sin `WORKLOG`.** Si se trabajó, se registró; si no se registró, no consta.
3. **Un departamento por entrada.** El que responde, no el que ayudó.
4. **Memoria al día:** tras cada hito, `agency memory reindex <cliente>`.
5. **Coherencia:** `WORKLOG.md` y `CHANGELOG_LOG.md` no pueden contradecirse; si lo hacen, manda el
   `WORKLOG` con artefacto y se corrige el otro.
6. **Inactividad declarada:** cliente sin entradas en 30 días → alerta al Señor, no silencio.
7. **Irreversible marcado:** despliegues, borrados y publicaciones quedan en la lista que Moga revisa.
8. **Append-only:** corregir es añadir, no borrar. Un registro que se reescribe no sirve como prueba.

## Roles del sistema
`memory-keeper` (registro y custodia), `moga-god-agent` (auditoría y firma), los 19 departamentos
restantes como emisores.

## Skills asignadas
| Skill | Origen | Función |
|---|---|---|
| `mogagod-agency` | propia | Registro único por proyecto/cliente y contrato de auditoría |
| `client-onboarding` | propia | Alta del cliente con su carpeta y documentos base |
| `memory-vector` (script) | propia | Índice de memoria por cliente (`agency memory`) |

## Herramientas
```bash
agency worklog add <cliente> --proj … --dept … --agent … --action … [--artifact …] [--status …]
agency worklog list <cliente>
agency worklog pending
agency new <cliente>          # alta
agency memory reindex <cliente>
```

## Traspasos
- **Entra de:** todos los departamentos (cada uno registra su acción al terminar).
- **Sale a:** Moga para la firma; al Señor para la vista de cartera; a la oficina 3D para el estado en
  vivo.
