# MogaGod Agency

**Superagente multi-entorno para Claude Code, Codex, OpenCode y Antigravity**: una sola memoria
operativa compartida por todos los clientes, un servidor MCP, 16 contratos de agente,
12 departamentos con mandato, una oficina virtual 3D y ~1.960 skills.

El problema que resuelve: cada herramienta recordaba una parte distinta del proyecto y ninguna
sabía qué había decidido la anterior. Aquí hay una sola fuente de verdad, legible por humanos
y por agentes.

---

## Instalación

### Opción A — un comando (curl)

```bash
curl -fsSL https://raw.githubusercontent.com/Mrbluntec/MogaGodAgency/main/install.sh | bash
```

Descarga el repositorio, lo instala en `~/ai-agency-core` y deja la agencia operativa:
MCP registrado, skills enlazadas, hooks, comandos `/moga` y `/agency`, la CLI `agency` en el
PATH y el enlace `~/MogaGodAgency`.

### Opción B — paquete npm

```bash
npx mogagod install
```

```bash
npx mogagod update              # trae la última versión publicada y reinstala
npx mogagod doctor              # diagnóstico + aviso si hay versión nueva
npx mogagod autoupdate on       # actualización automática diaria (opt-in)
npx mogagod autoupdate off      # la desactiva
```

`update` compara con el registro de npm y **sólo descarga si hay algo nuevo**; si ya estás
al día lo dice y no toca nada. La reinstalación es idempotente: respalda, enlaza y nunca
borra `clients/` ni `state/`. Con `autoupdate on` se programa un agente de `launchd`
(macOS, 10:00 cada día) que ejecuta `update` y deja el resultado en `state/autoupdate.log`;
`off` lo quita y lo descarga de `launchd`. En Linux el comando te da la línea de `cron`.

El paquete npm **no** instala nada al instalarse (`postinstall` está vacío a propósito,
y npm 12 ya ni siquiera ejecuta los scripts de instalación): la instalación de la
agencia ocurre cuando se pide.

> npm 12 pone los scripts de instalación (`preinstall`/`install`/`postinstall`) en `off`
> por defecto. Por eso la forma canónica es **`npx mogagod install`**:
> `npm i -g mogagod` instala el binario, pero **no** instala la agencia.

| | curl \| bash | npx mogagod |
|---|---|---|
| Descarga | el repo completo (~12 MB + 44 MB de assets de oficina) | el paquete npm (~770 KB) |
| Sprites de la oficina 3D | sí | **no** (la oficina funciona, sin los personajes animados) |
| Skills externas | se descargan al instalar (41 packs, 641 skills) | se descargan al instalar |
| Requiere red | sí | sí (para los packs) |

### Cuánto tarda

Medido en frío (caché vacía, máquina nueva):

| Paso | Tiempo | Qué descarga |
|---|---|---|
| Descargar el repo | ~20 s | ~12 MB + 44 MB de assets de oficina |
| Los 41 packs de skills | ~2 min 30 s | ~87 MB (641 skills), vía el tarball de la API de GitHub |
| **Total** | **~3 min** | |

Los packs se bajan como tarball de la API de GitHub (`api.github.com`), no
clonando: el protocolo git de `github.com` se estrangula en algunas redes.
Con `--no-skills` la instalación baja de 30 segundos.

### Requisitos
| Herramienta | Para qué | Obligatoria |
|---|---|---|
| **node ≥ 18** | MCP, CLI, scripts | sí |
| **git** | clonar packs, versionar la memoria | sí |
| **python3** | utilidades de la oficina | sí |
| **rsync** | sincronizar el árbol | sí |
| **curl** + **tar** | el instalador remoto | sólo en modo `curl \| bash` |
| Blender 5.2 + add-on | `blender-mcp` | opcional |
| After Effects + panel CEP | `ae-mcp` | opcional |
| ffmpeg · Flue | vídeo y ofimática | opcional |

Las herramientas opcionales se detectan y se avisa: el instalador nunca falla porque falte
un extra.

### Qué instala

- **MCP `agency-core`** en los cinco destinos: OpenCode, Claude Code, Codex, Antigravity y
  Antigravity (app). Con respaldo antes de escribir y fusión de claves: nunca se borra lo
  que usted tenga configurado.
