#!/usr/bin/env node
// deps.mjs — inventario y instalación de herramientas externas, SIEMPRE con aprobación.
//
//   node scripts/deps.mjs check                 qué está y qué falta
//   node scripts/deps.mjs plan                  qué se instalaría, con tamaño y comando
//   node scripts/deps.mjs apply [--yes] [id…]   instala; sin --yes pide confirmación por elemento
//
// Reglas:
//   · Sin --yes, cada instalación se confirma individualmente. Nada se instala "porque hacía falta".
//   · Sólo ejecuta los comandos declarados en core/dependencies.json. No inventa gestores.
//   · Nunca usa sudo por su cuenta: si el comando lo incluye, se muestra y se pide confirmación.
//   · Registra el resultado en state/deps.json para que el siguiente agente no repita el trabajo.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE = join(HERE, "..");
const DEPS = JSON.parse(readFileSync(join(CORE, "core", "dependencies.json"), "utf8")).dependencies;
const STATE = join(CORE, "state", "deps.json");

const plat = process.platform === "darwin" ? "darwin" : "linux";

function present(dep) {
  try {
    execSync(dep.check, { stdio: "ignore", shell: "/bin/bash" });
    return true;
  } catch {
    return false;
  }
}

function version(dep) {
  try {
    return execSync(dep.check, { encoding: "utf8", shell: "/bin/bash" }).split("\n")[0].trim().slice(0, 60);
  } catch {
    return "";
  }
}

function loadState() {
  if (!existsSync(STATE)) return {};
  try { return JSON.parse(readFileSync(STATE, "utf8")); } catch { return {}; }
}

function saveState(s) {
  mkdirSync(dirname(STATE), { recursive: true });
  writeFileSync(STATE, JSON.stringify(s, null, 2) + "\n");
}

function ask(q) {
  return new Promise((res) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    rl.question(q, (a) => { rl.close(); res(a.trim().toLowerCase()); });
  });
}

const [cmd, ...args] = process.argv.slice(2);
const yes = args.includes("--yes");
const only = args.filter((a) => !a.startsWith("--"));

if (cmd === "check" || !cmd) {
  let missing = 0;
  for (const d of DEPS) {
    const ok = present(d);
    if (!ok) missing += d.required ? 1 : 0;
    console.log(`${ok ? "✓" : "·"} ${d.id.padEnd(12)} ${ok ? version(d) || "presente" : `falta${d.required ? " (obligatoria)" : " (opcional)"}`}`);
  }
  console.log(missing ? `\n${missing} obligatoria(s) sin instalar.` : "\nTodo lo obligatorio está presente.");
  process.exit(0);
}

if (cmd === "plan") {
  const todo = DEPS.filter((d) => !present(d) && (only.length ? only.includes(d.id) : true));
  if (!todo.length) { console.log("Nada que instalar."); process.exit(0); }
  console.log("Plan de instalación (no se ha ejecutado nada):\n");
  for (const d of todo) {
    console.log(`· ${d.id}${d.required ? " (obligatoria)" : ""} — ${d.why}`);
    console.log(`  comando: ${d.install[plat] || "(sin instalador declarado para " + plat + ")"}`);
    if (d.size) console.log(`  tamaño:  ${d.size}`);
    if (d.note) console.log(`  nota:    ${d.note}`);
    console.log("");
  }
  process.exit(0);
}

if (cmd === "apply") {
  const targets = DEPS.filter((d) => !present(d) && (only.length ? only.includes(d.id) : true));
  if (!targets.length) { console.log("Nada que instalar."); process.exit(0); }
  const st = loadState();
  const done = [];

  for (const d of targets) {
    const command = d.install[plat];
    if (!command) { console.log(`· ${d.id}: sin instalador para ${plat}. Se omite.`); continue; }

    console.log(`\n── ${d.id}`);
    console.log(`   ${d.why}`);
    if (d.size) console.log(`   tamaño estimado: ${d.size}`);
    console.log(`   comando: ${command}`);

    if (!yes) {
      const a = await ask("   ¿Instalar? [s/N] ");
      if (a !== "s" && a !== "si" && a !== "y") { console.log("   omitido."); continue; }
    }

    const r = spawnSync("/bin/bash", ["-lc", command], { encoding: "utf8", stdio: "inherit" });
    const ok = r.status === 0;
    st[d.id] = { installed: ok, at: new Date().toISOString(), command };
    saveState(st);
    if (ok) { console.log(`   ✓ ${d.id} instalado`); done.push(d.id); }
    else console.log(`   ✗ ${d.id} falló (código ${r.status}). Revisar el mensaje anterior.`);
  }
  console.log(done.length ? `\nInstalado: ${done.join(", ")}` : "\nNo se instaló nada.");
  process.exit(0);
}

console.log("uso: deps.mjs check | plan | apply [--yes] [id…]");
process.exit(1);
