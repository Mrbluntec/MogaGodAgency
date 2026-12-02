# NOTAS DE SEGURIDAD

## Por qué este proyecto no sobrescribe tus configuraciones

La primera versión del script de instalación (la del 2026-11-19) hacía esto:

```bash
ln -sf "$CORE_DIR/core/GLOBAL_RULES.md" "$HOME/.config/opencode/AGENTS.md"
rm -rf "$HOME/.claude/agents" "$HOME/.config/opencode/agent" "$HOME/.config/opencode/skill"
```

En esta máquina eso significa:

| Acción original | Consecuencia real |
|---|---|
| Symlink sobre `~/.config/opencode/AGENTS.md` | Se pierden los ~14 KB del protocolo MogaGodAgent |
| `rm -rf ~/.config/opencode/agent` | Se borran jarvis-code, creative-agency-director, after-effects-master, moga-god-agent, mogaagent |
| `rm -rf ~/.claude/skills` / `~/.config/opencode/skill` | Se borra el arsenal de skills instalado (~164 entradas) |
| Symlink sobre `~/.codex/AGENTS.md`, `~/.gemini/GEMINI.md` | Se pierde cualquier instrucción previa de esos entornos |

Ninguna de esas operaciones tenía respaldo ni comprobación de existencia.

## Sustitución aplicada

| Antes | Ahora |
|---|---|
| `ln -sf reglas → AGENTS.md` | Bloque marcado `AGENCY-CORE START/END` añadido al final del archivo existente |
| `rm -rf carpeta_de_agentes` | Instalación por archivo con `cp -n` / `ln -sfn` uno a uno: lo existente se respeta |
| `rm -rf carpeta_de_skills` | Enlace por skill dentro de la carpeta existente, sin tocar las demás |
| Sin respaldo | `cp -p archivo archivo.bak.YYYYMMDD-HHMMSS` antes de cualquier modificación |
| Una sola pasada destructiva | Idempotente: reejecutar no cambia nada |

## Regla permanente

`scripts/sync-env.sh` **nunca** ejecuta `rm -rf` sobre una ruta de configuración del usuario.
Si alguna vez hace falta reemplazar algo, primero se respalda, y se informa al Señor antes.

La memoria de clientes (`clients/<slug>/`) es intocable: `install.sh` nunca usa `rsync --delete`.

---

# EDITAR CONFIGURACIONES DE CLIENTE (regla permanente)

Las configuraciones de los clientes (`~/.claude.json`, `~/.config/opencode/opencode.jsonc`,
`~/.codex/config.toml`, `~/.gemini/settings.json`) se editan **solo** con
`scripts/install-mcp.mjs` y `scripts/mcp-gate.mjs`, y mediante las utilidades de
`scripts/lib/fsx.mjs`. Nada de cirugía con `sed`, `perl` ni regex a mano.

## Por qué: un incidente real (2026-11-26)

Al instalar los conectores de Blender y After Effects, `~/.codex/config.toml` quedó
**con TOML inválido** y Codex dejó de poder leerlo. Dos causas, ambas en el
instalador:

1. **La regex de sección cortaba en el primer fin de línea** (lookahead `$` con
   flag `m`), así que al "actualizar" una entrada se reescribía sólo la cabecera
   y el cuerpo viejo quedaba huérfano: claves duplicadas en la misma tabla.
2. **`env` se escribía en sintaxis JSON** (`{"K":"V"}`) dentro de TOML. Una tabla
   inline de TOML no es JSON: es `{ K = "V" }`. Codex no parsea el fichero entero.

Además, en una segunda tanda aparecieron tres trampas más:

| Trampa | Qué rompía |
|---|---|
| `\Z` en una regex de JavaScript | Es sintaxis de PCRE. En JS es la letra literal "Z": la **última sección** de cada TOML quedaba invisible. |
| `\r` y `\n` dentro de una cadena de *replacement* | Se interpretan como caracteres de control: se insertaban CR/LF literales y el TOML quedaba inservible. Se usa una función de reemplazo. |
| Buscar una clave por nombre en el fichero entero | `~/.claude.json` tiene "ae-mcp" **dos veces** (contador de uso en `skillUsage` y el servidor real) y un `mcpServers` **por proyecto**. Editar el equivocado rompe el bueno. |

## Las reglas que salieron de ahí

1. **Nunca una regex que busque `},`** en un JSON: corta en el cierre de un
   objeto anidado. Contar llaves (`matchBrace`).
2. **Anclar la búsqueda al contenedor raíz** y, dentro de él, sólo a las claves
   de primer nivel (`rootContainer` + `depthZeroKey`).
