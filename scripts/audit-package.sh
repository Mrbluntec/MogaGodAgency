#!/usr/bin/env bash
# audit-package.sh — auditoría de integridad del paquete ai-agency-core.
#
# Comprueba lo que se rompe en silencio: manifiesto desincronizado, skill sin SKILL.md, nombre de
# frontmatter distinto del directorio, departamentos sin documento o sin secciones obligatorias,
# agentes citados que no existen, y cifras que no cuadran entre README, INDEX y PROJECT_MAP.
#
# Uso: ./scripts/audit-package.sh        (sale 1 si algo falla)
set -uo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$SELF"
fail=0
ok()   { printf '✓ %s\n' "$*"; }
bad()  { printf '✗ %s\n' "$*"; fail=$((fail+1)); }

# 1. manifiesto
dirs=$(find skills/vendor -maxdepth 1 -mindepth 1 -type d ! -name '_*' | wc -l | tr -d ' ')
count=$(node -e 'console.log(require("./skills/vendor/manifest.json").count)' 2>/dev/null || echo 0)
[ "$dirs" = "$count" ] && ok "manifiesto sincronizado ($count skills)" || bad "manifiesto $count ≠ directorios $dirs"

# 2. SKILL.md presentes
missing=$(find skills/vendor -maxdepth 1 -mindepth 1 -type d ! -name '_*' ! -exec test -e {}/SKILL.md \; -print | wc -l | tr -d ' ')
[ "$missing" = "0" ] && ok "todas las skills tienen SKILL.md" || bad "$missing skills sin SKILL.md"

# 3. name del frontmatter = directorio
mismatch=0
for d in skills/vendor/*/; do
  n=$(basename "$d"); case "$n" in _*) continue;; esac
  fm=$(grep -m1 '^name:' "$d/SKILL.md" 2>/dev/null | sed 's/name: *//;s/"//g')
  [ -n "$fm" ] && [ "$fm" != "$n" ] && mismatch=$((mismatch+1))
done
[ "$mismatch" = "0" ] && ok "name: coincide con el directorio" || bad "$mismatch skills con name: distinto del directorio"

# 4. duplicados exactos
dups=$(ls skills/vendor | sort | uniq -d | wc -l | tr -d ' ')
[ "$dups" = "0" ] && ok "sin nombres duplicados" || bad "$dups nombres duplicados"

# 5. departamentos: documento y secciones
docs=$(ls -d departments/[!_]*/ 2>/dev/null | while read -r d; do [ -f "$d/DEPARTMENT.md" ] && echo x; done | wc -l | tr -d ' ')
incomplete=0
for f in departments/[!_]*/DEPARTMENT.md; do
  for sec in '## Mandato' '## Alcance' '## Puertas de calidad' '## Roles del sistema' '## Skills asignadas' '## Traspasos'; do
    grep -qF "$sec" "$f" || incomplete=$((incomplete+1))
  done
done
[ "$incomplete" = "0" ] && ok "$docs departamentos con las 6 secciones" || bad "$incomplete secciones faltantes"

# 6. agentes citados existen
for a in $(grep -rhoE '`(moga-god-agent|jarvis-code|creative-director|luxury-web-architect|motion-vfx-master|audio-sound-architect|research-director|visual-analyst|audiovisual-analyst|trend-analyst|visual-trend-architect|memory-keeper)`' departments/*/DEPARTMENT.md core/*.md | tr -d '`' | sort -u); do
  [ -f "agents/$a.md" ] || bad "agente citado sin contrato: $a"
done
ok "contratos de agentes verificados"

# 7. INDEX ↔ carpetas
rows=$(grep -cE '^\| [0-9]+ \| .* \| `[a-z0-9-]+` \|' departments/INDEX.md)
[ "$rows" = "$docs" ] && ok "INDEX lista $rows departamentos (= carpetas)" || bad "INDEX lista $rows filas y hay $docs carpetas"

# 8. estado declarado
op=$(grep -l 'estado: operativo' departments/[!_]*/DEPARTMENT.md | wc -l | tr -d ' ')
[ "$op" = "$docs" ] && ok "$op departamentos operativos" || bad "$op operativos de $docs"

# 9. cifras coherentes
node -e '
const fs=require("fs");const n=require("./skills/vendor/manifest.json").count;
const readme=fs.readFileSync("README.md","utf8"), map=fs.readFileSync("../PROJECT_MAP.md","utf8");
const okR=new RegExp(n+" skills").test(readme)||new RegExp(n).test(readme);
const okM=new RegExp(String(n).replace(/\B(?=(\d{3})+(?!\d))/g,".")).test(map)||new RegExp(n).test(map);
process.exit(okR&&okM?0:1);
' && ok "cifras de README y PROJECT_MAP coinciden con el manifiesto" || bad "cifras descoordinadas"

# 10. CLI
./scripts/agency doctor 2>&1 | grep -q 'Estado: sano' && ok "agency doctor: sano" || bad "agency doctor no está sano"

echo
[ "$fail" = "0" ] && { echo "AUDITORÍA: paquete íntegro."; exit 0; } || { echo "AUDITORÍA: $fail problema(s)."; exit 1; }