- **Skills** enlazadas en `~/.config/opencode/skills`, `~/.claude/skills`,
  `~/.gemini/config/skills` y `~/.codex/skills` (sólo en carpetas que ya existen).
- **Hooks** de Claude Code (si existe `~/.claude/settings.json`).
- **Comandos** `/moga` y `/agency` en Claude Code, Codex y OpenCode, y los workflows globales
  de Antigravity.
- **16 contratos de agente** enlazados al canon (`agents/`) en los cuatro clientes.
- **CLI `agency`** en `~/.local/bin/agency`.
- **Enlace** `~/MogaGodAgency` → destino de la instalación.
- **Memoria versionada**: `git init` local en el destino, para que su memoria quede con
  historial en su propia máquina.

### Qué NO viaja en el repositorio

Esto es deliberado, no un descuido:

| Qué | Por qué | Cómo recuperarlo |
|---|---|---|
| `clients/` | Memoria de negocio de cada cliente: briefs, ADN de marca, datos de clientes | `agency new "Nombre"` crea el cliente desde la plantilla |
| `state/` | Vault del MCP, copias de seguridad, sellos, dependencias | se regenera solo al instalar |
| `core/projects.json` | Rutas absolutas de los proyectos de esta máquina | se reconstruye con `agency project init` |
| `skills/vendor/` — su biblioteca personal (~1.318 skills) | Material personal, con licencias propias y 13 sin licencia declarada: **no es publicable** | `scripts/vendor-skills.sh` (sólo en su máquina) |
| `skills/vendor/` — packs externos | Se clonan en el commit fijado de `skills/packs.json` durante la instalación | `scripts/vendor-pack.sh` (automático al instalar) |
| `new assets pc/` | PNGs de trabajo | no hacen falta para funcionar |

El instalador **nunca borra** `clients/` ni `state/` del destino: son sus datos y no están en
el repositorio.

### Instalar sin red (o sin packs)

```bash
curl -fsSL https://raw.githubusercontent.com/Mrbluntec/MogaGodAgency/main/install.sh | bash -s -- --no-skills
```

La agencia funciona igual: sólo faltan las skills de terceros.

---

## Estructura

```
ai-agency-core/
├── core/
│   ├── GLOBAL_RULES.md      protocolo obligatorio (precedencia, memoria, handoff, media, seguridad)
│   ├── ORCHESTRATOR.md      matriz de enrutamiento y traspasos entre subagentes
│   └── MOGAGOD.md           canon del orquestador (se propaga a los cuatro clientes)
├── agents/                  contratos portables: producción + investigación
├── departments/             unidades de responsabilidad (mandato, entregables, puertas)
│   ├── INDEX.md             índice, órgano y reglas de traspaso
│   ├── _template/           plantilla para un departamento nuevo
│   └── <slug>/DEPARTMENT.md
├── skills/
│   ├── <nombre>/            skills propias (se editan aquí dentro)
│   ├── packs.json           los packs externos: repo + commit + licencia + atribución
│   ├── vendor.list          su biblioteca personal: qué skills se re-vendean
│   └── vendor/              ← NO se versiona: se reconstruye al instalar
├── clients/
│   ├── _template/           BRAND_DNA · ARCHITECTURE · PROJECT_MAP · CHANGELOG_LOG
│   └── <slug>/              ← memoria real de cada cliente (no se versiona)
├── mcp-memory-server/       servidor MCP (Node, cero dependencias) sobre esa memoria
├── office/                  oficina virtual 3D (React Three Fiber + sprites)
├── integrations/            agentes nativos, hooks, comandos y workflows por cliente
└── scripts/
    ├── agency               CLI: new · list · context · log · audit · skills · dept · doctor
    ├── bridge.sh            conecta un proyecto con su cliente (AGENTS.md + symlinks)
    ├── install-mcp.mjs      registra el MCP en los cinco destinos, con respaldo
    ├── vendor-pack.sh       clona los packs externos en su commit fijado
    ├── vendor-skills.sh     re-vendea su biblioteca personal
    └── gen-notice.mjs       regenera NOTICE.md desde packs.json
```