3. **En TOML, una sección va hasta la siguiente línea que empieza por `[`.**
   El fin de fichero se reconoce con `(?![\s\S])`, nunca con `\Z`.
4. **Preservar lo que el usuario escribió.** Al actualizar una entrada se
   *mergea* (claves extra, `enabled`, `cwd`, `startup_timeout_sec`…), no se
   reemplaza. Un install nunca borra el estado diferido.
5. **Escribir el destino primero, el vault después.** Si el destino falla, la
   definición sigue en el vault; al revés, se pierde en los dos sitios.
6. **Escribir atómico**: temporal + `rename`. Nunca truncar el fichero destino.
7. **Copias con milisegundos.** Con resolución de un segundo, un `defer` seguido
   de un `restore` se pisan la copia.
8. **Si algo no está instalable, no se escribe.** Un servidor sin `mcp` y
   `docutils` en su Python no se registra: es mejor no tenerlo que registrarlo
   roto.

## Cómo se comprueba

```bash
node scripts/test-gate.mjs     # 76 pruebas sobre un HOME de mentira
```

El banco trabaja con **fixtures sintéticos** en `/tmp`: **nunca** contra las
configuraciones reales. Tras cualquier cambio en esta puerta, se ejecuta; si el
banco falla, no se toca la máquina.

## El instalador no debe abortar por un destino (2026-11-26, noche)

`install.sh` tiene `set -euo pipefail` e invoca `install-mcp.mjs` sin
protección. Un solo destino que no se escribiera (Codex ausente, un cliente
sin el contenedor MCP) hacía que **la instalación entera de la agencia
abortara**: ni skills, ni hooks, ni comandos. El MCP ahora es tolerante a
fallos: avisa y sigue.

## El candado lo toman los dos (2026-11-26, noche)

`install-mcp.mjs` escribía los ficheros de cliente FUERA del candado que usa
la puerta. Con un `defer` y un `install` simultáneos, el vault acababa
diciendo "diferido" con el servidor **vivo** en el fichero (medido: 16-48% de
las corridas): la puerta desarmada sin que nadie lo notara. Los dos toman
ahora el MISMO candado, y la lectura del vault + la escritura del fichero
ocluyen el mismo ciclo.

## La lección del banco v3 (2026-11-26, noche)

La matriz de posiciones (v2) tapó el caso "primera del contenedor", pero la
cuarta auditoría encontró **otro** que el banco tampoco ejercitaba: una hermana
**de tipo string** (`"nota": "Hola, mundo"`). El cálculo del fin del valor de
la ancla cortaba en la primera coma *dentro* de la cadena y partía el JSON al
restaurar. La matriz tenía "hermana escalar", pero **numérica**: una string no
se parecía en nada a un número.

Y otra, más incómoda: el `restore` en Codex **borraba el `enabled = false`
que había puesto el usuario** (en `~/.codex/config.toml` lo tenía
`computer-use`), rearmándole el servidor. El restore sin registro en el vault
no debe tocar el fichero.

**La lección que se repite, por segunda vez**: un banco con fixtures que
sólo cubren la forma *feliz* deja vivos los bugs de la forma *real*. La
matriz de posiciones y tipos de hermanos tiene que estar, y tiene que estar
en el banco oficial, no en un arnés personal.

## La lección del banco v2 (2026-11-26, tarde)

El banco v2 usaba fixtures sintéticos y comparaba el fichero byte a byte, y
aun así pasaba 89/89 con un bug que **dejaba el `~/.claude.json` real
ilegible**: el `restore` de una entrada que es la PRIMERA del contenedor
insertaba una coma justo después de la llave (`"mcpServers": {,"`).

Causa: el fixture de Claude Code tenía siempre la entrada diferida en tercera
posición. El caso "primera del contenedor" — que es exactamente lo que pasa en
el `~/.claude.json` real, donde `ae-mcp` es la primera de ocho — **nunca se
ejercitaba**.

Ahora el banco recorre una **matriz**: la entrada en primera, media, última y
única posición; con comentario dentro; con env propio; anidada; de tipo http;
con hermana escalar delante; y cabecera JSONC con llaves — en Claude Code,
OpenCode y Codex, con validación tras CADA defer y CADA restore.

**La regla que sale de ahí**: un banco no es un contrato con el código, es un
contrato con las *formas* del mundo real. Si una fixture tiene siempre la misma
forma, el banco no cubre nada. Las formas raras van primero.

## La lección del banco v1 (2026-11-26)

