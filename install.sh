#!/usr/bin/env bash
# install.sh — instala / actualiza MogaGod Agency en esta máquina.
#
# DOS MODOS DE EJECUCIÓN
#   · remoto : curl -fsSL https://raw.githubusercontent.com/Mrbluntec/MogaGodAgency/main/install.sh | bash
#              Sólo llega este fichero: se descarga el repo, se extrae en el
#              destino y el script se re-invoca a sí mismo en modo local.
#   · local  : ./install.sh   (ya estás en un clon o en la instalación)
#
# FLAGS
#   --local            (interno) fuerza el modo local
#   --no-skills        no traer los packs externos de skills
#   --full             traer packs + re-vendear la biblioteca local de skills
#   --refresh-skills   alias histórico de --full (compatibilidad)
#   --dest <ruta>      destino de la instalación
#   --help
#
# VARIABLES DE ENTORNO
#   AI_AGENCY_CORE     destino de la instalación (por defecto $HOME/ai-agency-core)
#
# IDEMPOTENCIA
#   · Nunca se borra la memoria de clientes (clients/) ni el estado (state/) del
#     destino: son datos del usuario y no viajan en el repositorio.
#   · Todo lo que se toca se respalda antes con marca de tiempo.
#   · Correrlo dos veces no cambia nada.
set -euo pipefail

REPO_SLUG="Mrbluntec/MogaGodAgency"
REPO_BRANCH="main"
TARBALL_URL="https://github.com/${REPO_SLUG}/archive/refs/heads/${REPO_BRANCH}.tar.gz"

# ── arguments ───────────────────────────────────────────────────────────────
MODE=""
PACKS="default"        # default | no | yes
LOCAL_LIB_MODE="default"
DEST="${AI_AGENCY_CORE:-$HOME/ai-agency-core}"

usage() {
  # La cabecera de este fichero es la ayuda: se imprime tal cual, sin código.
  awk 'NR>1 && /^#/ { sub(/^# ?/, ""); print; next } NR>1 { exit }' "$0"
  cat <<'TXT'

Ejemplos:
  curl -fsSL https://raw.githubusercontent.com/Mrbluntec/MogaGodAgency/main/install.sh | bash
  curl -fsSL https://raw.githubusercontent.com/Mrbluntec/MogaGodAgency/main/install.sh | bash -s -- --no-skills
  npx mogagod install
TXT
}

PASSTHRU=()
while [ $# -gt 0 ]; do
  case "$1" in
    --local)            MODE="local"; PASSTHRU+=("--local") ;;
    --no-skills)        PACKS="no"; LOCAL_LIB_MODE="no"; PASSTHRU+=("--no-skills") ;;
    --full)             PACKS="yes"; LOCAL_LIB_MODE="yes"; PASSTHRU+=("--full") ;;
    --refresh-skills)   PACKS="yes"; LOCAL_LIB_MODE="yes"; PASSTHRU+=("--refresh-skills") ;;
    --dest)             PASSTHRU+=("--dest"); shift; DEST="${1:?--dest necesita una ruta}"; PASSTHRU+=("$DEST") ;;
    --dest=*)           DEST="${1#--dest=}"; PASSTHRU+=("--dest=$DEST") ;;
    -h|--help)          usage; exit 0 ;;
    *)                  printf '✗ flag desconocido: %s (usa --help)\n' "$1" >&2; exit 2 ;;
  esac
  shift
done

say()  { printf '%s\n' "$*"; }
warn() { printf '⚠ %s\n' "$*" >&2; }
die()  { printf '✗ %s\n' "$*" >&2; exit 1; }

# ── ¿modo remoto o local? ───────────────────────────────────────────────────
# Con `curl | bash` el script llega solo: no hay install.sh hermano ni scripts/.
# Con `bash /ruta/install.sh` el fichero existe, pero su carpeta no tiene el
# árbol: también es remoto.
SELF_ARG="${BASH_SOURCE[0]:-$0}"
SELF_DIR=""
if [ -n "$SELF_ARG" ] && [ -f "$SELF_ARG" ]; then
  SELF_DIR="$(cd "$(dirname "$SELF_ARG")" 2>/dev/null && pwd || true)"
