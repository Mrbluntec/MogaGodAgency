#!/usr/bin/env bash
# office-window.sh — deja la oficina encendida y abre (o enfoca) su ventana.
#
#   office-window.sh ensure   arranca bus + servidor estático si faltan. No toca la pantalla.
#   office-window.sh open     ensure + crea la ventana de la oficina.
#   office-window.sh focus    ensure + enfoca la ventana si ya existe; si no, la crea.
#   office-window.sh url      imprime la URL de la vista activa.
#   office-window.sh stop     detiene bus + servidor estático.
#
# Sin dependencias fuera de macOS (open, osascript, lsof, python3, node).
set -uo pipefail

CORE="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
WEB_PORT="${OFFICE_WEB_PORT:-8080}"
BUS_PORT="${OFFICE_PORT:-8787}"
VIEW="${OFFICE_VIEW:-agency.html}"
LOG_BUS="${OFFICE_LOG_BUS:-/tmp/moga-bus.log}"
LOG_WEB="${OFFICE_LOG_WEB:-/tmp/moga-http.log}"
STATE_DIR="$CORE/office/.state"

listen() { lsof -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; }

# ── servidores ──────────────────────────────────────────────────────────────
ensure_bus() {
  listen "$BUS_PORT" && return 0
  mkdir -p "$STATE_DIR"
  nohup node "$CORE/office/server/status-server.mjs" >"$LOG_BUS" 2>&1 &
  echo $! > "$STATE_DIR/bus.pid"
  for _ in 1 2 3 4 5 6 7 8 9 10; do listen "$BUS_PORT" && return 0; sleep 0.2; done
  return 1
}

ensure_web() {
  listen "$WEB_PORT" && return 0
  mkdir -p "$STATE_DIR"
  nohup python3 -m http.server "$WEB_PORT" --directory "$CORE" >"$LOG_WEB" 2>&1 &
  echo $! > "$STATE_DIR/web.pid"
  for _ in 1 2 3 4 5 6 7 8 9 10; do listen "$WEB_PORT" && return 0; sleep 0.2; done
  return 1
}

ensure() {
  ensure_bus || echo "⚠ bus de la oficina no arrancó (ver $LOG_BUS)" >&2
  ensure_web || echo "⚠ servidor estático no arrancó (ver $LOG_WEB)" >&2
}

stop_all() {
  for f in "$STATE_DIR/bus.pid" "$STATE_DIR/web.pid"; do
    [ -f "$f" ] && { kill "$(cat "$f")" 2>/dev/null; rm -f "$f"; }
  done
  pkill -f "http.server $WEB_PORT" 2>/dev/null
  pkill -f "office/server/status-server.mjs" 2>/dev/null
  echo "oficina detenida."
}

url() { printf 'http://localhost:%s/office/%s\n' "$WEB_PORT" "$VIEW"; }

# ── ventana ─────────────────────────────────────────────────────────────────
# Chrome con ventana propia (--app). Si ya hay una ventana con esta URL, la enfoca
# en vez de abrir otra: el usuario no quiere veinte pestañas de la oficina.
open_window() {
  local focus="${1:-focus}"
  local u; u="$(url)"
  local bid=""
  for pair in "/Applications/Google Chrome.app:com.google.Chrome" \
              "/Applications/Brave Browser.app:com.brave.Browser" \
              "$HOME/Applications/Google Chrome.app:com.google.Chrome"; do
    local p="${pair%%:*}" b="${pair##*:}"
    [ -d "$p" ] && { bid="$b"; break; }
  done

  if [ -z "$bid" ]; then
    # Sin navegador con ventana propia: se usa el del sistema.
    open "$u" >/dev/null 2>&1
    return $?
  fi

  # Cerrojo: si varios services abren a la vez, sólo uno crea la ventana.
  # Un cerrojo heredado de un proceso muerto dejaría la oficina sin ventana para
  # siempre: por eso se guarda el PID y un cerrojo sin dueño se reclamo.
  local lock="$STATE_DIR/window.lock"
  if ! mkdir "$lock" 2>/dev/null; then
    local lp; lp="$(cat "$lock/pid" 2>/dev/null || echo 0)"
    if [ "$lp" = "0" ] || ! kill -0 "$lp" 2>/dev/null; then
      rm -rf "$lock"
      mkdir "$lock" 2>/dev/null || return 0
    else
      return 0
    fi
  fi
  echo $$ > "$lock/pid"
  trap 'rm -rf "$lock" 2>/dev/null' EXIT INT TERM

  # Enfriamiento: si se acaba de abrir, no se abre otra.
  local stamp="$STATE_DIR/window.stamp"
  local now; now=$(date +%s)
  if [ -f "$stamp" ]; then
    local last; last=$(cat "$stamp" 2>/dev/null || echo 0)
    [ $((now - last)) -lt 6 ] && return 0
  fi

  # Una sola consulta: ¿hay ya una ventana con esta URL?
  local focusFlag="false"; [ "$focus" = "focus" ] && focusFlag="true"
  local found
  found=$(osascript <<AS 2>/dev/null
tell application id "$bid"
  if it is running then
    repeat with i from 1 to count of windows
      set w to window i
      repeat with j from 1 to count of tabs of w
        if (URL of tab j of w) contains "$u" then
          if $focusFlag then
            set active tab index of w to j
            set index of w to 1
            activate
          end if
          return "found"
        end if
      end repeat
    end repeat
  end if
end tell
return "none"
AS
)

  if [ "$found" = "found" ]; then return 0; fi

  # No había ventana: se crea una con ventana propia (no una pestaña más).
  osascript <<AS >/dev/null 2>&1
tell application id "$bid"
  activate
  set newWin to make new window
  set URL of active tab of newWin to "$u"
end tell
AS
  date +%s > "$stamp"
  return 0
}

case "${1:-open}" in
  ensure) ensure ;;
  open)   ensure; open_window focus ;;
  show)   ensure; open_window show ;;
  focus)  ensure; open_window focus ;;
  url)    url ;;
  stop)   stop_all ;;
  *) echo "uso: office-window.sh [ensure|open|show|focus|url|stop]" >&2; exit 1 ;;
esac
