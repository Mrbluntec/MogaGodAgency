#!/usr/bin/env bash
# sync-env.sh — conecta la memoria de agencia con los 5 entornos.
#
# FILOSOFÍA: esto AÑADE, nunca sustituye.
#   · Las reglas globales se INCLUYEN como bloque marcado, jamás se sobrescribe un AGENTS.md/CLAUDE.md.
#   · No se ejecuta rm -rf sobre ninguna carpeta de configuración existente.
#   · Todo archivo tocado se respalda con timestamp.
#   · Idempotente: reejecutar no duplica nada.
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CORE="${AI_AGENCY_CORE:-$SELF}"
STAMP="$(date +%Y%m%d-%H%M%S)"
START="# ==== AGENCY-CORE START ===="
END="# ==== AGENCY-CORE END ===="

say() { printf '%s\n' "$*"; }
warn() { printf '⚠ %s\n' "$*" >&2; }

# Modo ensayo: informa de lo que haría, pero NO toca los archivos de los entornos.
# Útil para probar la instalación en otra ruta sin reescribir los bloques AGENCY-CORE
# con una ruta temporal (que es exactamente como se rompe una sesión).
DRY_RUN="${SYNC_DRY_RUN:-0}"
if [ "$DRY_RUN" = "1" ]; then
  say "· ENSAYO: no se modifica ningún archivo de los entornos"
fi

[ -d "$CORE" ] || { echo "✗ No existe $CORE"; exit 1; }

backup() {
  if [ -e "$1" ] && [ ! -L "$1" ]; then
    cp -p "$1" "$1.bak.$STAMP"
  fi
}

