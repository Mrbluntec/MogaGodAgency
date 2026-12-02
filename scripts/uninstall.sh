#!/usr/bin/env bash
# uninstall.sh — retira TODO lo que install.sh puso fuera de la carpeta.
# Solo borra lo que puede demostrar que creó: marcadores, enlaces que apuntan al core
# y agentes cuyo texto cita el canon. No toca nada más.
set -euo pipefail

CORE="${AI_AGENCY_CORE:-$HOME/ai-agency-core}"
STAMP="$(date +%Y%m%d-%H%M%S)"
say() { printf '%s\n' "$*"; }

say "Retirando puentes de $CORE"

# 1. Bloques de reglas en archivos de instrucciones
for f in "$HOME/.config/opencode/AGENTS.md" "$HOME/.codex/AGENTS.md" \
         "$HOME/.gemini/GEMINI.md" "$HOME/.claude/CLAUDE.md" "$HOME/CLAUDE.md"; do
  [ -f "$f" ] || continue
  if grep -qF '# ==== AGENCY-CORE START ====' "$f"; then
    cp -p "$f" "$f.bak.$STAMP"
    perl -0pi -e 's/\n*# ==== AGENCY-CORE START ====.*?# ==== AGENCY-CORE END ====\n?//s' "$f"
    perl -0pi -e 's/\n+\z/\n/' "$f"
    say "✓ bloque retirado de $f"
  fi
done

# 2. Entrada MCP en opencode.jsonc (borrado por nombre, con llaves equilibradas)
node - "$HOME/.config/opencode/opencode.jsonc" <<'NODE'
const fs = require("node:fs");
const cfg = process.argv[2];
if (!fs.existsSync(cfg)) process.exit(0);
const src = fs.readFileSync(cfg, "utf8");
const key = '"agency-core"';
const i = src.indexOf(key);
if (i === -1) { console.log("· agency-core no estaba registrado"); process.exit(0); }

const b = src.indexOf("{", i);
let depth = 0, j = b;
for (; j < src.length; j++) {
  if (src[j] === "{") depth++;
  else if (src[j] === "}") { depth--; if (depth === 0) { j++; break; } }
}
let tail = j;
while (tail < src.length && (src[tail] === " " || src[tail] === "\t")) tail++;
if (src[tail] === ",") tail++; else {
  // si era el último elemento, quitar la coma anterior
  let p = i - 1;
  while (p > 0 && /\s/.test(src[p])) p--;
  if (src[p] === ",") { let q = p; while (q > 0 && src[q - 1] !== "\n") q--; if (src.slice(q, p).trim() === "") p = q; }
}
let head = i;
while (head > 0 && src[head - 1] !== "\n") head--;
const out = src.slice(0, head) + src.slice(tail);
fs.copyFileSync(cfg, cfg + ".bak." + new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14));
fs.writeFileSync(cfg, out.replace(/\n{3,}/g, "\n\n"));
console.log("✓ entrada agency-core retirada de opencode.jsonc");
NODE

# 3. Agentes nativos instalados (solo los que citan el canon)
for f in "$HOME/.config/opencode/agent/audio-sound-architect.md" \
         "$HOME/.config/opencode/agent/luxury-web-architect.md" \
         "$HOME/.config/opencode/agent/memory-keeper.md" \
         "$HOME/.config/opencode/agent/motion-vfx-master.md"; do
  [ -f "$f" ] || continue
  if grep -q 'ai-agency-core' "$f"; then rm "$f"; say "✓ agente retirado: $(basename "$f")"; fi
done

# 4. Enlaces a agentes del core
for dir in "$HOME/.claude/agents" "$HOME/.codex/agents"; do
  [ -d "$dir" ] || continue
  for l in "$dir"/*.md; do
    [ -L "$l" ] || continue
    case "$(readlink "$l")" in "$CORE"/*) rm "$l"; say "✓ enlace retirado: $l" ;; esac
  done
done

# 5. Enlaces a skills del core
for dir in "$HOME/.config/opencode/skills" "$HOME/.claude/skills" "$HOME/.gemini/antigravity/skills"; do
  [ -d "$dir" ] || continue
  for l in "$dir"/*; do
    [ -L "$l" ] || continue
    case "$(readlink "$l")" in "$CORE"/*) rm "$l"; say "✓ skill desenlazada: $(basename "$l")" ;; esac
  done
done

# 6. CLI en PATH
if [ -L "$HOME/.local/bin/agency" ]; then rm "$HOME/.local/bin/agency"; say "✓ ~/.local/bin/agency retirado"; fi

# 7. Copia instalada (solo si no es la carpeta de origen)
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ "$CORE" != "$SELF" ] && [ -d "$CORE" ]; then
  rm -rf "$CORE"
  say "✓ copia instalada eliminada: $CORE"
fi

say ""
say "Reversión completa. La carpeta del proyecto sigue intacta: $SELF"