fi
if [ -z "$MODE" ]; then
  if [ -n "$SELF_DIR" ] && [ -f "$SELF_DIR/scripts/install-mcp.mjs" ]; then
    MODE="local"
  else
    MODE="remote"
  fi
fi

printf '\n'
printf '╭──────────────────────────────────────────────╮\n'
printf '│  MOGAGOD AGENCY · instalación de la agencia   │\n'
printf '╰──────────────────────────────────────────────╯\n\n'

# ═══════════════════════════════════════════════════════════════════════════
# MODO REMOTO: descargar el repo y re-invocarse en modo local
# ═══════════════════════════════════════════════════════════════════════════
if [ "$MODE" = "remote" ]; then
  say "  origen : $TARBALL_URL"
  say "  destino: $DEST"
  say "  modo   : remoto (descargando el repositorio)"
  say ""

  command -v curl >/dev/null 2>&1 || die "curl no está disponible: instálalo o usa el paquete npm (npx mogagod install)."
  command -v tar  >/dev/null 2>&1 || die "tar no está disponible."

  TMP="$(mktemp -d "${TMPDIR:-/tmp}/mogagod-install.XXXXXX")"
  cleanup() {
    case "${TMP:-}" in
      *mogagod-install.*) [ -d "$TMP" ] && rm -rf "$TMP" ;;
    esac
  }
  trap cleanup EXIT INT TERM

  say "  ↓ descargando…"
  if ! curl -fsSL --retry 3 --retry-delay 2 "$TARBALL_URL" -o "$TMP/repo.tar.gz"; then
    die "no se pudo descargar $TARBALL_URL (¿red o rama '$REPO_BRANCH' inexistente?)."
  fi
  mkdir -p "$TMP/x"
  tar -xzf "$TMP/repo.tar.gz" -C "$TMP/x" || die "el tarball descargado no se pudo extraer."

  # `find | head -1` mata a find con SIGPIPE: con pipefail eso abortaría el script.
  ROOT="$(find "$TMP/x" -mindepth 1 -maxdepth 1 -type d | head -1 || true)"
  [ -n "$ROOT" ] || die "el tarball no trae la raíz del repositorio."
  [ -f "$ROOT/install.sh" ] || die "el tarball no trae install.sh."

  mkdir -p "$DEST"
  rsync -a --exclude '.git' --exclude '.DS_Store' "$ROOT/" "$DEST/" \
    || die "no se pudo copiar el repositorio a $DEST."

  say "  ✓ repositorio copiado a $DEST"
  say "  → continuando en modo local"
  say ""

  # En modo remoto, por defecto, sí se traen los packs: es una instalación
  # nueva y las skills externas son parte del producto.
  if [ "$PACKS" = "default" ]; then PACKS="yes"; fi
  if [ "$LOCAL_LIB_MODE" = "default" ]; then LOCAL_LIB_MODE="yes"; fi
  ARGS=(--local)
  if [ "$PACKS" = "yes" ]; then ARGS+=("--full"); fi
  if [ "$PACKS" = "no" ]; then ARGS+=("--no-skills"); fi
  # --local puede venir ya en PASSTHRU: se filtra para no duplicarlo.
  for a in ${PASSTHRU[@]+"${PASSTHRU[@]}"}; do [ "$a" = "--local" ] || ARGS+=("$a"); done

  rc=0
  bash "$DEST/install.sh" "${ARGS[@]}" || rc=$?
  exit $rc
fi

# ═══════════════════════════════════════════════════════════════════════════
# MODO LOCAL
# ═══════════════════════════════════════════════════════════════════════════
SRC="${SELF_DIR:-$DEST}"
[ -f "$SRC/install.sh" ] || die "no encuentro el árbol de la agencia en $SRC"

say "  origen : $SRC"
say "  destino: $DEST"
say "  modo   : local"
say ""

# ── 0. requisitos ──────────────────────────────────────────────────────────
missing=0
for tool in node git python3 rsync; do
  if command -v "$tool" >/dev/null 2>&1; then
    say "  ✓ $tool $(command -v "$tool")"
  else
    say "  ✗ $tool falta"; missing=1
  fi
