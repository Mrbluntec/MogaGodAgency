# Cómo instalar esta agencia en otra computadora

MogaGod Agency se instala desde GitHub. No hay ZIP de 347 MB que decomprimir: el
instalador descarga el repositorio, deja la agencia operativa y reconstruye las
skills externas.

## Requisitos

- macOS (probado) o Linux. En Windows nativo, **WSL** (el instalador usa `rsync`,
  symlinks y permisos POSIX).
- Node 18 o superior (`node -v`).
- Git, Python 3 y rsync.
- `curl` y `tar` (sólo para el modo `curl | bash`).
- Opcional: Blender, After Effects, ffmpeg, Flue — sólo si se van a usar esas
  capacidades. El instalador los detecta y avisa; nunca falla por eso.

## Instalación

### Opción A — un comando

```bash
curl -fsSL https://raw.githubusercontent.com/Mrbluntec/MogaGodAgency/main/install.sh | bash
```

### Opción B — paquete npm

```bash
npx mogagod install
```

### Opción C — desde un clon (si quieres revisar antes)

```bash
git clone https://github.com/Mrbluntec/MogaGodAgency.git ~/SuperAgenteGlobal/ai-agency-core
cd ~/SuperAgenteGlobal/ai-agency-core
bash install.sh
```

`install.sh` **no borra nada**: respeta lo que ya exista, no toca `clients/` ni
`state/` del destino y respalda antes de escribir. Si un cliente no está
instalado (Codex, Gemini, OpenCode...), lo dice y sigue.

### Verificar

```bash
agency doctor
```

Debe terminar en `Estado: sano.` y mostrar el MCP registrado y las skills
contadas.

### Desinstalar

```bash
bash ~/ai-agency-core/scripts/uninstall.sh
```

## Qué queda dónde

| Ruta | Contenido |
|---|---|
| `~/ai-agency-core/` | la instalación (por defecto; se cambia con `--dest` o `AI_AGENCY_CORE`) |
| `~/MogaGodAgency` | enlace a la instalación |
| `~/.local/bin/agency` | la CLI en el PATH |
| `~/.claude/`, `~/.codex/`, `~/.config/opencode/`, `~/.gemini/` | MCP, agentes, skills, comandos y hooks |
| `skills/vendor/` | las skills vendorizadas (las externas + su biblioteca personal) |
| `skills/packs.json` | los 41 packs y su procedencia (repo + commit + licencia) |
| `core/MOGAGOD.md` | el bloque de instrucciones del orquestador (fuente única) |
| `agents/`, `departments/` | los 16 contratos de agente y los departamentos |
| `scripts/` | instalación, sincronización, memoria, oficina |
| `mcp-memory-server/` | el servidor MCP de memoria de agencia |

## Lo que no viene (y cómo recuperarlo)

| Qué | Por qué | Cómo |
|---|---|---|
| `clients/` | memoria privada de cada cliente | `agency new "Nombre del Cliente"` |
| `state/` | vault del MCP, backups, sellos | se regenera solo |
| Su biblioteca personal de skills (~1.318) | material personal, con licencias propias | `bash scripts/vendor-skills.sh` (sólo en su máquina) |
| Los packs externos | se clonan en el commit fijado | automático al instalar; o `bash scripts/vendor-pack.sh` |

El instalador clona los packs externos **por defecto** al instalarse desde la
red. Si la máquina no tiene red, avisa y sigue: la agencia funciona igual, sólo
faltan las skills de terceros. Para instalarlas después:

```bash
bash scripts/vendor-pack.sh
bash scripts/sync-env.sh    # propagar a los cinco clientes
```

## Actualizar las skills desde sus repos

```bash
bash scripts/vendor-pack.sh <pack>     # un pack concreto
bash scripts/sync-env.sh               # propagar a los cinco clientes
```

Cada pack está anclado a un commit en `packs.json`: actualizar es cambiar el
commit y volver a ejecutar, no copiar carpetas a mano.

## Aviso de licencias

Las skills son de terceros y cada una conserva su licencia (Apache-2.0, MIT,
CC0, proprietarias…). `skills/packs.json` y `skills/vendor/manifest.json`
registran la procedencia de cada una, y `NOTICE.md` recoge la atribución
completa.

**Los packs externos no se distribuyen con este repositorio**: se clonan en su
commit fijado durante la instalación. Se instalan para uso local; antes de
redistribuir una composición hecha con ellas, revise la licencia de cada skill
concreta. Trece skills de la biblioteca personal no declaran licencia: están
marcadas como uso local y no se publican.

Los assets de la oficina 3D (`office/assets/`) sí viajan con el repositorio y
traen su propia licencia dentro de su carpeta (`LICENSE-MIT.txt` y `NOTICE.md`).
