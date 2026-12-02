#!/usr/bin/env bash
# vendor-skills.sh — congela dentro del paquete las skills LOCALES de las que depende el sistema.
#
# Copia desde la biblioteca local a skills/vendor/<nombre>/ y regenera el manifiesto común.
# Los packs externos (repositorios de terceros) no pasan por aquí: usan scripts/vendor-pack.sh.
# Idempotente: reejecutar sincroniza (y elimina archivos que ya no existan en el origen).
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="${1:-$HOME/.config/opencode/skills}"
VENDOR="$SELF/skills/vendor"
LIST="$SELF/skills/vendor.list"

[ -d "$SRC" ] || { echo "✗ biblioteca de origen inexistente: $SRC"; exit 1; }
[ -f "$LIST" ] || { echo "✗ falta $LIST"; exit 1; }

mkdir -p "$VENDOR"
added=0; skipped=0; missing=0; protected=0

trim() { printf '%s' "$1" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//'; }

while read -r line; do
  line="${line%%#*}"
  [ -n "$(trim "$line")" ] || continue

  # Formato: `nombre` o `nombre|/ruta/al/origen`. La ruta permite tomar una skill de
  # ~/.codex/skills o ~/.claude/skills sin moverla de su entorno.
  name="$(trim "${line%%|*}")"
  src_override=""
  case "$line" in
    *"|"*) src_override="$(trim "${line#*|}")" ;;
  esac

  src="$SRC"
  if [ -n "$src_override" ]; then
    # Ojo: `${var#~/}` expande la tilde del patrón; se corta por substring.
    case "$src_override" in
      "~/"*) src="$HOME/${src_override:2}" ;;
      *)     src="$src_override" ;;
    esac
  fi

  [ -n "$name" ] || continue

  # Un pack externo manda sobre la copia local del mismo nombre.
  if [ -f "$VENDOR/$name/.pack" ]; then
    printf '· %s: pertenece al pack %s, se respeta\n' "$name" "$(cat "$VENDOR/$name/.pack")"
    protected=$((protected+1)); continue
  fi

  if [ ! -d "$src/$name" ]; then
    if [ -d "$VENDOR/$name" ]; then
      printf '· %s: no está en origen, se conserva la copia existente\n' "$name"
    else
      printf '⚠ %s: no encontrada en %s\n' "$name" "$src"; missing=$((missing+1))
    fi
    continue
  fi

  rsync -a --delete "$src/$name/" "$VENDOR/$name/"
  added=$((added+1))
done < "$LIST"

# ---------------------------------------------------------------- manifiesto
node "$SELF/scripts/build-skill-manifest.mjs"

printf '\n✓ %d locales sincronizadas · %d ausentes · %d protegidas por pack · %s en disco\n' \
  "$added" "$missing" "$protected" "$(du -sh "$VENDOR" | cut -f1)"
printf '  manifiesto: skills/vendor/manifest.json\n  índice:     skills/vendor/INDEX.md\n'
