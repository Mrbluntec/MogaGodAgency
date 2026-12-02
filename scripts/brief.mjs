#!/usr/bin/env node
// brief.mjs — estado del proyecto en formato compacto para entrar en contexto sin gastar tokens.
//
//   brief            resumen de todos los clientes (una línea por cliente)
//   brief <cliente>  detalle del cliente: últimas acciones, abierto, siguiente paso
//   brief --all      igual que sin argumentos, pero incluye inactivos
//
// Regla: nunca vuelca archivos. Lee worklog.json, PROJECT_MAP.md y CHANGELOG_LOG.md, y recorta.
// Pensado para que cualquier agente (Claude, Codex, Antigravity, OpenCode) ejecute `agency brief`
// como primera instrucción y sepa en qué punto está el trabajo.

import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE = join(HERE, "..");
const CLIENTS = join(CORE, "clients");
const MAX_LINES = Number(process.env.BRIEF_MAX_LINES || 60);

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const includeIdle = args.includes("--all");

function readJSON(p, def) {
  try { return JSON.parse(readFileSync(p, "utf8")); } catch { return def; }
}
function firstLine(file, prefix) {
  if (!existsSync(file)) return "";
  const lines = readFileSync(file, "utf8").split("\n");
  const hit = lines.find((l) => l.trim().startsWith(prefix));
  return hit ? hit.replace(prefix, "").trim() : "";
}
function ageDays(iso) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

function clientLine(name) {
  const dir = join(CLIENTS, name);
  const log = readJSON(join(dir, "worklog.json"), []);
  const last = log[log.length - 1];
  const open = log.filter((e) => e.status === "working" || e.status === "blocked").length;
  if (!last && !includeIdle) return null;
  const when = last ? `${ageDays(last.at)}d` : "sin registro";
  const text = last ? `${last.department}: ${last.action.slice(0, 70)}` : "sin actividad";
  return `${name.padEnd(22)} ${when.padStart(6)}  ${last ? last.status.padEnd(8) : "—".padEnd(8)} abierto:${String(open).padEnd(2)} ${text}`;
}

function clientDetail(name) {
  const dir = join(CLIENTS, name);
  if (!existsSync(dir)) { console.error(`✗ cliente inexistente: ${name}`); process.exit(1); }
  const log = readJSON(join(dir, "worklog.json"), []);
  const out = [];
  out.push(`## ${name}`);
  const next = firstLine(join(dir, "CHANGELOG_LOG.md"), "- **Siguiente paso:**");
  if (next) out.push(`Siguiente: ${next.slice(0, 140)}`);
  const lastDone = [...log].reverse().find((e) => e.status === "done");
  if (lastDone) out.push(`Último entregado: ${lastDone.department} · ${lastDone.action.slice(0, 120)}${lastDone.artifact ? ` → ${lastDone.artifact}` : ""}`);
  const open = log.filter((e) => e.status !== "done").slice(-5);
  if (open.length) {
    out.push("Abierto:");
    for (const e of open) out.push(`  · ${e.status} ${e.department} · ${e.action.slice(0, 100)} (${ageDays(e.at)}d)`);
  }
  const recent = log.slice(-6).reverse();
  if (recent.length) {
    out.push("Reciente:");
    for (const e of recent) out.push(`  ${e.at.slice(5, 10)} ${e.status.padEnd(8)} ${e.department.padEnd(22)} ${e.action.slice(0, 80)}`);
  }
  const pdir = join(dir, "projects");
  if (existsSync(pdir)) {
    const maps = readdirSync(pdir).filter((f) => f.endsWith(".md"));
    if (maps.length) out.push(`Proyectos: ${maps.map((m) => m.replace(/\.md$/, "")).join(", ")}`);
  }
  const idx = join(dir, "memory", "index.json");
  out.push(existsSync(idx) ? "Memoria: indexada" : "Memoria: sin índice (agency memory reindex)");
  return out.join("\n");
}

if (slug) {
  console.log(clientDetail(slug));
  process.exit(0);
}

if (!existsSync(CLIENTS)) { console.log("Sin clientes registrados."); process.exit(0); }
const names = readdirSync(CLIENTS, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith("_"))
  .map((e) => e.name);

const rows = names.map(clientLine).filter(Boolean);
console.log(`# Estado — ${new Date().toISOString().slice(0, 16).replace("T", " ")}`);
console.log(`Clientes: ${names.length} · con actividad reciente: ${rows.length}\n`);
if (!rows.length) {
  console.log("Ningún cliente tiene registro todavía. Use: agency worklog add …");
} else {
  console.log("CLIENTE                EDAD   ESTADO   ABIERTO  ÚLTIMO");
  for (const r of rows.slice(0, Math.max(8, MAX_LINES - 6))) console.log(r);
}
console.log("\nDetalle: agency brief <cliente> · búsqueda: agency memory search --all \"…\"");