done
if command -v node >/dev/null 2>&1; then
  nvmaj="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
  if [ "$nvmaj" -lt 18 ]; then
    warn "node $nvmaj es antiguo; el MCP y la oficina piden 18 o superior"
  fi
fi
if [ "$missing" -ne 0 ]; then
  say ""
  die "faltan herramientas. En macOS: brew install node git python rsync"
fi

# ── 1. árbol ────────────────────────────────────────────────────────────────
# Nunca se borra clients/ ni state/ del destino: son datos del usuario y no
# viajan en el repositorio. Por eso el rsync excluye clients/* (salvo la
# plantilla) y state/ completos, y no lleva --delete.
if [ "$SRC" != "$DEST" ]; then
  mkdir -p "$DEST"
  rsync -a \
    --exclude '.git' --exclude '.DS_Store' \
    --exclude '/state/' \
    --include '/clients/_template/' --include '/clients/_template/***' \
    --exclude '/clients/*' \
    "$SRC/" "$DEST/"
  say ""
  say "  ✓ árbol sincronizado (clients/ y state/ del destino intactos)"

# La versión instalada queda escrita: es lo que permite avisar de una nueva y
# saber si "update" tiene algo que traer.
mkdir -p "$DEST/state"
node -e 'const fs=require("fs");const p=process.argv[1];let v="desconocida";try{v=JSON.parse(fs.readFileSync(p,"utf8")).version}catch{}fs.writeFileSync(process.argv[2],JSON.stringify({version:v,at:new Date().toISOString()},null,2))' \
  "$DEST/package.json" "$DEST/state/version.json" 2>/dev/null || true
else
  say ""
  say "  · ya estás en $DEST, sin copia"
fi

# ── 2. permisos ────────────────────────────────────────────────────────────
chmod +x "$DEST/scripts/agency" "$DEST/scripts/sync-env.sh" \
         "$DEST/scripts/new-client.sh" "$DEST/scripts/bridge.sh" \
         "$DEST/scripts/vendor-skills.sh" "$DEST/scripts/vendor-pack.sh" \
         "$DEST/scripts/build-skill-manifest.mjs" \
         "$DEST/office/serve.sh" "$DEST/office/tools/office-window.sh" 2>/dev/null || true
chmod +x "$DEST/mcp-memory-server/server.mjs" 2>/dev/null || true
chmod +x "$DEST/install.sh" 2>/dev/null || true
say "  ✓ permisos de ejecución"

# ── 3. MCP en los cinco entornos ───────────────────────────────────────────
say ""
if command -v node >/dev/null 2>&1; then
  # Un fallo aquí (un destino sin escribir) NO debe abortar la instalación
  # entera: install.sh tiene 'set -euo pipefail' y con esto se quedaban sin
  # skills, sin hooks y sin comandos.
  node "$DEST/scripts/install-mcp.mjs" || warn "el MCP no quedó registrado en todos los destinos (revisa arriba)"
  # Codex: encadenar nuestro publicador al notify original
  node "$DEST/scripts/install-codex-notify.mjs" || true
else
  warn "node ausente: el MCP y la CLI no funcionarán"
fi

# ── 4. skills, comandos y hooks en los entornos ────────────────────────────
say ""
bash "$DEST/scripts/sync-env.sh"

# ── 5. hooks de Claude Code ────────────────────────────────────────────────
if command -v node >/dev/null 2>&1 && [ -f "$HOME/.claude/settings.json" ]; then
  node "$DEST/scripts/install-hooks.mjs" || true
fi

# ── 6. packs externos de skills ────────────────────────────────────────────
# El repositorio NO los trae: se clonan en el commit fijado de packs.json.
# Sin red la agencia funciona igual (sólo faltan las skills externas).
if [ "$PACKS" = "yes" ]; then
  say ""
  say "── packs externos de skills (requiere red)"
  if bash "$DEST/scripts/vendor-pack.sh"; then
    say "  ✓ packs instalados"
  else
    warn "no se pudieron clonar los packs externos: la agencia funciona igual, pero faltan esas skills"
    warn "  reintento: bash $DEST/scripts/vendor-pack.sh"
  fi