---

## Herramientas externas

```bash
agency project init . --client <slug>   # mapa de proyecto enlazado a la memoria
agency brief                # estado de todos los clientes
agency deps check          # qué está y qué falta
agency deps plan           # qué se instalaría, con tamaño y comando
agency deps apply --yes    # instala lo aprobado; sin --yes pregunta una por una
```

Nada se instala sin aprobación explícita. El plan se ve antes, cada elemento se confirma después y el
registro queda en `state/deps.json`. Skill: `env-install`.

## Oficina virtual 3D

`office/` entrega la estación de **Producción Multimedia por IA** lista para la planta isométrica en
React Three Fiber: isla de render, doble monitor panorámico, rack con LEDs, figura con camiseta magenta
`#a855f7`, línea de flujo hacia Producción Audiovisual y badge con el motor activo en tiempo real.

```bash
node office/server/status-server.mjs                      # bus de estado (cero dependencias)
agency media-status flow-web "Renderizando Escena 03…" 03 # emite desde cualquier proceso
```

WebSocket con caída a SSE; si el bus no está arriba, la estación muestra «sin generación activa» en
vez de inventar actividad.

## Memoria vectorial por cliente

Cada cliente tiene su índice en `clients/<slug>/memory/index.json`, generado desde su propia
documentación (`BRAND_DNA.md`, `PROJECT_MAP.md`, `CHANGELOG_LOG.md`, `ARCHITECTURE.md`).

```bash
agency memory reindex <cliente>            # reconstruye el índice
agency memory search <cliente> "consulta"  # recupera estado, decisiones y pendientes
agency memory status                       # qué hay indexado
```

Qué es, sin adornos: **índice léxico tf-idf con hashing** (1024 dimensiones, similitud coseno). No es
un embedding neuronal: no descarga modelos ni llama a APIs. Encuentra por vocabulario compartido y
ordena por relevancia, que es justo lo que hace falta para que un agente entienda en qué punto está un
proyecto sin leerlo entero. Por MCP: `agency_memory_search` y `agency_memory_reindex`.

## Modo portable (por defecto, sin instalar)

El paquete funciona desde su propia carpeta. No escribe nada fuera de ella salvo la memoria
de clientes que usted cree, y todos los scripts se localizan a sí mismos (`AI_AGENCY_CORE` es
opcional, solo para apuntar a otra copia).

```bash
cd ~/ai-agency-core
./scripts/agency doctor
./scripts/agency new "Estudio Aurora"
./scripts/agency context estudio-aurora
./scripts/bridge.sh ~/ruta/al/proyecto estudio-aurora
```

El MCP también arranca sin registrar nada:

```bash
node mcp-memory-server/server.mjs     # JSON-RPC por stdio
```

## Instalación (ya la hizo el instalador)

```bash
bash ~/ai-agency-core/install.sh
```

Añade, sin sustituir: bloque marcado en los archivos de instrucciones de cada entorno,
registro del MCP en los cinco destinos, agentes, enlaces a las skills y `agency` en
`~/.local/bin`. Todo con respaldo y sin `rm -rf`.

Reversión exacta:

```bash
bash ~/ai-agency-core/scripts/uninstall.sh
```

---

## Uso diario

```bash
agency new "Estudio Aurora"                  # abre cliente + scaffold de memoria
agency list                                  # clientes y último handoff
agency context estudio-aurora --lines 60     # paquete de contexto completo
agency log estudio-aurora \
  --agent jarvis-code \
  --action "Se añadió checkout con Stripe y validación de cupones" \
  --files "src/checkout.ts, src/api/coupons.ts" \
  --decisions "Stripe Checkout en lugar de Payment Intents manuales" \
  --next "Probar flujo con tarjeta 3DS y desplegar a staging"

~/ai-agency-core/scripts/bridge.sh ~/ruta/al/proyecto estudio-aurora
```

`bridge.sh` deja `AGENTS.md` con `cliente: <slug>` y enlaza `CLAUDE.md` y `GEMINI.md` al mismo
archivo, de modo que cualquier herramienta que abra esa carpeta sabe de qué cliente habla sin
que se lo pregunten.