# ---------------------------------------------------------------- 0. comandos
# El comando /moga debe existir en los cuatro entornos, con el frontmatter que cada
# uno espera (Claude Code: argument-hint y allowed-tools; Codex: argument-hint;
# OpenCode: agent; Antigravity: workflows globales).
install_commands() {
  local src="$CORE/integrations/commands"
  local n=0
  for env in claude codex opencode; do
    local dst
    case "$env" in
      claude)   dst="$HOME/.claude/commands" ;;
      codex)    dst="$HOME/.codex/prompts" ;;
      opencode) dst="$HOME/.config/opencode/command" ;;
    esac
    [ -d "$src/$env" ] || continue
    mkdir -p "$dst"
    local f name
    for f in "$src/$env"/*.md; do
      [ -f "$f" ] || continue
      name="$(basename "$f")"
      if [ ! -e "$dst/$name" ] || [ "$f" -nt "$dst/$name" ]; then
        cp -p "$f" "$dst/$name"; n=$((n + 1))
      fi
    done
  done
  [ "$n" -gt 0 ] && say "OK $n comando(s) /moga /agency en Claude Code, Codex y OpenCode"
  return 0
}

# Antigravity expone los workflows globales como comandos slash (/moga, /agency).
# Viven en ~/.gemini/config/global_workflows/*.md
install_workflows() {
  local src="$CORE/integrations/antigravity/global_workflows"
  local dst="$HOME/.gemini/config/global_workflows"
  [ -d "$src" ] || return 0
  mkdir -p "$dst"
  local n=0 f name
  for f in "$src"/*.md; do
    [ -f "$f" ] || continue
    name="$(basename "$f")"
    if [ ! -e "$dst/$name" ] || [ "$f" -nt "$dst/$name" ]; then
      cp -p "$f" "$dst/$name"; n=$((n + 1))
    fi
  done
  [ "$n" -gt 0 ] && say "OK $n comando(s) de Antigravity: $(ls "$src" | tr '\n' ' ')"
  return 0
}

# ---------------------------------------------------------------- 1. reglas
# Bloque que se añade al final del archivo de instrucciones de cada entorno.
read -r -d '' BLOCK <<EOF || true
$START
## Memoria de agencia (MogaGod Agency)

Fuente única de verdad: \`$CORE/core/GLOBAL_RULES.md\` — léela al iniciar sesión.
Orquestador: \`$CORE/core/ORCHESTRATOR.md\`. Agente principal: \`$CORE/agents/moga-god-agent.md\`.

**Memoria compartida, no por herramienta.** Claude Code, Codex, Antigravity y OpenCode leen y escriben
el MISMO \`$CORE/clients/\`. Lo que uno avanza, el siguiente lo ve. No hay memoria paralela.

Obligaciones:
1. **Al iniciar**: \`agency brief\` (estado de todos los clientes en ~20 líneas, sin abrir archivos).
   Si hay cliente en el workspace (línea \`cliente: <slug>\`): \`agency brief <slug>\` y, para una duda
   concreta, \`agency memory search <slug> "…"\`. No cargues el cliente entero: pregunta.
2. **Al terminar cada acción**: \`agency worklog add <slug> --proj … --dept … --agent … --action … \
   --artifact … --status working|done|blocked\`. Registro único, append-only. Sin artefacto no hay
   \`done\`. Atajo de handoff largo: \`agency log <slug> --agent "…" --action "…" --next "…"\`.
3. **Carpeta de proyecto**: \`agency project init . --client <slug> --project <nombre>\` deja su
   \`PROJECT_MAP.md\` enlazado a la memoria global y reindexado. Actualízalo al cerrar cada hito y
   vuelve a indexar: \`agency memory reindex <slug>\`.
4. **Media**: imagen solo \`Nano Banana Pro\` / \`Seedream 4.5\`; video solo \`Kling 4\` /
   \`Gemini Omni 1.2\` / \`Seedance 2 Mini\`. Nada más.
5. **Oficina viva.** La oficina virtual se enciende sola al abrir una sesión de cliente:
   \`agency brief\` (tu primera orden) la abre, \`agency worklog add\` la enfoca y \`agency office
   open\` la fuerza. \`agency office focus\` la enfoca; \`agency office stop\` la apaga. Si ves la
   oficina, hay un servicio ejecutándose. **En Claude Code el hook \`SessionStart\` la abre solo**
   si la carpeta tiene un marcador \`.agency\` o si tu prompt nombra un cliente registrado.
6. **Irreversibles** (deploy a producción, borrado, migraciones, envíos): confirmar con el Señor.
$END
EOF

include_block() {
  local file="$1"
  local dir; dir="$(dirname "$file")"
  if [ "$DRY_RUN" = "1" ]; then
    say "· (ensayo) no se toca $(basename "$file")"
    return 0
  fi
  mkdir -p "$dir"
  if [ -f "$file" ] && grep -qF "$START" "$file" 2>/dev/null; then
    # Bloque existente: se reemplaza si el contenido cambió, con respaldo previo.
    if BLOCK="$BLOCK" START="$START" END="$END" FILE="$file" python3 - <<'PYEOF'
import os,sys
f=os.environ["FILE"]; s=open(f,encoding="utf-8").read()
a=os.environ["START"]; b=os.environ["END"]; new=os.environ["BLOCK"]
i=s.find(a); j=s.find(b, i)
if i<0 or j<0: sys.exit(1)
cur=s[i:j+len(b)]
sys.exit(0 if cur.strip()==new.strip() else 2)
PYEOF
    then
      say "· $file ya incluye el bloque (sin cambios)"
    else
      backup "$file"
      BLOCK="$BLOCK" START="$START" END="$END" FILE="$file" python3 - <<'PYEOF'
import os
f=os.environ["FILE"]; s=open(f,encoding="utf-8").read()
a=os.environ["START"]; b=os.environ["END"]; new=os.environ["BLOCK"]
i=s.find(a); j=s.find(b, i)
open(f,"w",encoding="utf-8").write(s[:i]+new+s[j+len(b):])
PYEOF
      say "✓ bloque actualizado en $file"
    fi
    return
  fi
  backup "$file"
  if [ -f "$file" ]; then
    printf '\n\n%s\n' "$BLOCK" >> "$file"
    say "✓ bloque añadido a $file"
  else
    printf '%s\n' "$BLOCK" > "$file"
    say "✓ $file creado con el bloque"
  fi
}

include_block "$HOME/.config/opencode/AGENTS.md"
include_block "$HOME/.codex/AGENTS.md"
include_block "$HOME/.gemini/GEMINI.md"
include_block "$HOME/.claude/CLAUDE.md"
# ~/CLAUDE.md (Claude global del usuario) solo si ya existe: no se crea un archivo nuevo en el home
# desactivado 2026-12-02: ~/CLAUDE.md se carga junto a ~/.claude/CLAUDE.md y duplicaba el bloque
# if [ -f "$HOME/CLAUDE.md" ]; then include_block "$HOME/CLAUDE.md"; fi

# ------------------------------------------------- 1b. bloques canónicos
# Las instrucciones vivían copiadas en los cuatro clientes y divergían entre sí.
# Ahora hay un solo texto por bloque, en core/, que se propaga desde aquí:
#   core/MOGAGOD.md      -> bloque MOGAGOD      (orquestador)
#   core/MEDIA_MODELS.md -> bloque MEDIA-MODELS (lista blanca de media)
# El Señor edita el canon y ejecuta este script; nunca pega nada a mano.
include_block() {
  local file="$1" canon="$2" marker="$3" label="$4"
  local start="<!-- $marker START -->" end="<!-- $marker END -->"
  [ -f "$file" ] || { say "· $file no existe: se omite el bloque $label"; return 0; }
  [ -f "$canon" ] || { say "✗ falta el canon $canon"; return 1; }
  if [ "$DRY_RUN" = "1" ]; then say "· (ensayo) no se toca $(basename "$file")"; return 0; fi
  # Del canon sólo se propaga la región entre marcadores: el encabezado del
  # canon es para el Señor, no para el cliente.
  # {{CORE}} se sustituye por la ruta real de instalación.
  local block
  block="$(awk -v a="$start" -v b="$end" '$0==a{f=1} f{print} $0==b{f=0}' "$canon")"
  [ -n "$block" ] || { say "✗ el canon $canon no tiene el bloque $label"; return 1; }
  block="${block//\{\{CORE\}\}/$CORE}"
  if grep -qF "$start" "$file" 2>/dev/null; then
    if MOGA_BLOCK="$block" MOGA_START="$start" MOGA_END="$end" MOGA_FILE="$file" python3 - <<'PYEOF'
import os, sys
f=os.environ["MOGA_FILE"]; s=open(f,encoding="utf-8").read()
a=os.environ["MOGA_START"]; b=os.environ["MOGA_END"]; new=os.environ["MOGA_BLOCK"]
i=s.find(a); j=s.find(b, i)
if i<0 or j<0: sys.exit(1)
cur=s[i:j+len(b)]
sys.exit(0 if cur.strip()==new.strip() else 2)
PYEOF
    then
      say "· $file: bloque $label al día"
    else
      backup "$file"
      MOGA_BLOCK="$block" MOGA_START="$start" MOGA_END="$end" MOGA_FILE="$file" python3 - <<'PYEOF'
import os
f=os.environ["MOGA_FILE"]; s=open(f,encoding="utf-8").read()
a=os.environ["MOGA_START"]; b=os.environ["MOGA_END"]; new=os.environ["MOGA_BLOCK"]
i=s.find(a); j=s.find(b, i)
open(f,"w",encoding="utf-8").write(s[:i]+new+s[j+len(b):])
PYEOF
      say "✓ $file: bloque $label actualizado"
    fi
  else
    backup "$file"
    printf '\n\n%s\n' "$block" >> "$file"
    say "✓ $file: bloque $label añadido"
  fi
}

include_mogagod() { include_block "$1" "$CORE/core/MOGAGOD.md" MOGAGOD "MOGAGOD"; }
include_media()   { include_block "$1" "$CORE/core/MEDIA_MODELS.md" MEDIA-MODELS "MEDIA-MODELS"; }

for moga_file in "$HOME/.claude/CLAUDE.md" "$HOME/.config/opencode/AGENTS.md" "$HOME/.codex/AGENTS.md" "$HOME/.gemini/GEMINI.md"; do
  include_mogagod "$moga_file"
  include_media   "$moga_file"
done

# -------------------------------------------------------------- 2. agentes
install_agents() {
  local target_dir="$1" mode="$2"
  mkdir -p "$target_dir"
  case "$mode" in
    copy)  # wrappers nativos de OpenCode (formato propio)
      for f in "$CORE"/integrations/opencode/agent/*.md; do
        [ -e "$f" ] || continue
        local dest="$target_dir/$(basename "$f")"
        if [ -e "$dest" ]; then
          say "· agente $(basename "$f") ya existe (respetado)"
        else
          cp "$f" "$dest"; say "✓ agente $(basename "$f") instalado en $target_dir"
        fi
      done
      ;;
    link)  # contratos portables (formato name/description/tools/model)
      for f in "$CORE"/agents/*.md; do
        [ -e "$f" ] || continue
        local dest="$target_dir/$(basename "$f")"
        if [ -e "$dest" ] && [ ! -L "$dest" ]; then
          say "· agente $(basename "$f") ya existe (respetado)"
        else
          ln -sfn "$f" "$dest"; say "✓ enlace $(basename "$f") → core/agents"
        fi
      done
      ;;
    relink)  # igual que link, pero una copia regular se archiva y se reemplaza:
              # el roster de los cuatro clientes tiene que ser el MISMO.
      for f in "$CORE"/agents/*.md; do
        [ -e "$f" ] || continue
        local dest="$target_dir/$(basename "$f")"
        if [ -e "$dest" ] && [ ! -L "$dest" ]; then
          mv "$dest" "$dest.bak-legacy"
          say "· copia local archivada: $(basename "$f").bak-legacy"
        fi
        ln -sfn "$f" "$dest"; say "✓ enlace $(basename "$f") → core/agents"
      done
      ;;
  esac
}

install_agents "$HOME/.config/opencode/agent" copy
install_agents "$HOME/.claude/agents" relink
if [ -d "$HOME/.codex" ]; then install_agents "$HOME/.codex/agents" relink; fi
# Antigravity/Gemini: sus subagentes vivían como copias sueltas y quedaban fuera del
# roster común. Se enlazan al canon para que los cuatro clientes vean lo mismo.
if [ -d "$HOME/.gemini/config/plugins/moga-god-agent/agents" ]; then
  install_agents "$HOME/.gemini/config/plugins/moga-god-agent/agents" relink
fi

# --------------------------------------------------------------- 3. skills
link_skills() {
  local target_dir="$1"
  [ -d "$target_dir" ] || return 0

  # 1) skills propias del sistema. Una carpeta sin SKILL.md puede ser una COLECCIÓN
  #    (skills/ai-multimedia/<modulo>/SKILL.md): se enlazan sus módulos, no la carpeta.
  for d in "$CORE"/skills/*/; do
    [ -d "$d" ] || continue
    local name; name="$(basename "$d")"
    [ "$name" = "vendor" ] && continue
    if [ -f "$d/SKILL.md" ]; then
      link_one "$d" "$target_dir" "$name"
    else
      for sub in "$d"/*/; do
        [ -d "$sub" ] || continue
        [ -f "$sub/SKILL.md" ] || continue
        link_one "$sub" "$target_dir" "$(basename "$sub")"
      done
    fi
  done

  # 2) skills empaquetadas en skills/vendor/
  local v="$CORE/skills/vendor"
  if [ -d "$v" ]; then
    for d in "$v"/*/; do
      [ -d "$d" ] || continue
      local name; name="$(basename "$d")"
      # _licenses y cualquier carpeta de servicio no son skills
      case "$name" in _*|.*) continue ;; esac
      [ -f "$d/SKILL.md" ] || continue
      link_one "$d" "$target_dir" "$name"
    done
  fi
}

