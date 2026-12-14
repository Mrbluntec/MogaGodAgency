#!/usr/bin/env bash
# fetch-threejs-docs.sh — refresca la referencia oficial de three.js en disco.
#
# Sólo descarga; no ejecuta nada del upstream y no toca el sistema.
# Uso:  ./fetch-threejs-docs.sh [tag]     (por defecto: el tag pineado en SKILL.md)
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REF="$SELF/reference"

TAG="${1:-r187}"
OWNER="mrdoob/three.js"
RAW="https://raw.githubusercontent.com/$OWNER/$TAG"

mkdir -p "$REF"

fetch() { # $1 = ruta en el repo, $2 = fichero destino
  if curl -fsSL --retry 3 --max-time 120 "$RAW/$1" -o "$2.tmp"; then
    mv -f "$2.tmp" "$2"
    printf '  ✓ %-24s %sb\n' "$1" "$(wc -c < "$2" | tr -d ' ')"
  else
    rm -f "$2.tmp"
    printf '  ✗ %s (no disponible en %s)\n' "$1" "$TAG" >&2
    return 1
  fi
}

echo "three.js · tag $TAG"
fetch "docs/llms.txt"      "$REF/llms.txt"       || true
fetch "docs/llms-full.txt" "$REF/llms-full.txt"  || true
fetch "LICENSE"            "$REF/LICENSE-threejs.txt" || true

# AGENTS.md sólo existe en la rama `dev`, no en los tags de release.
DEV_SHA="$(curl -fsSL "https://api.github.com/repos/$OWNER/commits/dev" \
  | sed -n 's/.*"sha": *"\([0-9a-f]\{40\}\)".*/\1/p' | head -1 || true)"
if [ -n "$DEV_SHA" ]; then
  if curl -fsSL --retry 3 --max-time 60 \
       "https://raw.githubusercontent.com/$OWNER/$DEV_SHA/AGENTS.md" -o "$REF/AGENTS-upstream.md.tmp"; then
    mv -f "$REF/AGENTS-upstream.md.tmp" "$REF/AGENTS-upstream.md"
    printf '  ✓ %-24s %sb (dev %s)\n' "AGENTS.md" "$(wc -c < "$REF/AGENTS-upstream.md" | tr -d ' ')" "${DEV_SHA:0:7}"
  else
    rm -f "$REF/AGENTS-upstream.md.tmp"
    printf '  ✗ AGENTS.md (rama dev)\n' >&2
  fi
fi

cat > "$REF/VERSION.txt" <<EOF
tag: $TAG
dev_commit: ${DEV_SHA:-desconocido}
refrescado: $(date -u +%Y-%m-%dT%H:%M:%SZ)
origen: https://github.com/$OWNER
EOF

echo "  → $REF/VERSION.txt"
echo "  recuerda: llms-full.txt se busca con grep, no se vuelca en el contexto."
