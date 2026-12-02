#!/usr/bin/env node
// apply-patches.mjs — aplica los parches DECLARADOS en skills/packs.json sobre una skill ya
// empaquetada en skills/vendor/.
//
// Un parche existe por una razón concreta: el original instruye un modelo o una herramienta que
// nuestras reglas prohíben (por ejemplo, pedir "Nano Banana" a secas cuando la lista blanca exige
// Nano Banana Pro). No se edita a mano: se declara aquí, se aplica en cada sincronización y queda
// registrado en .provenance.json. Así el paquete sigue siendo reproducible y auditable.
//
// Uso: node apply-patches.mjs <packs.json> <pack-id> <directorio-de-la-skill>
// Salida: JSON {applied:[...]} en stdout. Sin parches declarados: {"applied":[]}.

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";

const [, , packsPath, packId, dir] = process.argv;
if (!packsPath || !packId || !dir) {
  console.error("uso: apply-patches.mjs <packs.json> <pack-id> <dir>");
  process.exit(64);
}

let packs = [];
try {
  packs = JSON.parse(readFileSync(packsPath, "utf8")).packs || [];
} catch (e) {
  console.error(`✗ packs.json ilegible: ${e.message}`);
  process.exit(1);
}

const pack = packs.find((p) => p.id === packId);
const patches = (pack && pack.patches) || [];
if (patches.length === 0) {
  console.log(JSON.stringify({ applied: [] }));
  process.exit(0);
}

// Glob deliberadamente mínimo: SKILL.md, *.md, **/*.md, **/*.mdx. Un glob más rico sería una
// dependencia y estos parches no la necesitan.
function matches(file, glob) {
  const base = basename(file);
  if (glob === "SKILL.md") return base === "SKILL.md";
  if (glob.startsWith("**/*")) {
    // "**/*.md" → ".md". Con slice(3) salía "*.md" y no casaba nunca: bug silencioso.
    const ext = glob.slice(glob.lastIndexOf("."));
    return base.endsWith(ext);
  }
  if (glob.startsWith("*.")) return base.endsWith(glob.slice(1));
  return base === glob;
}

function walk(d, out = []) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) {
      if (e.name === "node_modules" || e.name === ".git") continue;
      walk(p, out);
    } else if (e.isFile()) {
      out.push(p);
    }
  }
  return out;
}

const files = walk(dir);
const applied = [];

for (const p of patches) {
  if (!p.pattern || typeof p.replacement !== "string") continue;
  const re = new RegExp(p.pattern, p.flags || "g");
  let totalMatches = 0;
  const touched = [];
  const exclude = p.exclude ? new RegExp(p.exclude) : null;
  for (const f of files) {
    if (!matches(f, p.glob || "**/*.md")) continue;
    if (exclude && exclude.test(f.slice(dir.length + 1))) continue;
    const before = readFileSync(f, "utf8");
    let n = 0;
    const after = before.replace(re, (...args) => {
      n += 1;
      return p.replacement;
    });
    if (n > 0) {
      writeFileSync(f, after);
      totalMatches += n;
      touched.push(f.slice(dir.length + 1));
    }
  }
  // Sin aviso por skill: el parche se declara por pack y la mayoría de las skills no lo contienen.
  // vendor-pack.sh avisa una sola vez si el pack entero se queda sin coincidencias.
  applied.push({
    pattern: p.pattern,
    replacement: p.replacement,
    glob: p.glob || "**/*.md",
    matches: totalMatches,
    files: touched,
  });
}

console.log(JSON.stringify({ skill: basename(dir), applied: applied.filter((a) => a.matches > 0) }));
