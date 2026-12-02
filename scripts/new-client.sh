#!/usr/bin/env bash
# new-client.sh — atajo: crea cliente y enlaza la carpeta del proyecto.
# Uso: new-client.sh <slug-o-nombre> <ruta-del-proyecto> ["Nombre Visible"]
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CORE="${AI_AGENCY_CORE:-$SELF}"

if [ $# -lt 2 ]; then
  cat <<'TXT'
Uso: new-client.sh <slug> <ruta-del-proyecto> ["Nombre Visible"]

  new-client.sh luvibsys ~/Proyectos/luvibsys-web "Luvibsys"
TXT
  exit 1
fi

SLUG="$1"; PROJECT_DIR="$2"; NAME="${3:-$1}"

if [ ! -d "$CORE/clients/$SLUG" ]; then
  "$CORE/scripts/agency" new "$NAME" "$SLUG"
else
  printf '· memoria de %s ya existe\n' "$SLUG"
fi

mkdir -p "$PROJECT_DIR"
"$CORE/scripts/bridge.sh" "$PROJECT_DIR" "$SLUG"

printf '\n✓ Listo: %s ↔ %s\n' "$SLUG" "$PROJECT_DIR"
printf '  Contexto: agency context %s\n' "$SLUG"
