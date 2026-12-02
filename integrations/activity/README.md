# Puentes de actividad — Claude Code, Codex, Antigravity

La oficina se alimenta de eventos. Cada cliente tiene su forma; aquí están los tres puentes y lo que
cada uno requiere de verdad.

| Cliente | Mecanismo | Pieza | Estado |
|---|---|---|---|
| Claude Code | hooks nativos (`~/.claude/settings.json`) | `claude-hook.mjs` | Probado |
| Codex | `notify` (`~/.codex/config.toml`) | `codex-notify.mjs` | Probado |
| Antigravity | sin hook estándar detectado | regla en `AGENTS.md` + `agency activity` | Manual |
| OpenCode | `agency activity` desde el agente | `emit.sh` | Probado |

**Nada se instala sin aprobación.** Estas piezas están escritas y probadas contra el bus; modificar
`settings.json` o `config.toml` requiere el sí del Señor.

## Arranque
```bash
node office/server/status-server.mjs
```

## Claude Code
Añadir en `~/.claude/settings.json`, en `SessionStart`, `PreToolUse`, `PostToolUse`, `Stop`,
`SessionEnd` y `PermissionRequest`:

```json
{ "type": "command", "command": "node <AI_AGENCY_CORE>/integrations/activity/claude-hook.mjs", "timeout": 5 }
```

Mapea eventos a estados: inicio → `queued`, herramienta → `working`, fin → `done`, cierre → `idle`,
petición de permiso → `blocked`. Departamento: lee `.agency-dept` del proyecto; si no existe,
`desarrollo-software`.

> Nota: en esta máquina ya hay un hook de **Pixel Agents** (`~/.pixel-agents/hooks/claude-hook.js`).
> Los dos pueden convivir: Pixel Agents dibuja sesiones, esta oficina dibuja departamentos. Añadir el
> nuestro es sumar otra entrada a la lista, no reemplazar la existente.

## Codex
En `~/.codex/config.toml`:
```toml
notify = ["node", "<AI_AGENCY_CORE>/integrations/activity/codex-notify.mjs", "turn-ended"]
```
Si ya hay un `notify` configurado (en esta máquina lo hay, para Computer Use), **no se sustituye**:
se coordina con el Señor para encadenar ambos o se usa el emisor manual.

## Antigravity y OpenCode
Sin hook estándar: el agente publica su estado con una línea.
```bash
agency activity <departamento> <agente> <estado> "<texto>"
# p. ej.
agency activity diseno-3d motion-vfx-master working "Modelando la isla de render"
agency activity diseno-3d motion-vfx-master done "Isla entregada"
```
`AGENCY_CLIENT=antigravity` (o `opencode`, `codex`, `claude-code`) etiqueta el origen.

## Contrato
```json
{ "department": "diseno-3d", "agent": "motion-vfx-master",
  "state": "working", "text": "Modelando la isla", "task": "oficina", "client": "claude-code" }
```
Estados válidos: `queued`, `working`, `done`, `blocked`, `idle`. El servidor rechaza cualquier otro:
no se puede inventar un estado.

## Reglas
- El hook **nunca rompe la sesión**: si el bus no responde, sale con 0 en silencio.
- Sin credenciales, sin lectura de historiales, sin telemetría a terceros: sólo el evento.
- Un estado `blocked` significa que espera decisión humana, y así se dibuja en la planta.
