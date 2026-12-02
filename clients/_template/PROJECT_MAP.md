# PROJECT_MAP — __CLIENT__

> Cliente: `__SLUG__` · Creado: __DATE__
> Máximo 150 líneas. Si crece, se poda lo obsoleto. Un mapa ilegible no es un mapa.

## Checkpoint ejecutivo
- **Estado:** onboarding
- **Completado:** scaffold de memoria
- **Siguiente decisión:** definir alcance del primer entregable
- **Última actualización:** __DATE__ · `memory-keeper`

## Grafo conceptual

```mermaid
graph TD
    A[Cliente __CLIENT__] --> B[Marca / BRAND_DNA]
    A --> C[Producto / Web]
    A --> D[Contenido / Campanas]
    B --> E[Design Tokens]
    E --> C
    E --> D
    C --> F[Deploy]
    D --> G[Metricas]
```

## Módulos y responsabilidades
| Módulo / ruta | Función | Subagente dueño | Estado |
|---|---|---|---|
| `clients/__SLUG__/` | memoria | memory-keeper | activo |
| | | | |

## Design Tokens activos
- Primario: `PENDIENTE`
- Acento: `PENDIENTE`
- Tipografía titulares: `PENDIENTE`
- Tipografía cuerpo: `PENDIENTE`

## Riesgos abiertos
- [ ] 

## Pendientes inmediatos
- [ ] Confirmar identidad visual
- [ ] Definir primer entregable
