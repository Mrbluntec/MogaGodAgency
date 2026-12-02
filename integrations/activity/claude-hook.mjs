#!/usr/bin/env node
// claude-hook.mjs — hook de Claude Code → bus de la oficina.
//
// Lee el JSON del hook por stdin, deduce estado, departamento y AGENTE, y publica.
// Nunca falla la sesión: si el bus no responde, sale con 0 en silencio.
//
// Sobre el agente: el payload de Claude Code no trae un campo "agent" para la
// sesión principal, pero sí trae las dos señales que importan:
//   · tool_input.subagent_type → el subagente al que se acaba de delegar
//   · agent_type              → el tipo de agente en SubagentStart / SubagentStop
// Con eso la planta muestra el rótulo real (motion-vfx-master, creative-director,
// …) en vez de "jarvis-code" fijo. Si no hay ninguna señal, se usa el dueño
// canónico del departamento (departments/OWNERS.json).
//
// Instalación (con aprobación del Señor): añadir en ~/.claude/settings.json:
//   { "type": "command", "command": "node /ruta/ai-agency-core/integrations/activity/claude-hook.mjs", "timeout": 5 }

import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { report, readMarker, resolveAgent, isClientSession } from "./agency-activity.mjs";
import { ensureOffice, showOffice } from "./office-window.mjs";

const MAP = {
  SessionStart: "queued",
  UserPromptSubmit: "queued",
  PreToolUse: "working",
  PostToolUse: "working",
  SubagentStart: "working",
  SubagentStop: "done",
  Stop: "done",
  SessionEnd: "idle",
  PermissionRequest: "blocked",
};

let payload = {};
try { payload = JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { /* hook sin payload */ }

const event = payload.hook_event_name || "";
const state = MAP[event] || "working";
const cwd = payload.cwd || process.cwd();

/* ── agente real ─────────────────────────────────────────────────────────────
   1) el subagente delegado en esta llamada   (tool_input.subagent_type)
   2) el tipo de agente del evento de subagente (agent_type)
   3) el agente explícito del marcador .agency
   4) el dueño canónico del departamento */
const marker = readMarker(cwd);
const delegated = payload.tool_input && typeof payload.tool_input === "object"
  ? (payload.tool_input.subagent_type || payload.tool_input.subagentType || null)
  : null;
const agentType = payload.agent_type || null;
const dept = marker.dept || "desarrollo-software";
const agent = resolveAgent({ dept, marker, delegated, agentType });

/* ── texto ───────────────────────────────────────────────────────────────────
   En una delegación, el texto dice a quién se delegó: es la información que
   más importa ver en la planta. */
const tool = payload.tool_name || event || "sesión";
const label = marker.project || basename(cwd);
let text = `${label} · ${tool}`;
if (delegated) text = `${label} → ${delegated}`;
else if (agentType) text = `${label} · ${agentType}`;
else if (event === "Stop" || event === "SubagentStop") text = `${label} · listo`;
else if (event === "SessionEnd") text = `${label} · cerrado`;
else if (event === "PermissionRequest") text = `${label} · esperando permiso`;

/* ── la oficina ──────────────────────────────────────────────────────────────
   Se enciende cuando arranca una sesión de cliente y aparece cuando el agente
   ejecuta un servicio. "Sesión de cliente" = hay un marcador .agency en el
   proyecto, o el prompt nombra un cliente registrado. */
if (state === "queued") {
  ensureOffice();
  const prompt = String(payload.prompt || payload.user_prompt || "");
  if (isClientSession(cwd, prompt)) showOffice();
}
if (payload.tool_name === "Skill" || payload.tool_name === "Task" || payload.tool_name === "Agent") showOffice();

report({
  cwd,
  dept,
  agent,
  state,
  text,
  task: label,
  client: marker.client || "claude-code",
});
