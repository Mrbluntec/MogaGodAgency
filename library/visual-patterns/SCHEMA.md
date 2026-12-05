# SCHEMA — Patrón visual y conceptual

Un **patrón** es un mecanismo que funciona en más de una marca. Si solo funciona en una, es una pieza.
Si no se puede describir sin adjetivos, no es un patrón: es una impresión.

## Identificador
`PAT-<DOM>-<NNN>`

| DOM | Dominio |
|---|---|
| `MOT` | Motion, animación, edición, ritmo |
| `GRF` | Diseño gráfico, composición, tipografía |
| `CPT` | Concepto publicitario, mecanismo retórico |
| `CAM` | Campaña completa, estructura multicanal |
| `SND` | Sonido, música, diseño sonoro aplicado a pieza |

NNN es correlativo por dominio, tres dígitos, nunca se reutiliza un número aunque el patrón se retire.

## Campos obligatorios

```yaml
---
id: PAT-MOT-001
name: <nombre corto, sin jerga de agencia>
domain: MOT | GRF | CPT | CAM | SND
status: observacion | candidato | validado | en-uso | retirado
confidence: baja | media | alta
first_seen: YYYY-MM-DD
last_verified: YYYY-MM-DD
life_expectancy_months: <número o "indeterminado">
archetypes: [Sabio, Rebelde, ...]
cost_tier: bajo | medio | alto | produccion-pesada
---
```

### Huella formal (lo medible)
Tabla de atributos que permiten reconocer el patrón en una pieza nueva sin volver a leer el informe.

| Atributo | Valor | Tolerancia |
|---|---|---|
| duración de plano media | X s | ±Y |
| cortes por minuto | X | ±Y |
| familia de easing dominante | spring / easeInOut / hold / lineal | — |
| ratio de contraste texto/fondo | X:1 | mínimo AA 4.5:1 |
| familias tipográficas | N | — |
| saturación media de paleta | X % | ±Y |
| ratio de espacio negativo | X % | ±Y |

Solo se rellenan los atributos que aplican al dominio. Un patrón conceptual no tiene easing.

### Mecanismo
- **Insight:** la verdad humana, en una frase.
- **Gran Idea:** la traducción comunicable.
- **Figura retórica dominante.**
- **Palanca psicológica.**
- **Estructura:** gancho / desarrollo / pago / llamada, en segundos o porcentaje.

### Evidencia
Mínimo **3 casos independientes**, cada uno con:
`marca · pieza · URL · fecha de publicación · fecha de captura · qué se midió`

Menos de tres, el estado máximo es `observacion` y no entra en `INDEX.md` como patrón utilizable.

### Transferencia
- **Núcleo transferible:** qué funciona sin depender de la marca.
- **Envoltura propietaria:** qué es de esa marca y no se puede copiar.
- **Qué se sustituye:** piezas del patrón que cambian según el `BRAND_DNA.md` del cliente.
- **Modos de fallo:** cómo se ve cuando sale mal. Todo patrón se puede ejecutar mal; nombrarlo es lo
  que impide que el cliente lo sufra.
- **Riesgo de saturación:** bajo / medio / alto, con fecha de la última vez que se vio en el sector.

### Relaciones
`relacionado_con: [PAT-XXX-NNN]` · `sustituye_a: ` · `sustituido_por: `

## Ciclo de vida

```
observacion → candidato → validado → en-uso → retirado
```

- **observacion:** 1–2 casos. No se aplica a clientes. Vive en el log de capturas.
- **candidato:** 3 casos fechados. Se puede proponer en exploración, nunca en entrega final.
- **validado:** hay evidencia de resultado (métrica real de la marca o al menos persistencia > 6 meses).
- **en-uso:** aplicado en un encargo real; queda vinculado al `WORKLOG` del cliente.
- **retirado:** superó su vida útil o se quemó. **No se borra**: el archivo histórico enseña más que
  la biblioteca viva.

## Revisión
Cada entrada se re-verifica a los 6 meses. `last_verified` con más de 6 meses de antigüedad se marca
como **no re-verificado** y no se puede citar en una propuesta sin volver a comprobar al menos un caso.