El banco v1 sembraba los ficheros **reales** y comprobaba dos cosas: "el JSON
parsea" y "la entrada existe". Pasaba 56/56 con **tres bugs que destruyen
datos**: el `env` del usuario borrado, el `restore` que escribía la cadena
literal `undefined` en un servidor de tipo http, y el ciclo que no devolvía el
fichero byte a byte. Un banco que sólo mira "válido" y "presente" no ve la
destrucción: hay que comparar **el fichero entero, byte a byte**, y sembrar
fixtures que contengan las trampas (una llave dentro de un comentario, una
entrada anidada con el mismo nombre, un servidor sin `command`, una cabecera
TOML con comentario).


---

# LO QUE CADA CLIENTE HACE DE VERDAD (medido, 2026-11-26)

Dos afirmaciones que se dieron por buenas sin medirlas resultaron falsas. Aquí
consta lo medido, con cómo se midió, para no repetirlas.

## Codex SÍ difiere los esquemas de forma nativa — y POR HERRAMIENTA

Medido sobre el rollout real que Codex escribe en
`~/.codex/sessions/<fecha>/rollout-*.jsonl`: el prompt que envía al modelo
contiene un bloque `<tools>` de **2.576 bytes** con los 13 namespaces MCP
(sólo el nombre y una línea de descripción). `inputSchema` aparece **0 veces**
en todo el fichero. El binario `codex-core` trae el handler
`tools::handlers::tool_search` con ranking BM25 y la metadata
`tools.deferred_namespaces`.

**Consecuencia:** diferir un servidor MCP en Codex **no compra contexto** (sus
esquemas no se pagaban) y **sí cuesta capacidad** (el servidor deja de
arrancar y tarda una sesión en volver). Diferir a nivel de servidor en Codex es
NETAMENTE PERDEDOR frente al mecanismo nativo, que es más fino: herramienta a
herramienta, y en la sesión viva.

## Gemini CLI RECHAZA la clave `enabled` por servidor

```
$ HOME=/tmp/gg gemini mcp list
Invalid configuration in /tmp/gg/.gemini/settings.json:
Error in: mcpServers.rea
    Unrecognized key(s) in object: 'enabled'
```

El validador descarta el fichero entero: se quedan **sin MCP todos** los
servidores, no sólo el diferido. El mecanismo válido es una lista:

```json
{ "mcp": { "excluded": ["rea"] } }
```

Comprobado: `gemini mcp list` lo acepta y muestra `⛔ Blocked` sólo para ese
servidor, con el resto intacto.

## La lección

**Un cliente no se presupone: se mide.** En una ocasión fue al revés: se
suponió que Codex no difería y se construyó una política sobre esa suposición.
El ahorro que se anunciaba (286 esquemas, ~34k tokens por turno) era
inexistente: era el tamaño del catálogo, no lo que se pagaba.

Antes de afirmar una capacidad de un cliente, hay que **mirar lo que el
cliente manda de verdad**: el rollout de Codex, el `bundle` de Gemini, las
claves que acepta su validador. Y si no se puede medir, se declara como hueco
en vez de suponer.

## El vault guarda definiciones, y pueden contener credenciales

`state/mcp-vault.json` guarda el TEXTO ORIGINAL de cada servidor retirado para
poder devolverlo. Ese texto puede incluir `env` con variables que, en otro
despliegue, sean credenciales. Hoy sólo hay rutas, pero el fichero es JSON
plano y legible. **No se comparte, no se sube y no se versiona.** `state/` lleva
un `.gitignore` por si el core llega a ser repositorio.

---

# INSTALAR UN PLUGIN DE TERCEROS CON HOOKS (regla)

Un plugin con hooks ejecuta código en **cada** llamada de herramienta. Antes de
instalarlo:

1. **Leer el `package.json`**: ¿hay `preinstall`/`postinstall`? (context-mode: no).
2. **Ver los hooks**: qué comando corre, con qué timeout, en qué eventos.
3. **Buscar red**: `fetch(` y URLs en el binario. El README debe declarar cada
   llamada de red (context-mode declara cero telemetría y todo local).
4. **`--dry-run` primero**, y leer el plan: qué ficheros toca y cuáles no.
5. **Saber deshacerlo**: `--remove` o el comando equivalente.
6. **Verificar después** con su propio doctor (handshake MCP + una llamada de hook).

Si el plugin no verifica, **hace rollback solo** (context-mode lo hizo con
OpenCode): eso es buena señal. No se fuerza a mano lo que el plugin no pudo
verificar; se reporta el fallo.

Y una nota sobre licencias: `ELv2` es *source-available*, no OSI. Uso local
gratuito; no se puede ofrecer como servicio hospedado. Revisar antes de
empaquetar algo para un cliente.
