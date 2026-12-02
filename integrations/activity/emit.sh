#!/usr/bin/env bash
# emit.sh — envía una actividad al bus de la oficina. Silencioso si el bus no está arriba:
# un hook nunca debe romper la sesión del agente.
# Uso: emit.sh <departamento> <agente> <estado> "<texto>" [cliente]
#
# El texto se escapa para JSON: una comilla doble dentro del texto no debe romper
# la carga útil (antes sí lo hacía).
set -uo pipefail
dept="${1:-desarrollo-software}"; agent="${2:-jarvis-code}"; state="${3:-working}"; text="${4:-}"; client="${5:-cli}"

json_escape() {
  printf '%s' "$1" | python3 -c 'import json,sys; sys.stdout.write(json.dumps(sys.stdin.read())[1:-1])'
}

payload=$(printf '{"department":"%s","agent":"%s","state":"%s","text":"%s","client":"%s"}' \
  "$(json_escape "$dept")" "$(json_escape "$agent")" "$(json_escape "$state")" \
  "$(json_escape "$text")" "$(json_escape "$client")")

curl -s --max-time 1 -X POST "http://localhost:${OFFICE_PORT:-8787}/activity" \
  -H 'content-type: application/json' \
  -d "$payload" >/dev/null 2>&1
exit 0