---

## Departamentos

Un departamento no es un agente: es una **unidad de responsabilidad** con mandato, alcance,
entregables, puertas de calidad y traspasos. Los agentes ejecutan dentro de él.

```bash
agency dept list                    # todos, con estado y mandato
agency dept show branding-identidad # documento completo
agency dept new "Fotografía de Moda" # crea el armazón desde plantilla
```

Estado `armazón` = sin skills asignadas todavía: se puede consultar su criterio, pero no
simula una ejecución que no existe. Para llenarlo: añadir skills a `skills/vendor.list`,
ejecutar `scripts/vendor-skills.sh`, escribir la tabla de skills en su `DEPARTMENT.md` y
cambiar el estado a `operativo`.

Órgano completo y reglas de traspaso en `departments/INDEX.md`.

---

## Skills

Las skills llegan por tres puertas distintas, y conviene no confundirlas:

| Origen | Cuántas | Cómo entra | Viaja en el repo |
|---|---|---|---|
| **Propias** (7 sueltas + 5 módulos de `ai-multimedia`) | 12 | están en `skills/<nombre>/` | **sí** |
| **Packs externos** (41 packs declarados en `skills/packs.json`, 39 repos) | ~642 | `scripts/vendor-pack.sh`, en el commit fijado | **no** — se clonan al instalar |
| **Su biblioteca personal** (`~/.config/opencode/skills`) | ~1.318 | `scripts/vendor-skills.sh` | **no** — sólo en su máquina |

En una máquina completa quedan unas **1.960 skills** en `skills/vendor/`. El repositorio, en
cambio, lleva **12 propias** y las **declaraciones** de los packs.

```bash
agency skills                          # todo, agrupado por origen
agency skills coreyhaines-marketing    # sólo un pack
./scripts/vendor-skills.sh             # refresca las locales (sólo en su máquina)
./scripts/vendor-pack.sh <id>          # congela un pack en su commit fijado
./scripts/vendor-pack.sh --check       # qué commit está declarado
```

- `skills/packs.json` fija **repo + commit + licencia + atribución**. Un pack sin commit fijado no
  es reproducible; el script avisa si el commit pedido no es alcanzable.
- **Colisiones:** dos packs pueden traer la misma skill. La segunda entra como `<nombre>-<short>`,
  con el `name:` del frontmatter reescrito y `renamed_from` en el manifiesto. Nada se sobrescribe
  en silencio. Caso vivo: `copywriting` (Corey Haines) y `copywriting-panaversity`.
- `skills/vendor/_licenses/` guarda la licencia y el NOTICE de cada pack, como exige Apache-2.0.
- `skills/vendor/INDEX.md` y `manifest.json` se regeneran desde `scripts/build-skill-manifest.mjs`,
  que resuelve la licencia en este orden: frontmatter del `SKILL.md` → licencia del pack → "no declarada".
- Si el entorno no resuelve una skill por nombre, la ruta canónica es
  `skills/vendor/<nombre>/SKILL.md`.
- **Licencias:** la mayoría de los packs son MIT (redistribuibles con atribución). De las ~1.318
  locales, 13 no declaran licencia: quedan marcadas como uso local y **no se publican**. El
  manifiesto lo dice en voz alta para que nadie lo descubra tarde.

---

## MCP

`install.sh` deja el MCP conectado en los cinco clientes. Para otros clientes, a mano:

```bash
# Claude Code
claude mcp add agency-core -- node ~/ai-agency-core/mcp-memory-server/server.mjs

# Codex (~/.codex/config.toml)
[mcp_servers.agency-core]
command = "node"
args = ["/ruta/de/instalacion/ai-agency-core/mcp-memory-server/server.mjs"]

# Antigravity / cualquier cliente MCP genérico
command: node
args: ["/ruta/de/instalacion/ai-agency-core/mcp-memory-server/server.mjs"]
```

Tools expuestas: `agency_context`, `agency_log`, `agency_list_clients`, `agency_new_client`,
`agency_search`.

---

## Mantenimiento

