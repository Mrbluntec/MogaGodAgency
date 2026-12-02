#!/usr/bin/env node
// project.mjs — mapa de proyecto por carpeta, enlazado a la memoria global de la agencia.
//
//   project init [ruta] [--client slug] [--project nombre] [--dept slug]
//   project list
//   project sync [--client slug]
//
// Qué hace init, exactamente:
//   1. Escribe <ruta>/PROJECT_MAP.md desde templates/PROJECT_MAP.md (no sobrescribe si existe).
//   2. Escribe <ruta>/.agency con cliente, proyecto y departamento (lo leen los hooks).
//   3. Enlaza clients/<cliente>/projects/<proyecto>.md → <ruta>/PROJECT_MAP.md.
//   4. Registra el proyecto en core/projects.json y reindexa la memoria del cliente.
// Idempotente: repetirlo no duplica ni pisa trabajo.

import { readFileSync, writeFileSync, existsSync, mkdirSync, symlinkSync, unlinkSync, readdirSync } from "node:fs";
import { join, dirname, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE = join(HERE, "..");
const CLIENTS = join(CORE, "clients");
const REG = join(CORE, "core", "projects.json");
const TPL = join(CORE, "templates", "PROJECT_MAP.md");

const [cmd, ...rest] = process.argv.slice(2);
const flag = (n, d = "") => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] ?? d : d; };
const positional = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && rest[i - 1].startsWith("--")));

function die(m) { console.error(`✗ ${m}`); process.exit(1); }
function loadReg() {
  if (!existsSync(REG)) return { projects: [] };
  try { return JSON.parse(readFileSync(REG, "utf8")); } catch { return { projects: [] }; }
}
function saveReg(r) { mkdirSync(dirname(REG), { recursive: true }); writeFileSync(REG, JSON.stringify(r, null, 2) + "\n"); }

if (cmd === "init") {
  const target = resolve(positional[0] || process.cwd());
  if (!existsSync(target)) die(`la ruta no existe: ${target}`);
  const client = flag("--client") || basename(target);
  const project = flag("--project") || basename(target);
  const dept = flag("--dept", "desarrollo-software");

  const cdir = join(CLIENTS, client);
  mkdirSync(cdir, { recursive: true });
  // documentos base del cliente si es nuevo
  for (const f of ["BRAND_DNA.md", "ARCHITECTURE.md", "CHANGELOG_LOG.md", "PROJECT_MAP.md"]) {
    const src = join(CLIENTS, "_template", f);
    const dst = join(cdir, f);
    if (!existsSync(dst) && existsSync(src)) writeFileSync(dst, readFileSync(src));
  }

  const map = join(target, "PROJECT_MAP.md");
  if (!existsSync(map)) {
    const tpl = existsSync(TPL) ? readFileSync(TPL, "utf8") : "# PROJECT_MAP — {{PROJECT}}\n";
    writeFileSync(map, tpl
      .replaceAll("{{PROJECT}}", project)
      .replaceAll("{{CLIENT}}", client)
      .replaceAll("{{DATE}}", new Date().toISOString().slice(0, 10)));
    console.log(`✓ PROJECT_MAP.md creado en ${target}`);
  } else {
    console.log(`· PROJECT_MAP.md ya existía en ${target} (respetado)`);
  }

  writeFileSync(join(target, ".agency"), JSON.stringify({ client, project, dept }, null, 2) + "\n");

  const pdir = join(cdir, "projects");
  mkdirSync(pdir, { recursive: true });
  // Nombre de archivo seguro: sin espacios ni acentos (el nombre visible se conserva en el mapa).
  const slugFile = project.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "proyecto";
  const link = join(pdir, `${slugFile}.md`);
  if (existsSync(link)) { try { unlinkSync(link); } catch {} }
  try { symlinkSync(map, link); console.log(`✓ enlazado a la memoria global: clients/${client}/projects/${slugFile}.md`); }
  catch (e) { console.error(`⚠ no se pudo enlazar: ${e.message}`); }

  const reg = loadReg();
  const existing = reg.projects.find((p) => p.path === target);
  if (existing) { existing.client = client; existing.project = project; existing.slug = slugFile; existing.synced = new Date().toISOString(); }
  else reg.projects.push({ client, project, slug: slugFile, path: target, map, created: new Date().toISOString(), synced: new Date().toISOString() });
  saveReg(reg);

  try {
    execFileSync(process.execPath, [join(HERE, "memory-vector.mjs"), "reindex", client], { stdio: "ignore" });
    console.log("✓ memoria del cliente reindexada");
  } catch { console.error("⚠ no se pudo reindexar (ejecute: agency memory reindex " + client + ")"); }
  process.exit(0);
}

if (cmd === "list" || !cmd) {
  const reg = loadReg();
  if (!reg.projects.length) { console.log("Sin proyectos registrados. Use: agency project init"); process.exit(0); }
  console.log("CLIENTE            PROYECTO           MAPA   RUTA");
  for (const p of reg.projects) {
    const ok = existsSync(p.map) ? "✓" : "✗";
    console.log(`${p.client.padEnd(18)} ${p.project.padEnd(18)} ${ok.padEnd(6)} ${p.path}`);
  }
  process.exit(0);
}

if (cmd === "sync") {
  const only = flag("--client");
  const reg = loadReg();
  const targets = reg.projects.filter((p) => !only || p.client === only);
  let bad = 0;
  for (const p of targets) {
    if (!existsSync(p.map)) { console.log(`✗ ${p.client}/${p.project}: mapa ausente (${p.map})`); bad++; continue; }
    p.synced = new Date().toISOString();
    try { execFileSync(process.execPath, [join(HERE, "memory-vector.mjs"), "reindex", p.client], { stdio: "ignore" }); } catch {}
    console.log(`✓ ${p.client}/${p.project}`);
  }
  saveReg(reg);
  console.log(bad ? `\n${bad} proyecto(s) sin mapa.` : `\n${targets.length} proyecto(s) sincronizados.`);
  process.exit(0);
}

console.log("uso: project init [ruta] [--client slug] [--project nombre] | project list | project sync");
process.exit(1);
