#!/usr/bin/env bash
# bridge.sh — conecta un proyecto con la memoria de agencia.
# Uso: bridge.sh <directorio-proyecto> <slug-cliente> [--force]
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CORE="${AI_AGENCY_CORE:-$SELF}"
SRC_DIR="${1:-}"; SLUG="${2:-}"; FORCE="${3:-}"

die() { printf '✗ %s\n' "$*" >&2; exit 1; }
[ -n "$SRC_DIR" ] && [ -n "$SLUG" ] || die "Uso: bridge.sh <directorio-proyecto> <slug-cliente>"
[ -d "$SRC_DIR" ] || die "No existe el directorio: $SRC_DIR"
[ -d "$CORE/clients/$SLUG" ] || die "Cliente no registrado: $SLUG (usa: agency new \"Nombre\")"

DIR="$(cd "$SRC_DIR" && pwd)"
TARGET="$DIR/AGENTS.md"
MARK="cliente: $SLUG"

if [ -f "$TARGET" ] && grep -q "^$MARK\$" "$TARGET"; then
  printf '· %s ya apunta a %s\n' "$TARGET" "$SLUG"
elif [ -f "$TARGET" ] && [ "$FORCE" != "--force" ]; then
  die "AGENTS.md ya existe y apunta a otro contexto. Revisa o usa --force (se respalda)."
fi

if [ -f "$TARGET" ] && [ "$FORCE" = "--force" ]; then
  cp "$TARGET" "$TARGET.bak.$(date +%Y%m%d-%H%M%S)"
fi

cat > "$TARGET" <<EOF
# AGENTS.md — puente de memoria de agencia
$MARK
core: $CORE

> Este archivo lo lee cualquier agente (Antigravity, Claude Code, Codex, OpenCode).
> No editar a mano: regenerar con scripts/bridge.sh

## Al iniciar
1. Reglas globales: \`$CORE/core/GLOBAL_RULES.md\`
2. Orquestador: \`$CORE/core/ORCHESTRATOR.md\`
3. Contexto del cliente: \`$CORE/clients/$SLUG/\` (BRAND_DNA, ARCHITECTURE, PROJECT_MAP, CHANGELOG_LOG)
4. Atajo: \`$CORE/scripts/agency context $SLUG\`

## Al terminar
Registra el handoff:
\`$CORE/scripts/agency log $SLUG --agent "<rol>" --action "..." --next "..."\`
EOF

for link in CLAUDE.md GEMINI.md; do
  path="$DIR/$link"
  if [ -L "$path" ]; then
    rm "$path"
  elif [ -f "$path" ]; then
    if grep -q "^$MARK\$" "$path" 2>/dev/null; then
      printf '· %s ya apunta a %s\n' "$link" "$SLUG"; continue
    fi
    mv "$path" "$path.bak.$(date +%Y%m%d-%H%M%S)"
    printf '· %s respaldado\n' "$link"
  fi
  ln -s AGENTS.md "$path"
  printf '· %s -> AGENTS.md\n' "$link"
done

printf '✓ Puente creado en %s (%s)\n' "$DIR" "$SLUG"