- `PROJECT_MAP.md` de cada cliente: máximo 150 líneas. Si crece, se poda.
- `CHANGELOG_LOG.md`: solo se añade al final; nunca se reescribe la historia.
- Si un rol cambia, se cambia en `agents/` y en su wrapper de `integrations/opencode/agent/`.
- El canon del orquestador es `core/MOGAGOD.md`: se edita ahí y se propaga con
  `scripts/sync-env.sh`. Nunca se pega a mano en los cuatro clientes.
- `NOTICE.md` se genera: `node scripts/gen-notice.mjs` (verifica con `--check`).
- Respaldo: `tar czf ~/agency-backup-$(date +%F).tgz -C ~ ai-agency-core`.

---

## Contribuir

1. Bifurca el repo y crea una rama con prefijo `feat/`, `fix/` o `docs/`.
2. Los cambios de lógica pasan el banco de pruebas: `node scripts/test-gate.mjs`.
3. Si tocas `skills/packs.json`, regenera el aviso: `node scripts/gen-notice.mjs`.
4. Si añades una skill propia, va en `skills/<nombre>/SKILL.md` con su frontmatter.
5. **No** subas `clients/`, `state/` ni `skills/vendor/`: el `.gitignore` los excluye y por algo.
6. Abre un PR describiendo qué cambia y por qué.

Publicar una versión nueva en npm: ver la sección siguiente.

---

## Publicar una versión

La publicación usa **Trusted Publishing (OIDC)**: tokens de vida corta firmados
por el runner de GitHub Actions. **Cero secretos en el repositorio** — no hay
`NPM_TOKEN` ni `NODE_AUTH_TOKEN`. El workflow hace `npm stage publish`, no
`npm publish`: el paquete queda *staged* y usted lo aprueba con 2FA.

El orden es contraintuitivo y lleno de trampas. Sígalo en este orden exacto:

### 1. La primera publicación es manual y necesita 2FA

El paquete `mogagod` todavía no existe en el registro, y *trusted publishing sólo
se puede configurar sobre un paquete que ya existe*. En su máquina:

```bash
npm login
npm publish          # pide el OTP de su app de autenticación
# o bien: npm publish --otp=<código>
```

npm exige 2FA para publicar.

### 2. Configurar el Trusted Publisher

En `https://www.npmjs.com/package/mogagod/settings` → sección **Trusted Publisher** →
**Add trusted publisher** → **GitHub Actions**:

| Campo | Valor |
|---|---|
| Organization or user | `Mrbluntec` |
| Repository | `MogaGodAgency` |
| Workflow filename | `publish.yml` — **sólo el nombre del fichero**, no la ruta; debe existir en `.github/workflows/` |
| Allowed actions | marcar **`npm stage publish`** (siempre permitido) y, si quiere que pueda publicar directo, también `npm publish` |

> **Dos avisos que duelen si no se saben:**
>
> - Una configuración recién creada **expira si no completa su primera publicación
>   con éxito en 2 días**. Si expira, hay que borrarla y crear otra.
> - Los campos (usuario, repo, fichero de workflow) **no se pueden editar después**:
>   si se equivocan, hay que borrar la conexión y crear otra.

### 3. Publicar una versión

```bash
git tag v1.0.1 && git push origin v1.0.1
```

El workflow (`.github/workflows/publish.yml`) stagea el paquete. No publica: stagea.

### 4. Aprobar (usted, con 2FA)

```bash
npm stage approve mogagod@1.0.1
```

o desde <https://www.npmjs.com/package/mogagod>. **El paquete no es público hasta
que se aprueba.**

### 5. Opcional y recomendado

En *Package settings → Publishing access*, activar **"Require two-factor
authentication and disallow tokens"**. No rompe el trusted publisher (que usa
OIDC, no tokens) y cierra la puerta a cualquier token suelto.

---

## Licencia

**MIT** — Copyright (c) 2026 Miguel Ángel Ordóñez Ramos. Ver [LICENSE](LICENSE).

El software de terceros (packs de skills y assets de la oficina) conserva sus licencias
originales y su atribución está en [NOTICE](NOTICE). Los packs externos **no** se distribuyen
con este repositorio: se clonan en el commit fijado de `skills/packs.json` al instalar.
