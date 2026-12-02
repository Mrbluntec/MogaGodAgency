# Departamento — Logística e Inventario
`slug: logistica-inventario` · `estado: operativo`

> **Agente responsable:** `research-director` · **Apoyo:** `memory-keeper`
> **Fuera de su alcance:** `jarvis-code` — entra sólo como apoyo puntal.

## Mandato
Que lo diseñado exista, llegue y cuadre. El departamento que convierte un archivo en una caja
entregada.

## Alcance
- **Dentro:** planificación de demanda, punto de reorden, stock de seguridad, EOQ, reposición y
  picking, slotting y capacidad de almacén, control de inventario y discrepancias, logística inversa
  y devoluciones, packing y envío, fletes y transportistas, evaluación y riesgo de proveedores,
  conciliación de facturas, análisis de gasto y reportes ejecutivos con alertas.
- **Fuera:** producción y diseño del producto (sus departamentos), precio de venta y oferta
  (Marketing Digital), contabilidad fiscal, transporte físico real.

## Entregables
| Entregable | Formato | Dueño |
|---|---|---|
| Brief ejecutivo de cadena de suministro | Doc con métricas y alertas | logistica-inventario |
| Política de inventario: reorden, seguridad, EOQ, min/máx | Doc + hoja de cálculo | logistica-inventario |
| Análisis de slotting y capacidad de almacén | Doc + plano de zonas | logistica-inventario |
| Informe de discrepancias y su causa raíz | Doc con evidencia | logistica-inventario |
| Flujo de logística inversa y disposición de devoluciones | Doc + reglas | logistica-inventario |
| Cuadro de mando: OTD, stock-outs, costo por kg, daños | Hoja + doc | logistica-inventario |

## Puertas de calidad
1. **Todo número lleva fuente y fecha.** Un stock sin fecha de corte es una opinión con formato de
   dato.
2. **La fórmula se declara.** Punto de reorden = demanda diaria × lead time + stock de seguridad; si
   se usa otro modelo, se escribe. Un número sin fórmula no se puede auditar.
3. **Supuestos a la vista:** lead time, variabilidad, nivel de servicio. Cambiar el nivel de servicio
   cambia el stock de seguridad, y eso se dice antes de que alguien compre de más.
4. **Alerta con dueño y umbral.** Una alerta sin responsable y sin límite es una notificación que se
   ignora en tres días.
5. **Nada inventado sobre disponibilidad.** Si no hay dato de ERP, se declara el hueco; no se rellena
   con una estimación silenciosa.
6. **Moneda, unidad y periodo explícitos** en cada cifra: USD, kg, cajas, mes. Mezclar unidades es la
   forma más elegante de equivocarse.
7. **Capacidad antes que deseo.** Presupuesto de inventario y espacio de almacén son límites reales:
   el plan que los ignora no es optimista, es ficción.

## Roles del sistema
`research-director` (datos, fórmulas y auditoría), `jarvis-code` (hojas de cálculo, scripts y
automatización de reportes), `memory-keeper` (registro de decisiones y supuestos).

## Skills asignadas

### Cadena de suministro (pack `panaversity-supply-chain`, 8 · Apache-2.0)
| Skill | Función |
|---|---|
| `supply-chain-brief` | Brief ejecutivo con OTD de proveedor, stock-outs y órdenes vencidas |
| `logistics-brief` | Costo por kg, tasa de daños y desempeño por transportista |
| `invoice-reconciliation` | Conciliación de facturas y disputas |
| `spend-analysis` | Análisis de gasto y oportunidades |
| `supplier-risk` | Riesgo de proveedor y concentración |
| `vendor-assessment` | Evaluación de proveedores con criterios |
| `vendor-communication` | Comunicación formal con proveedores |
| `network-design` | Diseño de red: nodos, cobertura y coste |

### Demanda e inventario (pack `ecc-inventory`, 1 · MIT)
`inventory-demand-planning`: previsión, presupuesto de inventario, GMROI y equilibrio entre capacidad
de almacén y finanzas.

### Operación diaria (pack `agentlogistics`, 57 · MIT)
| Familia | Ejemplos | Función |
|---|---|---|
| Reposición | `calculate-reorder-point`, `calculate-safety-stock`, `calculate-eoq`, `design-min-max-policy`, `prioritize-replenishment` | Cuánto y cuándo pedir |
| Control | `investigate-inventory-discrepancy`, `reconcile-inventory`, `calculate-inventory-accuracy`, `plan-physical-inventory`, `identify-dead-stock` | Que el sistema y el almacén coincidan |
| Almacén | `slot-warehouse-inventory`, `analyze-slotting-efficiency`, `calculate-storage-capacity`, `select-storage-system`, `analyze-storage-utilization` | Dónde va cada cosa |
| Picking | `select-picking-strategy`, `optimize-pick-path`, `plan-batch-picking`, `plan-zone-picking`, `analyze-pick-accuracy` | Sacar el pedido sin errores |
| Devoluciones | `process-customer-return`, `classify-return-disposition`, `plan-return-to-vendor`, `design-reverse-logistics-flow` | Logística inversa |
| Indicadores | `calculate-days-on-hand`, `calculate-inventory-turns`, `analyze-stockout`, `analyze-inventory-aging`, `analyze-inventory-shrinkage` | Medir y detectar |

Son 57 procedimientos atómicos; se invoca el que corresponde, no la suite entera.

## Nota de escala y de procedencia
`AgentLogistics` organiza sus **143 skills** en 13 categorías dentro de `skills/<categoría>/<skill>/`.
Entraron cuatro categorías —control de inventario, reposición y picking, logística inversa y
almacenamiento— mediante `include` + `depth: 2`, que es la extensión que hubo que añadir al
empaquetador. Las otras nueve (recepción, mano de obra, materiales, transporte, diseño de almacén…)
se añaden ampliando el `include`, sin tocar código.

`panaversity/agentfactory-business-plugins` ya estaba empaquetado para ventas; su ruta `supply-chain`
entra como pack distinto, con el mismo commit y la misma licencia Apache-2.0.

`affaan-m/ECC` tiene **327 skills**; se toma una, `inventory-demand-planning`, porque es la única que
responde a la pregunta que este departamento hace.

## Traspasos
- **Entra de:** Marketing Digital (previsión de venta), Fotografía/Diseño (SKU y empaque), Editorial
  (arte final de packaging).
- **Sale a:** dirección (alertas de escalamiento), Marketing (disponibilidad real para campaña),
  Producción Audiovisual (material para contenido de producto).
