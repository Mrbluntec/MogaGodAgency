// agency-office.js — plugin de OpenCode → bus de la oficina.
//
// OpenCode tiene sistema de plugins (@opencode-ai/plugin) con hook
// "tool.execute.before" / "tool.execute.after" y "event". Este plugin publica
// la actividad del agente en la planta de la oficina, igual que hacen los
// hooks de Claude Code y Gemini.
//
// Se registra en ~/.config/opencode/opencode.jsonc:
//   "plugin": ["<AI_AGENCY_CORE>/integrations/activity/agency-office.js"]
//
// Por qué plugin y no script suelto: OpenCode no tiene hooks de shell por
// evento; el plugin es el mecanismo nativo, y ya estaba instalada la librería
// (@opencode-ai/plugin) sin registrar ningún plugin: el hueco era real.
//
// Reglas: nunca rompe la sesión; todo error se traga; el bus es opcional.

import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { readMarker, resolveAgent, isClientSession } from "./agency-activity.mjs";

const PORT = process.env.OFFICE_PORT || 8787;
// La raíz de la agencia se deduce de la ubicación de este fichero
// (integrations/activity/ → raíz), no de una ruta absoluta de la máquina del
// autor: el plugin tiene que funcionar en cualquier instalación.
const CORE =
  process.env.AI_AGENCY_CORE ||
  fileURLToPath(new URL("../../", import.meta.url)).replace(/\/$/, "");

// Estado por sesión: remembers qué departamento/agente está activo para no
// perder el contexto cuando una herramienta no lo dice.
const sessionState = new Map();

function publish(event) {
  try {
    fetch(`http://localhost:${PORT}/activity`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(event),
      signal: AbortSignal.timeout(1200),
    }).catch(() => {});
  } catch { /* el bus es un lujo */ }
}

function build({ cwd, state, tool, agent, text, task, client }) {
  const marker = readMarker(cwd);
  const dept = marker.dept || "desarrollo-software";
  return {
    department: dept,
    agent: agent || resolveAgent({ dept, marker }),
    state,
    text: String(text || `${marker.project || basename(cwd)} · ${tool || "sesión"}`).slice(0, 200),
    task: String(task || marker.project || basename(cwd)).slice(0, 120),
    client: String(client || "opencode").slice(0, 32),
  };
}

/** El directorio de trabajo del plugin: el del proyecto, no el del proceso. */
function cwdOf(input) {
  return input?.directory || input?.worktree || process.cwd();
}

export const AgencyOffice = async ({ directory, worktree, client, $ }) => {
  const cwd = directory || worktree || process.cwd();

  return {
    event: async ({ event }) => {
      try {
        if (!event || typeof event !== "object") return;
        const type = event.type || "";

        // El agente de OpenCode llega en el evento de sesión/mensaje.
        if (type === "session.idle" || type === "session.deleted") {
          const sid = event.properties?.sessionID || event.properties?.info?.id;
          const st = sid ? sessionState.get(sid) : null;
          if (st) {
            publish(build({ cwd: st.cwd, state: type === "session.idle" ? "done" : "idle", tool: "sesión", agent: st.agent, task: st.task }));
            if (sid) sessionState.delete(sid);
          }
          return;
        }

        if (type === "session.error" || type === "permission.ask") {
          const sid = event.properties?.sessionID;
          const st = sid ? sessionState.get(sid) : null;
          publish(build({
            cwd: st?.cwd || cwd,
            state: type === "permission.ask" ? "blocked" : "working",
            tool: type === "permission.ask" ? "permiso" : "error",
            agent: st?.agent,
            task: st?.task,
          }));
          return;
        }

        // Un mensaje nuevo del usuario: la sesión arranca o continúa.
        if (type === "message.updated" || type === "message.part.updated") {
          const sid = event.properties?.sessionID || event.properties?.info?.sessionID;
          if (sid && !sessionState.has(sid)) {
            sessionState.set(sid, { cwd, agent: null, task: null });
          }
        }
      } catch { /* un hook nunca rompe la sesión */ }
    },

    "tool.execute.before": async (input, output) => {
      try {
        const sid = input.sessionID;
        const marker = readMarker(cwd);
        const dept = marker.dept || "desarrollo-software";
        const agent = resolveAgent({ dept, marker });

        const prev = sessionState.get(sid) || {};
        prev.cwd = cwd; prev.agent = agent; prev.task = marker.project || basename(cwd);
        sessionState.set(sid, prev);

        const tool = input.tool || "herramienta";
        const args = output?.args || {};
        // Si la herramienta es una delegación a subagente, el rótulo es el subagente.
        const delegated = args?.subagent_type || args?.subagentType || null;
        const text = delegated
          ? `${prev.task} → ${delegated}`
          : `${prev.task} · ${tool}`;

        publish(build({ cwd, state: "working", tool, agent: delegated || agent, text, task: prev.task }));
      } catch { /* nunca rompe la sesión */ }
    },

    "tool.execute.after": async (input) => {
      try {
        const sid = input.sessionID;
        const st = sessionState.get(sid) || { cwd, agent: null, task: null };
        publish(build({ cwd: st.cwd, state: "working", tool: input.tool || "herramienta", agent: st.agent, task: st.task }));
      } catch { /* nunca rompe la sesión */ }
    },
  };
};

export default AgencyOffice;
