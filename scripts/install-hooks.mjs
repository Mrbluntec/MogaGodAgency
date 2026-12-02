#!/usr/bin/env node
// install-hooks.mjs — instala los hooks de la agencia en Claude Code.
//
// Idempotente: añade lo que falte, nunca duplica, y deja copia con marca de tiempo
// antes de tocar el archivo. Un hook que rompe la sesión es peor que no tener hook.
//
//   node scripts/install-hooks.mjs            instala
//   node scripts/install-hooks.mjs --check    sólo informa
//   node scripts/install-hooks.mjs --remove   desinstala

import { readFileSync, writeFileSync, existsSync, copyFileSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CORE = join(dirname(fileURLToPath(import.meta.url)), "..");
const HOOK = join(CORE, "integrations", "activity", "claude-hook.mjs");
const SETTINGS = join(process.env.HOME, ".claude", "settings.json");

// Eventos de Claude Code en los que tiene sentido publicar actividad.
const EVENTS = [
  "SessionStart",     // arranca una sesión → la oficina se enciende si hay cliente
  "UserPromptSubmit", // el prompt nombra un cliente → la oficina se enciende
  "PreToolUse",       // una herramienta empieza → working
  "PostToolUse",      // la herramienta termina → working (sigue ocupada)
  "SubagentStart",    // arranca un subagente → working con su nombre real
  "SubagentStop",     // termina el subagente → done
  "Stop",             // el turno acaba → done
  "SessionEnd",       // la sesión se cierra → idle
  "PermissionRequest",// espera decisión humana → blocked
];

const ours = (m) => typeof m === "string" && m.includes("integrations/activity/claude-hook.mjs");

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

if (process.argv.includes("--remove")) {
  if (!existsSync(SETTINGS)) { console.log("· no hay settings.json"); process.exit(0); }
  const s = JSON.parse(readFileSync(SETTINGS, "utf8"));
  for (const ev of Object.keys(s.hooks || {})) {
    s.hooks[ev] = (s.hooks[ev] || []).filter((g) => !(g.hooks || []).some(ours));
    if (!s.hooks[ev].length) delete s.hooks[ev];
  }
  writeFileSync(SETTINGS, JSON.stringify(s, null, 2));
  console.log("✓ hooks de la agencia retirados");
  process.exit(0);
}

if (!existsSync(HOOK)) { console.error("✗ falta el hook:", HOOK); process.exit(1); }
if (!existsSync(SETTINGS)) { console.error("✗ no existe", SETTINGS); process.exit(1); }

const settings = JSON.parse(readFileSync(SETTINGS, "utf8"));
settings.hooks = settings.hooks || {};

let added = 0, present = 0, dups = 0;
for (const ev of EVENTS) {
  const groups = (settings.hooks[ev] = settings.hooks[ev] || []);
  // OJO: `some` entrega el objeto del hook; hay que mirar su `command`.
  const already = groups.some((g) => (g.hooks || []).some((h) => ours(h.command)));
  if (already) { present++; continue; }
  groups.push({ matcher: "", hooks: [{ type: "command", command: `node "${HOOK}"`, timeout: 5 }] });
  added++;
}

if (process.argv.includes("--check")) {
  console.log(`· hooks de la agencia: ${present}/${EVENTS.length} eventos`);
  process.exit(0);
}

// Una sola copia nuestra por evento: un hook duplicado publica dos veces.
for (const ev of Object.keys(settings.hooks || {})) {
  const groups = settings.hooks[ev] || [];
  let seen = false;
  settings.hooks[ev] = groups.filter((g) => {
    const mine = (g.hooks || []).filter((h) => ours(h.command));
    if (!mine.length) return true;
    if (seen) { dups++; return false; }
    seen = true;
    return true;
  });
  if (!settings.hooks[ev].length) delete settings.hooks[ev];
}

if (added || dups) {
  copyFileSync(SETTINGS, `${SETTINGS}.bak.${stamp()}`);
  writeFileSync(SETTINGS, JSON.stringify(settings, null, 2));
}
console.log(`✓ hooks de la agencia: ${present} ya estaban, ${added} añadidos, ${dups} duplicados retirados (${EVENTS.join(", ")})`);
console.log(`· respaldo: ${SETTINGS}.bak.<marca>`);
