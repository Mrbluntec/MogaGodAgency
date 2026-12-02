# MogaGod Agency

Punto de entrada del paquete. **Moga** (Agente Dios) recibe el encargo, elige departamento, despliega
agentes y herramientas, audita y firma. Debajo, 20 departamentos y 12 agentes con contrato propio.

```
Moga → Departamento → Agentes → Herramientas (skills)
```

## Dónde vive en el disco
La raíz `/` de macOS es **de solo lectura** (volumen sellado desde Catalina): no se puede crear
`/MogaGodAgency` sin desactivar SIP, y desactivar SIP no es una instalación, es un riesgo.

Instalación real, sin sudo y reversible:
| Ruta | Qué es |
|---|---|
| `~/MogaGodAgency` | enlace simbólico al paquete, en la raíz de la carpeta de usuario |
| `~/SuperAgenteGlobal/ai-agency-core` | el paquete real |
| `~/.local/bin/agency` | la CLI en el PATH |

Instalado ahora en `~/MogaGodAgency` (enlace, no copia: 405 MB no se duplican).

Si prefiere `/opt/MogaGodAgency` (nivel Unix, requiere contraseña de administrador):
```bash
sudo ln -sfn /Users/godfilms/SuperAgenteGlobal/ai-agency-core /opt/MogaGodAgency
```
Reversión: `rm ~/MogaGodAgency` (o `sudo rm /opt/MogaGodAgency`), o `rm /Users/Shared/MogaGodAgency`.

## Qué se instala en la raíz
| Archivo | Para qué |
|---|---|
| `MOGA_GOD_AGENCY.md` | Esta puerta: qué es la agencia y cómo se opera |
| `agents/moga-god-agent.md` | Contrato del Agente Dios: autoridad, reglas, auditoría |
| `core/ORCHESTRATOR.md` | Enrutamiento, tabla de departamentos, puertas que bloquean |
| `departments/INDEX.md` | Los 20 departamentos y su estado |
| `departments/ROUTING.md` | Reparto de las 1.779 skills |
| `PROJECT_MAP.md` | Checkpoint y decisiones del paquete |

## Registro único por proyecto o cliente
La skill **`mogagod-agency`** (`skills/mogagod-agency/`) obliga a que todo servicio registre lo que
hace. El departamento **Clientes** (`departments/clientes/`) custodia ese registro y **Moga lo audita**
antes de firmar una entrega.

```bash
agency new <cliente>
agency worklog add <cliente> --proj … --dept … --agent … --action … [--artifact …] [--status …]
agency worklog list <cliente>
agency worklog pending
```

Cada entrada escribe `clients/<slug>/WORKLOG.md` (legible) y `worklog.json` (auditable), y publica el
estado en la oficina 3D. Nada se borra: corregir es añadir.

## Mapa por proyecto, enlazado a la memoria
Cada carpeta donde se trabaja tiene su `PROJECT_MAP.md`, y ese mapa entra en la memoria global:

```bash
agency project init . --client norte --project "Landing Norte" --dept diseno-producto-ux-ui
agency project list
agency project sync            # reindexa todos los clientes con proyectos
```

`init` no sobrescribe lo existente: crea el mapa si falta, escribe `.agency` con cliente/proyecto/
departamento (lo leen los hooks) y enlaza `clients/<cliente>/projects/<proyecto>.md` al mapa real. El
índice vectorial sigue el enlace, así que cualquier entorno puede preguntar por ese proyecto.

## Oficina
`office/preview.html` — planta isométrica con las 20 estaciones y estado en vivo por WebSocket/SSE.
Los puentes de Claude Code y Codex publican actividad real; Antigravity publica por CLI.

## Arranque rápido
```bash
node office/server/status-server.mjs     # bus de estado (opcional pero recomendado)
python3 -m http.server 8080              # ver la planta en /office/preview.html
agency deps check                        # qué herramientas faltan
./scripts/audit-package.sh               # integridad del paquete
```
