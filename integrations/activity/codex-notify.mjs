#!/usr/bin/env node
// codex-notify.mjs — puente para `notify` de Codex (recibe el JSON como último argumento).
//
// Instalación: en ~/.codex/config.toml, con aprobación:
//   notify = ["node", "/ruta/ai-agency-core/integrations/activity/codex-notify.mjs", "turn-ended"]
//
// Lee el marcador .agency del proyecto (igual que Claude Code) para saber el
// cliente, el proyecto y el departamento, y usa el dueño canónico del
// departamento como rótulo de agente.

import { basename } from "node:path";
import { report, readMarker, resolveAgent } from "./agency-activity.mjs";

const raw = process.argv[process.argv.length - 1];
let info = {};
try { info = JSON.parse(raw); } catch { /* argumento no JSON */ }
const cwd = info.cwd || process.cwd();

const marker = readMarker(cwd);
const dept = marker.dept || "desarrollo-software";
const agent = resolveAgent({ dept, marker });
const ended = process.argv.includes("turn-ended");
const label = marker.project || basename(cwd);

report({
  cwd,
  dept,
  agent,
  state: ended ? "done" : "working",
  text: `${label} · ${ended ? "turno terminado" : "turno en curso"}`,
  task: label,
  client: marker.client || "codex",
});