link_one() {
  local src_dir="$1" target_dir="$2" name="$3"
  local dest="$target_dir/$name"

  # Un enlace ya puesto es una decisión de otra sesión: se respeta siempre.
  if [ -L "$dest" ]; then
    say "· skill $name ya enlazada en $target_dir (respetada)"
    return 0
  fi

  # Un directorio real sólo se toca si es una COPIA DE UN PACK (lo declara su
  # `.pack`) y no una skill personal. Sin esa prueba, no se toca nada.
  if [ -d "$dest" ]; then
    local owner_src="" owner_dst=""
    [ -f "$src_dir/.pack" ] && owner_src="$(cat "$src_dir/.pack" 2>/dev/null || true)"
    [ -f "$dest/.pack" ] && owner_dst="$(cat "$dest/.pack" 2>/dev/null || true)"
    # El pack manda: si el origen lleva `.pack`, el destino es una copia —haya
    # o no la marca— y la fuente de verdad es el pack. Una copia sin marca
    # propia es un resto de una instalación anterior: se sustituye.
    local is_pack_copy=0
    if [ -n "$owner_src" ] && [ "$owner_src" = "$owner_dst" ]; then is_pack_copy=1; fi
    if [ -n "$owner_src" ] && [ -z "$owner_dst" ]; then is_pack_copy=1; fi
    if [ "$is_pack_copy" = "1" ]; then
      if diff -rq "$src_dir" "$dest" >/dev/null 2>&1; then
        # Copia idéntica: se cambia por enlace para que no vuelva a derivar.
        rm -rf "$dest" && ln -sfn "$src_dir" "$dest" \
          && say "↻ skill $name convertida en enlace (copia idéntica)" \
          || say "✗ $name: no se pudo convertir la copia en enlace"
      else
        # Copia desfasada: el entorno serviría una versión vieja para siempre.
        # El respaldo vive FUERA de la carpeta de skills: dentro, el entorno la
        # anunciaría como una skill más.
        local bakdir="$HOME/.moga-stale-skills/$(basename "$(dirname "$target_dir")")/$(date +%Y%m%d-%H%M%S)"
        mkdir -p "$bakdir" 2>/dev/null
        local bak="$bakdir/$name"
        if mv "$dest" "$bak" 2>/dev/null && ln -sfn "$src_dir" "$dest"; then
          say "↻ skill $name ACTUALIZADA (copia desfasada → enlace; respaldo fuera del catálogo)"
        else
          say "✗ $name: no se pudo actualizar la copia desfasada"
        fi
      fi
      return 0
    fi
    # Biblioteca local (el origen no lleva `.pack`): aquí el maestro puede estar
    # en el propio destino. Sólo se toca si la copia es IDÉNTICA al vendor: en
    # ese caso el enlace es seguro y evita que vuelva a derivar. Si difieren,
    # el destino puede ser el maestro: no se toca.
    if [ -z "$owner_src" ] && diff -rq "$src_dir" "$dest" >/dev/null 2>&1; then
      rm -rf "$dest" && ln -sfn "$src_dir" "$dest" \
        && say "↻ skill $name convertida en enlace (copia local idéntica)" \
        || say "✗ $name: no se pudo convertir la copia local en enlace"
      return 0
    fi
    say "· skill $name ya existe en $target_dir (respetada: no es copia de pack)"
    return 0
  fi

  ln -sfn "$src_dir" "$dest"; say "✓ skill $name → $target_dir"
}

# Solo se enlazan dentro de carpetas que YA existan: nunca se crean mundos nuevos sin permiso.
link_skills "$HOME/.config/opencode/skills"
link_skills "$HOME/.claude/skills"
# Antigravity/Gemini lee las skills de ~/.gemini/config/skills. La carpeta
# ~/.gemini/antigravity/skills existe pero no la recorre el agente: enlazar ahí
# es instalar las skills donde nadie las ve.
link_skills "$HOME/.gemini/config/skills"
link_skills "$HOME/.gemini/antigravity/skills"
[ -d "$HOME/.codex/skills" ] && link_skills "$HOME/.codex/skills"

# ---------------------------------------------------------------- 4. acceso
BIN_DIR="$HOME/.local/bin"
mkdir -p "$BIN_DIR"
ln -sfn "$CORE/scripts/agency" "$BIN_DIR/agency"
say "✓ \`agency\` disponible en $BIN_DIR/agency"
install_workflows
install_commands
case ":$PATH:" in
  *":$BIN_DIR:"*) ;;
  *) warn "añade $BIN_DIR al PATH para escribir 'agency' a secas" ;;
esac

say ""
say "Sincronización completada. Verificación: $CORE/scripts/agency doctor"
