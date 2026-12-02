#!/usr/bin/env bash
# serve.sh — arranca la oficina completa: bus de estado + servidor estático.
# Uso:  ./office/serve.sh [puerto]        (por defecto 8080)
set -uo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${1:-8080}"
BUS_PORT="${OFFICE_PORT:-8787}"

say() { printf '%s\n' "$*"; }

# ¿puerto ocupado?
if lsof -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  say "⚠ el puerto $PORT ya está ocupado; pruebe: ./office/serve.sh $((PORT+1))"
  exit 1
fi

# bus de estado (opcional pero recomendado)
if ! lsof -iTCP:"$BUS_PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  node "$SELF/office/server/status-server.mjs" >/tmp/moga-bus.log 2>&1 &
  BUS_PID=$!
  say "✓ bus de estado en http://localhost:$BUS_PORT"
else
  BUS_PID=""
  say "· bus ya estaba corriendo en $BUS_PORT"
fi

python3 -m http.server "$PORT" --directory "$SELF" >/tmp/moga-http.log 2>&1 &
WEB_PID=$!
sleep 0.8

say ""
say "  Oficina (vista oficial): http://localhost:$PORT/office/agency.html"
say "  Escena Claude Office:   http://localhost:$PORT/office/scene.html"
say "  Iso + pixel:            http://localhost:$PORT/office/isopixel.html"
say "  Pixel puro:            http://localhost:$PORT/office/pixel.html"
say "  Isométrica:            http://localhost:$PORT/office/preview.html"
say ""
say "  Ctrl+C para detener."

cleanup() {
  kill "$WEB_PID" 2>/dev/null
  [ -n "$BUS_PID" ] && kill "$BUS_PID" 2>/dev/null
  say "detenido."
}
trap cleanup INT TERM

if command -v open >/dev/null 2>&1; then
  open "http://localhost:$PORT/office/agency.html" 2>/dev/null || true
fi

wait "$WEB_PID"
