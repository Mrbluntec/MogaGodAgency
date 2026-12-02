// agency-activity.mjs — núcleo compartido del cazador de actividad de la oficina.
//
// Un solo lugar decide QUÉ se publica: qué departamento, qué agente, qué estado y
// con qué texto. Los tres puentes (Claude Code, Gemini/Antigravity, OpenCode) sólo
// traducen el evento de su cliente a un estado y llaman aquí.
//
// Por qué existe: la lógica estaba duplicada y el agente salía siempre como
// "jarvis-code", de modo que la planta no distinguía quién trabajaba en qué sala.
// Ahora el agente se deduce de la señal real del cliente y, en su defecto, del
// dueño canónico del departamento (departments/OWNERS.json).
//
// Reglas que no se negocian:
//   · Nunca rompe la sesión del agente: si algo falla, se sale con 0 en silencio.
//   · Nunca imprime a stdout lo que no sea JSON puro (Gemini rompe la ejecución).
//   · Un estado "done" no se queda colgado: caduca a "idle" solo.

import { readFileSync, existsSync, readdirSync } from "node:fs";
import { basename, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE = join(HERE, "..", "..");
const CLIENTS_DIR = join(CORE, "clients");
const PORT = process.env.OFFICE_PORT || 8787;

export const STATES = ["queued", "working", "done", "blocked", "idle"];

/* ── dueño canónico de cada departamento ────────────────────────────────────
   departments/OWNERS.json es la fuente de verdad: si un departamento no tiene
   dueño explícito, se cae a "moga-god-agent" (el orquestador), nunca a jarvis-code. */
let OWNERS = null;
function owners() {
  if (OWNERS) return OWNERS;
  OWNERS = {};
  try {
    const raw = JSON.parse(readFileSync(join(CORE, "departments", "OWNERS.json"), "utf8"));
    for (const [slug, v] of Object.entries(raw.departamentos || {})) {
      if (v && v.dueño) OWNERS[slug] = v.dueño;
    }
  } catch { /* sin catálogo: se usa el orquestador */ }
  return OWNERS;
}

/** Agente canónico de un departamento. */
export function ownerOf(dept) {
  return owners()[dept] || "moga-god-agent";
}

/* ── marcador del proyecto ───────────────────────────────────────────────────
   .agency (JSON) tiene prioridad; .agency-dept es el formato plano heredado. */
export function readMarker(cwd) {
  const marker = join(cwd, ".agency");
  const plain = join(cwd, ".agency-dept");
  const out = { dept: null, client: null, project: null, agent: null };
  if (existsSync(marker)) {
    try {
      const a = JSON.parse(readFileSync(marker, "utf8"));
      if (a.dept) out.dept = String(a.dept);
      if (a.client) out.client = String(a.client);
      if (a.project) out.project = String(a.project);
      if (a.agent) out.agent = String(a.agent);
    } catch { /* marcador corrupto: se sigue con los valores por defecto */ }
  } else if (existsSync(plain)) {
    try {
      const v = readFileSync(plain, "utf8").trim();
      if (v) out.dept = v;
    } catch { /* ilegible */ }
  }
  return out;
}

/** ¿Estamos en una sesión de cliente? (abre la oficina) */
export function isClientSession(cwd, prompt = "") {
  if (existsSync(join(cwd, ".agency"))) return true;
  if (cwd.includes(`${CLIENTS_DIR}/`)) return true;
  if (!prompt) return false;
  try {
    const p = prompt.toLowerCase();
    for (const e of readdirSync(CLIENTS_DIR, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith("_")) continue;
      if (p.includes(e.name.toLowerCase())) return true;
    }
  } catch { /* sin clientes */ }
  return false;
}

/* ── resolución del agente ───────────────────────────────────────────────────
   Prioridad (de más fuerte a más débil):
     1. el subagente que el cliente acaba de delegar  → tool_input.subagent_type
     2. el tipo de agente del evento de subagente     → agent_type
     3. el agente explícito del marcador .agency
     4. el dueño canónico del departamento             → OWNERS.json
     5. el orquestador                                 → moga-god-agent
   Regla dura: jarvis-code sólo entra si el departamento es de desarrollo
   (OWNERS.json lo marca como "fuera" en el resto). */
export function resolveAgent({ dept, marker, delegated, agentType }) {
  const cand = delegated || agentType || marker?.agent;
  if (cand && !cand.startsWith("_") && cand.length < 64) return cand;
  return ownerOf(dept);
}

/** Construye el evento completo de la oficina. */
export function buildEvent({ cwd, dept, agent, state, text, task, client }) {
  const marker = readMarker(cwd);
  const finalDept = dept || marker.dept || "desarrollo-software";
  const finalAgent = agent || resolveAgent({ dept: finalDept, marker });
  const label = task || marker.project || basename(cwd);
  const finalText = String(text || label).slice(0, 200);
  return {
    department: String(finalDept).slice(0, 64),
    agent: String(finalAgent).slice(0, 64),
    state: STATES.includes(state) ? state : "working",
    text: finalText,
    task: String(label).slice(0, 120),
    client: String(client || "cli").slice(0, 32),
  };
}

/** Publica en el bus. Nunca lanza. */
export function publish(event) {
  try {
    return fetch(`http://localhost:${PORT}/activity`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(1200),
    }).catch(() => {});
  } catch {
    return Promise.resolve();
  }
}

/** Azúcar: resuelve, publica y devuelve el evento publicado. */
export function report(opts) {
  const event = buildEvent(opts);
  publish(event);
  return event;
}

/** Salida JSON para clientes que la exigen (Gemini). */
export function emitJson(obj) {
  try { process.stdout.write(JSON.stringify(obj)); } catch { /* stdout cerrado */ }
}

export default { STATES, ownerOf, readMarker, isClientSession, resolveAgent, buildEvent, publish, report, emitJson };
