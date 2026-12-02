#!/usr/bin/env bash
# diagnose.sh — comprueba por qué la oficina no carga. Sin adornos.
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$SELF" || exit 1
p() { printf '%-46s %s\n' "$1" "$2"; }
echo "── diagnóstico de la oficina"
p "carpeta del paquete" "$SELF"
p "vista oficial agency.html" "$([ -f office/agency.html ] && echo "OK ($(wc -c < office/agency.html | tr -d ' ') bytes)" || echo FALTA)"
p "isopixel.html" "$([ -f office/isopixel.html ] && echo "OK ($(wc -c < office/isopixel.html | tr -d ' ') bytes)" || echo FALTA)"
p "escena Claude Office" "$([ -f office/assets/agents-office/rooms/office-day.png ] && echo OK || echo FALTA)"
p "texturas de suelo" "$([ -d office/assets/agents-office/floors ] && echo "OK ($(ls office/assets/agents-office/floors/*-floor.png 2>/dev/null | wc -l | tr -d ' ') suelos)" || echo FALTA)"
p "rombo del suelo medido" "$([ -f office/data/floor-quad.json ] && echo OK || echo FALTA)"
p "personajes Claude Office" "$([ -d office/assets/agents-office/characters ] && echo "OK ($(ls office/assets/agents-office/characters/*.webp 2>/dev/null | wc -l | tr -d ' ') fotogramas)" || echo FALTA)"
p "preview.html" "$([ -f office/preview.html ] && echo OK || echo FALTA)"
p "assets Pixel Agents" "$([ -d office/assets/pixel/characters ] && echo "OK ($(ls office/assets/pixel/characters | wc -l | tr -d ' ') personajes)" || echo FALTA)"
p "sprite de personaje" "$([ -f office/assets/pixel/characters/char_0.png ] && echo OK || echo FALTA)"
p "furniture DESK" "$([ -f office/assets/pixel/furniture/DESK/DESK_FRONT.png ] && echo OK || echo FALTA)"
p "python3" "$(command -v python3 || echo NO)"
p "node" "$(command -v node || echo NO)"
p "puerto 8080" "$((lsof -iTCP:8080 -sTCP:LISTEN >/dev/null 2>&1 && echo OCUPADO) || echo libre)"
p "bus 8787" "$((lsof -iTCP:8787 -sTCP:LISTEN >/dev/null 2>&1 && echo "activo") || echo "no activo (opcional)")"
echo
echo "Arranque recomendado:  ./office/serve.sh 8080"
echo "Doble clic en Finder:  office/start.command"
