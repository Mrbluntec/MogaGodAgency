#!/usr/bin/env node
/**
 * install-codex-notify.mjs — encadena nuestro publicador de actividad al `notify` de Codex.
 *
 * Codex ejecuta el comando `notify` al terminar cada turno. Nuestro publicador vive en
 * integrations/activity/codex-notify-chain.mjs y NO sustituye al original: lo ejecuta primero
 * (guardado en state/codex-notify.json) y después publica en el bus de la oficina.
 *
 * Idempotente: si ya estamos en la cadena, no toca nada.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const CORE = process.env.AI_AGENCY_CORE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CFG = path.join(os.homedir(), ".codex", "config.toml");
const CHAIN = path.join(CORE, "integrations", "activity", "codex-notify-chain.mjs");
const STATE = path.join(CORE, "state", "codex-notify.json");
const MARK = "codex-notify-chain.mjs";

if (!fs.existsSync(CFG)) { console.log("· Codex no está instalado: nada que encadenar"); process.exit(0); }
if (!fs.existsSync(CHAIN)) { console.error("✗ falta el publicador:", CHAIN); process.exit(1); }

const src = fs.readFileSync(CFG, "utf8");
const line = src.split("\n").find((l) => /^\s*notify\s*=/.test(l));

if (line && line.includes(MARK)) {
  console.log("· Codex ya está encadenado con la agencia");
  process.exit(0);
}
if (!line) {
  console.log("· Codex no define 'notify': se añade la cadena de la agencia");
} else {
  // guardar el notify original
  const raw = line.replace(/^\s*notify\s*=\s*/, "").trim();
  let argv = [];
  try { argv = JSON.parse(raw); } catch { argv = []; }
  if (argv.length) {
    fs.mkdirSync(path.dirname(STATE), { recursive: true });
    fs.writeFileSync(STATE, JSON.stringify({ argv }, null, 2));
    console.log(`✓ notify original guardado en state/codex-notify.json (${argv.length} argumentos)`);
  } else {
    console.log("⚠ no se pudo leer el notify original; el publicador irá solo");
  }
}

const backup = `${CFG}.bak.${new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14)}`;
fs.copyFileSync(CFG, backup);
const newLine = `notify = ${JSON.stringify([process.execPath, CHAIN, "turn-ended"])}`;
const out = line ? src.replace(line, newLine) : `${src.trimEnd()}\n${newLine}\n`;
fs.writeFileSync(CFG, out);
console.log(`✓ Codex encadenado con la agencia (${path.basename(backup)})`);
