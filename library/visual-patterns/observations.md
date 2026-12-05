# Observations — capturas sueltas (estado `observacion`)

Registro append-only. Cada fila es una pieza vista y fichada. **No se propone a clientes nada que esté
aquí.** Al llegar a tres casos independientes con huella comparable, la observación se promueve a
patrón en `patterns/`.

| Fecha captura | Plataforma | Marca | Pieza / URL | Dominio | Qué llamó la atención | Agente |
|---|---|---|---|---|---|---|
| — | — | — | — | — | *(vacío)* | visual-trend-architect |

## Cómo se añade una fila

1. Fichar antes de juzgar: URL, fecha de publicación, fecha de captura, formato.
2. Medir lo que se pueda medir en ese material (segundos, cortes, HEX).
3. Si el material es una captura comprimida, se anota `material degradado` en la columna de notas.
4. Al tercer caso comparable, se crea el patrón con `_TEMPLATE.md` y se actualiza `INDEX.md`.
