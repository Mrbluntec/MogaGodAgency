#!/usr/bin/env bash
# print.sh — convierte los manuales HTML en PDF con Chrome headless.
#
# El PDF es un ARTEFACTO: se regenera desde el HTML, nunca se edita a mano.
# Requiere Google Chrome (probado con 158). Sin dependencias de Python, sin LaTeX.
#
#   ./print.sh            imprime los dos manuales
#   ./print.sh guia       sólo la guía
#   ./print.sh tutorial   sólo el tutorial
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

[ -x "$CHROME" ] || { echo "✗ falta Google Chrome en $CHROME" >&2; exit 1; }

print_one() { # $1 = base (guia-chat | tutorial-antigravity-claude)  $2 = nombre del PDF
  local base="$1" out="$2"
  local html="$SELF/$base.html"
  [ -f "$html" ] || { echo "✗ falta $html" >&2; return 1; }
  echo "· $base.html → $out"
  "$CHROME" \
    --headless=new \
    --disable-gpu \
    --no-sandbox \
    --no-pdf-header-footer \
    --virtual-time-budget=4000 \
    --print-to-pdf="$SELF/$out" \
    "file://$html" 2>/dev/null
  [ -s "$SELF/$out" ] && echo "  ✓ $(du -h "$SELF/$out" | cut -f1)" || { echo "  ✗ no se generó" >&2; return 1; }
}

case "${1:-todo}" in
  guia)     print_one guia-chat "MogaGod_Agency_Guia_Chat_Peticiones_y_Capacidades.pdf" ;;
  tutorial) print_one tutorial-antigravity-claude "MogaGod_Agency_Tutorial_Antigravity_Claude.pdf" ;;
  todo)
    print_one guia-chat "MogaGod_Agency_Guia_Chat_Peticiones_y_Capacidades.pdf"
    print_one tutorial-antigravity-claude "MogaGod_Agency_Tutorial_Antigravity_Claude.pdf"
    ;;
  *) echo "uso: $0 [guia|tutorial|todo]" >&2; exit 1 ;;
esac

echo "listo. Verifica páginas con: python3 pdf2txt.py <pdf> | grep -c 'PÁGINA'"