else
  say ""
  say "  · packs externos omitidos (usa --full o --refresh-skills para traerlos)"
fi

# ── 7. biblioteca local de skills ──────────────────────────────────────────
# Es la biblioteca personal del Sr. Ordóñez: no viaja en el repositorio y
# sólo existe en su máquina. Si no está, se avisa en una línea y se sigue.
LOCAL_LIB="${MOGAGOD_LOCAL_SKILLS:-$HOME/.config/opencode/skills}"
if [ "$LOCAL_LIB_MODE" = "yes" ]; then
  if [ -d "$LOCAL_LIB" ]; then
    bash "$DEST/scripts/vendor-skills.sh" || warn "no se pudo re-vendear la biblioteca local de skills"
  else
    warn "biblioteca local de skills no encontrada en $LOCAL_LIB: se omite (es material personal, no viaja en el repo)"
  fi
fi

# ── 8. enlace de conveniencia ──────────────────────────────────────────────
if [ -w "$HOME" ]; then
  ln -sfn "$DEST" "$HOME/MogaGodAgency" 2>/dev/null && say "  ✓ enlace: ~/MogaGodAgency → $DEST"
fi

# ── 9. PATH ────────────────────────────────────────────────────────────────
case ":$PATH:" in
  *":$HOME/.local/bin:"*) ;;
  *) warn "añade esto a tu ~/.zshrc:"
     warn "    export PATH=\"$HOME/.local/bin:\$PATH\"" ;;
esac

# ── 10. memoria versionada localmente (sin remoto, sin secretos) ───────────
# Si el destino ya vive dentro de un repositorio mayor, no se inicializa otro
# ni se commitea: se respeta el repo del usuario.
if [ ! -d "$DEST/.git" ] && command -v git >/dev/null 2>&1; then
  top="$(git -C "$DEST" rev-parse --show-toplevel 2>/dev/null || true)"
  if [ -z "$top" ]; then
    git -C "$DEST" init -q
    git -C "$DEST" add -A
    git -C "$DEST" -c user.name="ai-agency-core" -c user.email="core@localhost" \
        commit -qm "chore: instalación de ai-agency-core" || true
    say "  ✓ repositorio local inicializado (la memoria queda versionada en la máquina)"
  else
    say "  · $DEST ya está dentro de un repositorio git ($top): no se toca"
  fi
fi

# ── 11. diagnóstico ────────────────────────────────────────────────────────
say ""
"$DEST/scripts/agency" doctor || warn "el diagnóstico reporta problemas: revisa arriba"

# ── 12. resumen ────────────────────────────────────────────────────────────
nvendor=0
[ -d "$DEST/skills/vendor" ] && nvendor="$(find "$DEST/skills/vendor" -mindepth 1 -maxdepth 1 -type d ! -name '_*' ! -name '.*' | wc -l | tr -d ' ')"
npropias=0
for d in "$DEST"/skills/*/; do
  [ -d "$d" ] || continue
  b="$(basename "$d")"
  [ "$b" = "vendor" ] && continue
  if [ -f "$d/SKILL.md" ]; then
    npropias=$((npropias + 1))
  else
    npropias=$((npropias + $(find "$d" -mindepth 2 -maxdepth 2 -name SKILL.md | wc -l | tr -d ' ')))
  fi
done

say ""
say "╭─ resumen ─────────────────────────────────────────╮"
say "  destino .............. $DEST"
say "  skills propias ....... $npropias"
say "  skills vendorizadas .. $nvendor"
say "  MCP ................. OpenCode, Claude Code, Codex, Antigravity"
say "  comandos ............. /moga · /agency"
say "  enlace ............... ~/MogaGodAgency"
say "╰─────────────────────────────────────────────────────╯"
say ""
say "  Primer movimiento:"
say "    agency new \"Nombre del Cliente\"          # abre un cliente"
say "    agency office open                       # enciende la oficina virtual"
say "    agency brief                             # estado de la agencia"
say ""
