#!/usr/bin/env node
// gemini-hook.mjs — hook de Gemini CLI / Antigravity → bus de la oficina.
//
// Gemini CLI tiene hooks nativos documentados (docs/hooks): los eventos son
// SessionStart, SessionEnd, BeforeAgent, AfterAgent, BeforeTool, AfterTool,
// BeforeModel, AfterModel, BeforeToolSelection, PreCompress y Notification.
// No son los nombres de Claude Code, así que este puente traduce.
//
// CONTRATO DE GEMINI (imprescindible): stdout debe ser JSON puro. Un solo
// `echo` rompe el parseo y el CLI toma la decisión por defecto. Por eso este
// script no imprime nada más que el objeto JSON final, y registra en stderr.
//
// Instalación (con aprobación del Señor): en ~/.gemini/settings.json, bajo
// "hooks", con los eventos BeforeTool / AfterTool / SessionStart / SessionEnd.

import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { report, readMarker, resolveAgent, isClientSession, emitJson } from "./agency-activity.mjs";
import { ensureOffice, showOffice } from "./office-window.mjs";

const MAP = {
  SessionStart: "queued",
  BeforeAgent: "queued",
  AfterAgent: "done",
  BeforeTool: "working",
  AfterTool: "working",
  BeforeModel: "working",
  AfterModel: "working",
  Notification: "blocked",
  SessionEnd: "idle",
};

let payload = {};
try { payload = JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { /* hook sin payload */ }

const event = payload.hook_event_name || "";
const state = MAP[event] || "working";
const cwd = payload.cwd || process.cwd();

const marker = readMarker(cwd);
const delegated = payload.tool_input && typeof payload.tool_input === "object"
  ? (payload.tool_input.subagent_type || payload.tool_input.subagentType || null)
  : null;
const dept = marker.dept || "desarrollo-software";
const agent = resolveAgent({ dept, marker, delegated, agentType: payload.agent_type || null });

const tool = payload.tool_name || event || "sesión";
const label = marker.project || basename(cwd);
let text = `${label} · ${tool}`;
if (delegated) text = `${label} → ${delegated}`;
else if (event === "AfterAgent") text = `${label} · listo`;
else if (event === "SessionEnd") text = `${label} · cerrado`;
else if (event === "Notification") text = `${label} · esperando permiso`;

if (state === "queued") {
  ensureOffice();
  if (isClientSession(cwd, "")) showOffice();
}
if (payload.tool_name) showOffice();

report({
  cwd,
  dept,
  agent,
  state,
  text,
  task: label,
  client: marker.client || "antigravity",
});

// Salida limpia: Gemini parsea stdout como JSON. Nada más puede ir ahí.
emitJson({ suppressOutput: true });
