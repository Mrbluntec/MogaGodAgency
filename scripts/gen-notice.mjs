#!/usr/bin/env node
/**
 * gen-notice.mjs — genera NOTICE.md a partir de skills/packs.json.
 *
 * El aviso de atribución NO se escribe a mano: se deriva de la única fuente
 * de verdad (packs.json), de modo que añadir un pack y regenerar el aviso no
 * puedan separarse.
 *
 *   node scripts/gen-notice.mjs            escribe NOTICE.md
 *   node scripts/gen-notice.mjs --check    sale con 1 si NOTICE.md está viejo
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CORE = path.resolve(HERE, "..");
const PACKS = path.join(CORE, "skills", "packs.json");
const OUT = path.join(CORE, "NOTICE.md");

if (!fs.existsSync(PACKS)) {
  console.error(`✗ falta ${PACKS}`);
  process.exit(1);
}

const { packs = [] } = JSON.parse(fs.readFileSync(PACKS, "utf8"));

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").trim() || "—";

const rows = packs
  .slice()
  .sort((a, b) => String(a.id).localeCompare(String(b.id)))
  .map((p) => {
    const repo = String(p.repo || "").replace(/^https:\/\/github\.com\//, "").replace(/\.git$/, "");
    return `| \`${esc(p.id)}\` | ${esc(repo)} | \`${esc(p.commit)}\` | ${esc(p.license)} | ${esc(p.attribution)} | ${esc(p.homepage)} |`;
  });

const sinLicencia = packs.filter((p) => !p.license || !String(p.license).trim());
const sinLicenciaIds = sinLicencia.map((p) => `\`${p.id}\``).join(", ") || "ninguno";

const doc = `# NOTICE — atribución de terceros

MogaGod Agency es software propio de **Miguel Ángel Ordóñez Ramos** y se
distribuye bajo licencia MIT (ver [LICENSE](LICENSE)).

El repositorio **no** incluye el código de los packs externos de skills: sólo
la *declaración* de cada uno (en [\`skills/packs.json\`](skills/packs.json)) y
un script que los clona en el commit fijado durante la instalación
(\`scripts/vendor-pack.sh\`). Cuando se instalan, sus licencias originales se
copian a \`skills/vendor/_licenses/\` y su procedencia a
\`skills/vendor/.provenance.json\`.

Este aviso se genera con \`node scripts/gen-notice.mjs\`: no lo edites a mano.

## Packs externos (${packs.length})

| Pack | Repositorio | Commit | Licencia | Atribución | Homepage |
|---|---|---|---|---|---|
${rows.join("\n")}

## Packs sin licencia declarada

${sinLicencia.length ? sinLicenciaIds : "ninguno"}

Estos packs no declaran licencia en \`packs.json\`. Se instalan **sólo**
como referencia de trabajo local y **no** se redistribuyen con la agencia:
antes de incluir uno en un reparto hay que confirmar su licencia con el autor
(o excluirlo de \`skills/packs.json\` y regenerar este aviso).

## Assets de la oficina 3D (incluidos en el repositorio)

Estos assets **sí** viajan con el repositorio (a diferencia de las skills) y
traen su propia licencia dentro de su carpeta:

| Asset | Proyecto | Licencia | Atribución |
|---|---|---|---|
| \`office/assets/agents-office/\` | [W17ant/Claude-Office](https://github.com/W17ant/Claude-Office) | MIT (ver \`office/assets/agents-office/LICENSE-MIT.txt\`) | Copyright (c) sus autores, según el repositorio |
| \`office/assets/pixel/\` | [pixel-agents-hq/pixel-agents](https://github.com/pixel-agents-hq/pixel-agents) 1.4.1 | MIT (ver \`office/assets/pixel/LICENSE-MIT.txt\`) | Copyright (c) Pixel Agents contributors |

Los avisos originales de cada conjunto están en
\`office/assets/agents-office/NOTICE.md\` y \`office/assets/pixel/NOTICE.md\`.

## Skills propias

Las skills escritas para la agencia (\`skills/mogagod-agency\`,
\`skills/seo-gate\`, \`skills/creative-audit\`, \`skills/campaign-brief\`,
\`skills/client-onboarding\`, \`skills/env-install\`, \`skills/flow-browser\`,
\`skills/ai-multimedia/\`) son obra propia y se distribuyen bajo MIT.

## Biblioteca personal

La biblioteca de skills que el Sr. Ordóñez mantiene en su máquina
(\`~/.config/opencode/skills\`) **no forma parte de este repositorio** ni se
redistribuye: es material personal con licencias propias. Se re-vendea en la
máquina local con \`scripts/vendor-skills.sh\`.
`;

if (process.argv.includes("--check")) {
  const prev = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
  if (prev !== doc) {
    console.error("✗ NOTICE.md está desfasado: ejecuta node scripts/gen-notice.mjs");
    process.exit(1);
  }
  console.log("✓ NOTICE.md al día");
  process.exit(0);
}

fs.writeFileSync(OUT, doc);
console.log(`✓ NOTICE.md generado (${packs.length} packs)`);
