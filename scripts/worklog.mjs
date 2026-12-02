#!/usr/bin/env node
// worklog.mjs — registro único de trabajo por cliente. Append-only, auditable.
//
//   add <cliente> --proj … --dept … --agent … --action … [--artifact …] [--status …] [--irreversible] [--cost …]
//   list <cliente> [--limit N]
//   pending [--days N]
//
// Escribe dos vistas del mismo hecho: WORKLOG.md (legible) y worklog.json (auditable). Publica el
// evento en el bus de la oficina si está disponible, sin bloquear ni fallar si no lo está.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, appendFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE = join(HERE, "..");
const CLIENTS = join(CORE, "clients");
const STATES = new Set(["working", "done", "blocked"]);

const [cmd, ...rest] = process.argv.slice(2);
const flag = (name, def = "") => {
  const i = rest.indexOf(name);
  return i >= 0 ? rest[i + 1] ?? def : def;
};
const has = (name) => rest.includes(name);
const positional = rest.filter((a, i) => !a.startsWith("--") && !(i > 0 && rest[i - 1].startsWith("--")));

function die(msg) { console.error(`✗ ${msg}`); process.exit(1); }

function paths(slug) {
  const dir = join(CLIENTS, slug);
  return { dir, md: join(dir, "WORKLOG.md"), json: join(dir, "worklog.json") };
}

function load(slug) {
  const p = paths(slug);
  if (!existsSync(p.json)) return [];
  try { return JSON.parse(readFileSync(p.json, "utf8")); } catch { return []; }
}

if (cmd === "add") {
  const slug = positional[0];
  if (!slug) die("falta el cliente. Uso: worklog add <cliente> --proj … --dept … --action …");
  const p = paths(slug);
  if (!existsSync(p.dir)) die(`cliente inexistente: ${slug}. Créelo con: agency new ${slug}`);

  const entry = {
    at: new Date().toISOString(),
    client: slug,
    project: flag("--proj", "general"),
    department: flag("--dept", "clientes"),
    agent: flag("--agent", "memory-keeper"),
    action: flag("--action"),
    artifact: flag("--artifact"),
    status: flag("--status", "working"),
    cost: flag("--cost"),
    irreversible: has("--irreversible"),
  };

  if (!entry.action) die("falta --action. Una entrada sin acción no registra nada.");
  if (!STATES.has(entry.status)) die(`estado inválido: ${entry.status} (working | done | blocked)`);
  if (entry.status === "done" && !entry.artifact) {
    console.error("⚠ done sin --artifact: se registra como working. Una entrega sin ruta no es entrega.");
    entry.status = "working";
  }

  const list = load(slug);
  list.push(entry);
  mkdirSync(p.dir, { recursive: true });
  writeFileSync(p.json, JSON.stringify(list, null, 2) + "\n");

  if (!existsSync(p.md)) writeFileSync(p.md, `# WORKLOG — ${slug}\n\n> Append-only. Generado por \`agency worklog\`.\n`);
  const line = [
    "",
    `## ${entry.at.slice(0, 16).replace("T", " ")} · ${entry.department}`,
    `- **Proyecto:** ${entry.project}`,
    `- **Agente:** ${entry.agent}`,
    `- **Acción:** ${entry.action}`,
    entry.artifact ? `- **Artefacto:** ${entry.artifact}` : "- **Artefacto:** (pendiente)",
    `- **Estado:** ${entry.status}${entry.irreversible ? " · IRREVERSIBLE" : ""}`,
    entry.cost ? `- **Coste:** ${entry.cost}` : "",
    "",
  ].filter(Boolean).join("\n");
  appendFileSync(p.md, line + "\n");

  // bus de la oficina: opcional
  fetch(`http://localhost:${process.env.OFFICE_PORT || 8787}/activity`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      department: entry.department,
      agent: entry.agent,
      state: entry.status,
      text: `${entry.project} · ${entry.action}`,
      task: entry.project,
      client: "worklog",
    }),
    signal: AbortSignal.timeout(900),
  }).catch(() => {});

  console.log(`✓ ${slug} · ${entry.department} · ${entry.status} · ${entry.action}`);
  process.exit(0);
}

if (cmd === "list") {
  const slug = positional[0];
  if (!slug) die("falta el cliente.");
  const list = load(slug);
  if (!list.length) { console.log(`${slug}: sin entradas.`); process.exit(0); }
  const limit = Number(flag("--limit", "40"));
  for (const e of list.slice(-limit)) {
    const mark = e.status === "done" ? "✓" : e.status === "blocked" ? "!" : "·";
    console.log(`${mark} ${e.at.slice(0, 16).replace("T", " ")}  ${e.department.padEnd(24)} ${e.action.slice(0, 60)}${e.artifact ? `  → ${e.artifact}` : ""}`);
  }
  process.exit(0);
}

if (cmd === "pending") {
  const days = Number(flag("--days", "7"));
  const cutoff = Date.now() - days * 86400000;
  let issues = 0;
  if (!existsSync(CLIENTS)) { console.log("sin clientes."); process.exit(0); }
  for (const slug of readdirSync(CLIENTS, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith("_")).map((e) => e.name)) {
    for (const e of load(slug)) {
      if (e.status === "working" && new Date(e.at).getTime() < cutoff) {
        console.log(`! ${slug} · ${e.department} · ${e.action} (working desde ${e.at.slice(0, 10)})`);
        issues++;
      }
      if (e.status === "done" && !e.artifact) {
        console.log(`? ${slug} · ${e.department} · ${e.action} (done sin artefacto)`);
        issues++;
      }
    }
  }
  console.log(issues ? `\n${issues} incidencia(s).` : "\nSin incidencias.");
  process.exit(0);
}

console.log("uso: worklog add|list|pending …");
process.exit(1);
