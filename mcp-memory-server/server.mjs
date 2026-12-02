#!/usr/bin/env node
/**
 * agency-core MCP server — memoria de agencia compartida para todos los entornos.
 *
 * Cero dependencias. Habla JSON-RPC 2.0 por stdio (newline-delimited, con soporte
 * de Content-Length para clientes LSP-style). No escribe nada fuera de
 * ~/ai-agency-core/clients/.
 *
 * Tools:
 *   agency_context      paquete de contexto de un cliente
 *   agency_log          añade entrada de handoff al CHANGELOG_LOG.md
 *   agency_list_clients lista clientes registrados
 *   agency_new_client   scaffold de cliente nuevo desde _template
 *   agency_search       búsqueda literal en toda la memoria
 *
 * Config OpenCode:
 *   "agency-core": { "type": "local",
 *     "command": ["node", "<AI_AGENCY_CORE>/mcp-memory-server/server.mjs"] }
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync, spawn } from "node:child_process";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CORE = process.env.AI_AGENCY_CORE || path.resolve(HERE, "..");
const CLIENTS = path.join(CORE, "clients");
const TEMPLATE = path.join(CLIENTS, "_template");
const VERSION = "1.0.0";
const MAX_CHARS = 14000;

/* ------------------------------------------------------------------ utils */

const log = (...a) => process.stderr.write("[agency-core] " + a.join(" ") + "\n");

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function today() {
  return stamp().slice(0, 10);
}

function slugify(s) {
  return String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function safeSlug(slug) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(String(slug || ""))) {
    throw new Error(`slug inválido: "${slug}". Solo minúsculas, dígitos y guiones.`);
  }
  return slug;
}

function clientDir(slug) {
  return path.join(CLIENTS, safeSlug(slug));
}

function readCapped(file, cap = MAX_CHARS) {
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf8");
  if (raw.length <= cap) return raw;
  return raw.slice(0, cap) + `\n\n[... truncado: ${raw.length - cap} caracteres omitidos]`;
}

function tailLines(text, n) {
  const lines = text.split("\n");
  return lines.slice(Math.max(0, lines.length - n)).join("\n");
}

function requireClient(slug) {
  const dir = clientDir(slug);
  if (!fs.existsSync(dir)) {
    const available = listClients().map((c) => c.slug).join(", ") || "ninguno";
    throw new Error(`El cliente "${slug}" no existe. Registrados: ${available}. Usa agency_new_client.`);
  }
  return dir;
}

function listClients() {
  if (!fs.existsSync(CLIENTS)) return [];
  return fs
    .readdirSync(CLIENTS, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith("."))
    .map((e) => {
      const dir = path.join(CLIENTS, e.name);
      const changelog = path.join(dir, "CHANGELOG_LOG.md");
      let last = null;
      if (fs.existsSync(changelog)) {
        const m = [...fs.readFileSync(changelog, "utf8").matchAll(/^### \[(.*?)\] \| Entorno: (.*)$/gm)];
        if (m.length) last = { when: m[m.length - 1][1], env: m[m.length - 1][2] };
      }
      const name =
        (fs.existsSync(path.join(dir, "BRAND_DNA.md")) &&
          /^# BRAND_DNA — (.+)$/m.exec(fs.readFileSync(path.join(dir, "BRAND_DNA.md"), "utf8"))?.[1]) ||
        e.name;
      return { slug: e.name, name: name.trim(), last };
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (/\.(md|txt|json|jsonc|ya?ml)$/i.test(e.name)) out.push(full);
  }
  return out;
}

/* ------------------------------------------------------------------ tools */

const TOOLS = [
  {
    name: "agency_context",
    description:
      "Devuelve el paquete de contexto de un cliente: BRAND_DNA, ARCHITECTURE, PROJECT_MAP y las últimas líneas del CHANGELOG_LOG. Llamar SIEMPRE al iniciar trabajo sobre un cliente.",
    inputSchema: {
      type: "object",
      properties: {
        client: { type: "string", description: "Slug del cliente (p. ej. estudio-aurora)" },
        changelog_lines: { type: "number", description: "Líneas finales del changelog (default 30)" },
      },
      required: ["client"],
    },
  },
  {
    name: "agency_log",
    description:
      "Añade una entrada de handoff al CHANGELOG_LOG.md del cliente con el formato obligatorio del protocolo.",
    inputSchema: {
      type: "object",
      properties: {
        client: { type: "string" },
        agent: { type: "string", description: "Subagente activo, p. ej. jarvis-code" },
        action: { type: "string", description: "Resumen técnico/creativo concreto de lo ejecutado" },
        files: { type: "string", description: "Rutas creadas o modificadas" },
        decisions: { type: "string", description: "Reglas, librerías, estilos o acuerdos tomados" },
        next: { type: "string", description: "Qué debe hacer el próximo agente" },
        env: {
          type: "string",
          description: "Entorno: Antigravity | Claude Code | Codex | OpenCode | Claude",
        },
      },
      required: ["client", "agent", "action"],
    },
  },
  {
    name: "agency_list_clients",
    description: "Lista los clientes registrados en la agencia con su último handoff.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "agency_new_client",
    description:
      "Crea la carpeta de memoria de un cliente nuevo copiando clients/_template y rellenando placeholders.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Nombre del cliente" },
        slug: { type: "string", description: "Slug opcional; se deriva del nombre si se omite" },
      },
      required: ["name"],
    },
  },
  {
    name: "agency_memory_search",
    description:
      "Búsqueda vectorial (léxica tf-idf, sin modelos externos) en la memoria de un cliente: recupera los fragmentos de estado del proyecto más relevantes, con archivo y líneas. Úsala al entrar en un cliente para saber en qué punto está sin leerlo todo.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Qué se busca, con vocabulario del proyecto" },
        client: { type: "string", description: "Cliente concreto; omitir para buscar en todos" },
        limit: { type: "number", description: "Máximo de fragmentos (default 8)" },
      },
      required: ["query"],
    },
  },
  {
    name: "agency_memory_reindex",
    description:
      "Reconstruye el índice vectorial de un cliente (o de todos) tras cambios en su documentación.",
    inputSchema: {
      type: "object",
      properties: { client: { type: "string" } },
    },
  },
  {
    name: "agency_brief",
    description:
      "Estado de la agencia en ~20 líneas: clientes, actividad reciente y pendientes. Es la PRIMERA orden de cualquier trabajo con cliente. Enciende la oficina virtual.",
    inputSchema: {
      type: "object",
      properties: {
        client: { type: "string", description: "Slug del cliente; omitir para el estado global" },
      },
    },
  },
  {
    name: "agency_worklog_add",
    description:
      "Registra una acción con artefacto en el worklog del cliente (append-only). Sin artefacto no hay entrega: 'done' sin artefacto se registra como 'working'. Enciende y enfoca la oficina virtual.",
    inputSchema: {
      type: "object",
      properties: {
        client: { type: "string", description: "Slug del cliente" },
        project: { type: "string", description: "Proyecto o encargo" },
        department: { type: "string", description: "Departamento que responde (slug de departments/)" },
        agent: { type: "string", description: "Agente responsable (jarvis-code, creative-director, luxury-web-architect…)" },
        action: { type: "string", description: "Qué se hizo, en una frase verificable" },
        artifact: { type: "string", description: "Ruta del archivo o URL producido" },
        status: { type: "string", description: "working | done | blocked" },
        cost: { type: "string", description: "Coste, si se conoce" },
        irreversible: { type: "boolean", description: "Marcar si es irreversible (requiere firma del Señor)" },
      },
      required: ["client", "project", "department", "agent", "action"],
    },
  },
  {
    name: "agency_worklog_list",
    description: "Entradas del worklog de un cliente (append-only), de más reciente a más antigua.",
    inputSchema: {
      type: "object",
      properties: {
        client: { type: "string" },
        limit: { type: "number", description: "Máximo de entradas (default 30)" },
      },
      required: ["client"],
    },
  },
  {
    name: "agency_worklog_pending",
    description:
      "Acciones 'working' sin cerrar y 'done' sin artefacto: lo que Moga audita antes de firmar una entrega.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "agency_project_init",
    description:
      "Prepara la carpeta de un proyecto: escribe PROJECT_MAP.md, lo ENLAZA a la memoria global del cliente y reindexa. Devuelve la ruta del mapa.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Carpeta del proyecto (por defecto, la actual)" },
        client: { type: "string" },
        project: { type: "string", description: "Nombre del proyecto" },
      },
      required: ["client", "project"],
    },
  },
  {
    name: "agency_dept_list",
    description:
      "Los 20 departamentos con su agente responsable y su apoyo. Tabla canónica: departments/OWNERS.json. jarvis-code sólo responde de Desarrollo (17 y 18).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "agency_dept_show",
    description: "Ficha completa de un departamento: mandato, alcance, entregables y puertas de calidad.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string" } },
      required: ["slug"],
    },
  },
  {
    name: "agency_task_create",
    description:
      "Crea una tarea real en el worklog del cliente y la publica en la oficina virtual: la sala del departamento se enciende. Úsala para encargo en firme, no para notas.",
    inputSchema: {
      type: "object",
      properties: {
        client: { type: "string" },
        department: { type: "string" },
        action: { type: "string", description: "Texto de la tarea" },
        agent: { type: "string" },
        project: { type: "string" },
        status: { type: "string", description: "working | queued | blocked (default working)" },
      },
      required: ["action"],
    },
  },
  {
    name: "agency_office_open",
    description:
      "Enciende la oficina virtual: arranca el bus de estado y el servidor, y abre (o enfoca) su ventana. Se llama sola al registrar una acción.",
    inputSchema: {
      type: "object",
      properties: { mode: { type: "string", description: "open | focus | show (default open)" } },
    },
  },
  {
    name: "agency_search",
    description:
      "Búsqueda literal (case-insensitive) en toda la memoria de clientes. Para recuperar una decisión antigua sin cargar archivos enteros.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        client: { type: "string", description: "Limitar a un cliente (opcional)" },
        limit: { type: "number", description: "Máximo de coincidencias (default 40)" },
      },
      required: ["query"],
    },
  },
];

async function callTool(name, args = {}) {
  switch (name) {
    case "agency_context": {
      const dir = requireClient(args.client);
      const sections = [
        `# CONTEXTO — ${args.client}`,
        `Ruta: ${dir}`,
        "",
        "## BRAND_DNA.md",
        readCapped(path.join(dir, "BRAND_DNA.md")) || "_(sin BRAND_DNA.md)_",
        "",
        "## ARCHITECTURE.md",
        readCapped(path.join(dir, "ARCHITECTURE.md")) || "_(sin ARCHITECTURE.md)_",
        "",
        "## PROJECT_MAP.md",
        readCapped(path.join(dir, "PROJECT_MAP.md")) || "_(sin PROJECT_MAP.md)_",
        "",
        `## CHANGELOG_LOG.md (últimas ${args.changelog_lines ?? 30} líneas)`,
      ];
      const changelog = readCapped(path.join(dir, "CHANGELOG_LOG.md"), 10_000_000);
      sections.push(changelog ? tailLines(changelog, args.changelog_lines ?? 30) : "_(sin bitácora)_");
      return sections.join("\n");
    }

    case "agency_log": {
      const dir = requireClient(args.client);
      const file = path.join(dir, "CHANGELOG_LOG.md");
      if (!fs.existsSync(file)) fs.writeFileSync(file, `# CHANGELOG_LOG — ${args.client}\n\n`);
      const env = args.env || process.env.AGENCY_ENV || "OpenCode";
      const entry =
        [
          "",
          "---",
          `### [${stamp()}] | Entorno: ${env}`,
          `- **Subagente activo:** ${args.agent}`,
          `- **Acción realizada:** ${args.action}`,
          args.files ? `- **Archivos creados/modificados:** ${args.files}` : null,
          args.decisions ? `- **Decisiones clave:** ${args.decisions}` : null,
          `- **Siguiente paso:** ${args.next || "sin definir (deuda del handoff)"}`,
          "---",
          "",
        ]
          .filter((l) => l !== null)
          .join("\n");
      fs.appendFileSync(file, entry);
      return `Handoff registrado en ${path.relative(os.homedir(), file)} (${stamp()}).`;
    }

    case "agency_list_clients": {
      const clients = listClients();
      if (!clients.length) return "No hay clientes registrados todavía. Usa agency_new_client.";
      return clients
        .map(
          (c) =>
            `- **${c.slug}** — ${c.name}` +
            (c.last ? ` · último: ${c.last.when} (${c.last.env})` : " · sin handoffs")
        )
        .join("\n");
    }

    case "agency_new_client": {
      if (!fs.existsSync(TEMPLATE)) throw new Error(`No existe la plantilla en ${TEMPLATE}`);
      const slug = safeSlug(args.slug ? slugify(args.slug) : slugify(args.name));
      const dir = path.join(CLIENTS, slug);
      if (fs.existsSync(dir)) throw new Error(`El cliente "${slug}" ya existe en ${dir}`);
      fs.mkdirSync(path.join(dir, "CAMPAIGNS"), { recursive: true });
      for (const f of fs.readdirSync(TEMPLATE).filter((f) => f.endsWith(".md"))) {
        const raw = fs.readFileSync(path.join(TEMPLATE, f), "utf8");
        const filled = raw
          .replaceAll("__CLIENT__", args.name)
          .replaceAll("__SLUG__", slug)
          .replaceAll("__DATE__", today());
        fs.writeFileSync(path.join(dir, f), filled);
      }
      return `Cliente "${args.name}" creado en ${dir} (slug: ${slug}). Siguiente: completar BRAND_DNA.md.`;
    }

    case "agency_memory_search": {
      const q = String(args.query || "");
      if (q.length < 2) throw new Error("query demasiado corta (mínimo 2 caracteres)");
      const cli = path.join(CORE, "scripts", "memory-vector.mjs");
      if (!fs.existsSync(cli)) throw new Error("falta scripts/memory-vector.mjs; ejecute install");
      const target = args.client ? String(args.client) : "--all";
      const out = execFileSync(process.execPath, [cli, "search", target, q, "--json", "--limit", String(args.limit ?? 8)], { encoding: "utf8" });
      const hits = JSON.parse(out || "[]");
      // callTool devuelve una CADENA; envolverla en {content:...} la anida dos veces.
      return hits.length
        ? "Memoria vectorial (" + (args.client || "todos") + "):\n\n" +
          hits.map((h, i) => `${i + 1}. [${h.score}] ${h.file}:${h.start}-${h.end}\n   ${h.snippet.slice(0, 260)}`).join("\n\n")
        : "Sin resultados. Si el cliente nunca se indexó: agency memory reindex " + (args.client || "--all");
    }
    case "agency_memory_reindex": {
      const cli = path.join(CORE, "scripts", "memory-vector.mjs");
      if (!fs.existsSync(cli)) throw new Error("falta scripts/memory-vector.mjs");
      const out = execFileSync(process.execPath, [cli, "reindex", args.client ? String(args.client) : "--all"], { encoding: "utf8" });
      return out.trim() || "índice reconstruido";
    }
    /* ── el agente completo, no sólo su memoria ─────────────────────────── */

    case "agency_brief": {
      const cli = path.join(CORE, "scripts", "brief.mjs");
      const out = execFileSync(process.execPath, [cli, ...(args.client ? [args.client] : [])], { encoding: "utf8" });
      // La oficina se enciende con el brief: es la primera orden de toda sesión de cliente.
      try {
        spawn("bash", [path.join(CORE, "office", "tools", "office-window.sh"), "show"],
          { detached: true, stdio: "ignore" }).unref();
      } catch { /* la oficina es un lujo */ }
      return out.trim();
    }

    case "agency_worklog_add": {
      const cli = path.join(CORE, "scripts", "worklog.mjs");
      const argv = [cli, "add", String(args.client),
        "--proj", String(args.project || ""),
        "--dept", String(args.department || ""),
        "--agent", String(args.agent || ""),
        "--action", String(args.action || ""),
        "--artifact", String(args.artifact || ""),
        "--status", String(args.status || "working")];
      if (args.cost) argv.push("--cost", String(args.cost));
      if (args.irreversible) argv.push("--irreversible");
      const out = execFileSync(process.execPath, argv, { encoding: "utf8" });
      try {
        spawn("bash", [path.join(CORE, "office", "tools", "office-window.sh"), "focus"],
          { detached: true, stdio: "ignore" }).unref();
      } catch { /* la oficina es un lujo */ }
      return out.trim();
    }

    case "agency_worklog_list": {
      const cli = path.join(CORE, "scripts", "worklog.mjs");
      const out = execFileSync(process.execPath, [cli, "list", String(args.client)], { encoding: "utf8" });
      const limit = Number(args.limit ?? 30);
      const lines = out.trim().split("\n");
      return lines.slice(0, limit).join("\n");
    }

    case "agency_worklog_pending": {
      const cli = path.join(CORE, "scripts", "worklog.mjs");
      const out = execFileSync(process.execPath, [cli, "pending"], { encoding: "utf8" });
      return out.trim() || "Nada pendiente: ninguna acción working sin cerrar ni done sin artefacto.";
    }

    case "agency_project_init": {
      const cli = path.join(CORE, "scripts", "project.mjs");
      const out = execFileSync(process.execPath,
        [cli, "init", String(args.path || process.cwd()), "--client", String(args.client), "--project", String(args.project)],
        { encoding: "utf8" });
      return out.trim();
    }

    case "agency_dept_list": {
      const f = path.join(CORE, "departments", "OWNERS.json");
      if (!fs.existsSync(f)) throw new Error("falta departments/OWNERS.json");
      const owners = JSON.parse(fs.readFileSync(f, "utf8")).departamentos || {};
      const rows = Object.entries(owners)
        .sort((a, b) => a[1].n - b[1].n)
        .map(([slug, o]) => `${String(o.n).padStart(2, " ")}. ${slug.padEnd(28)} → ${o.dueño}${o.apoyo?.length ? ` (apoyo: ${o.apoyo.join(", ")})` : ""}`);
      return rows.join("\n");
    }

    case "agency_dept_show": {
      const slug = String(args.slug || "");
      const file = path.join(CORE, "departments", slug, "DEPARTMENT.md");
      if (!fs.existsSync(file)) throw new Error(`no existe el departamento ${slug}`);
      return readCapped(file, 20000) || "";
    }

    case "agency_task_create": {
      const port = process.env.OFFICE_PORT || "8787";
      const body = {
        client: args.client || "inbox",
        department: args.department || "desarrollo-software",
        action: String(args.action || ""),
        agent: args.agent || "jarvis-code",
        project: args.project || "",
        status: args.status || "working",
      };
      if (!body.action.trim()) throw new Error("falta action");
      const res = await fetch(`http://localhost:${port}/task`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || "no se pudo crear la tarea");
      return `Tarea creada en ${j.entry.client} (${j.entry.department}) — "${j.entry.action}". La sala se enciende en la oficina virtual.`;
    }

    case "agency_office_open": {
      const mode = ["open", "focus", "show"].includes(args.mode) ? args.mode : "open";
      try {
        spawn("bash", [path.join(CORE, "office", "tools", "office-window.sh"), mode],
          { detached: true, stdio: "ignore" }).unref();
      } catch { /* la oficina es un lujo */ }
      return `Oficina encendida (${mode}). Ventana: http://localhost:8080/office/agency.html`;
    }

    case "agency_search": {
      const q = String(args.query || "");
      if (q.length < 2) throw new Error("query demasiado corta (mínimo 2 caracteres)");
      const base = args.client ? clientDir(args.client) : CLIENTS;
      if (!fs.existsSync(base)) throw new Error(`Ruta inexistente: ${base}`);
      const needle = q.toLowerCase();
      const hits = [];
      const limit = args.limit ?? 40;
      for (const file of walk(base)) {
        const lines = fs.readFileSync(file, "utf8").split("\n");
        for (let i = 0; i < lines.length && hits.length < limit; i++) {
          if (lines[i].toLowerCase().includes(needle)) {
            hits.push(`${path.relative(CORE, file)}:${i + 1}: ${lines[i].trim().slice(0, 220)}`);
          }
        }
        if (hits.length >= limit) break;
      }
      return hits.length ? hits.join("\n") : `Sin coincidencias para "${q}".`;
    }

    default:
      throw new Error(`tool desconocida: ${name}`);
  }
}

/* ------------------------------------------------------------- transporte */

function send(msg, framing = "line") {
  const body = JSON.stringify(msg);
  if (framing === "header") {
    process.stdout.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`);
  } else {
    process.stdout.write(body + "\n");
  }
}

function reply(id, result, framing) {
  send({ jsonrpc: "2.0", id, result }, framing);
}

function fail(id, code, message, framing) {
  send({ jsonrpc: "2.0", id, error: { code, message } }, framing);
}

async function handle(raw, framing) {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return fail(null, -32700, "JSON inválido", framing);
  }
  const { id, method, params } = msg;
  const isNotification = id === undefined || id === null;

  try {
    switch (method) {
      case "initialize":
        return reply(
          id,
          {
            protocolVersion: params?.protocolVersion || "2024-11-05",
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: "agency-core", version: VERSION },
            instructions:
              "Memoria de agencia del Señor Ordóñez. Al iniciar trabajo sobre un cliente, llama agency_context. Al terminar, llama agency_log con el formato de handoff. No escribas secretos.",
          },
          framing
        );

      case "ping":
        return reply(id, {}, framing);

      case "tools/list":
        return reply(id, { tools: TOOLS }, framing);

      case "tools/call": {
        const toolName = params?.name;
        try {
          const text = await callTool(toolName, params?.arguments || {});
          return reply(id, { content: [{ type: "text", text }] }, framing);
        } catch (err) {
          return reply(
            id,
            { content: [{ type: "text", text: `Error: ${err.message}` }], isError: true },
            framing
          );
        }
      }

      case "resources/list":
        return reply(id, { resources: [] }, framing);
      case "prompts/list":
        return reply(id, { prompts: [] }, framing);

      default:
        if (isNotification) return; // initialized, cancelled, etc.
        return fail(id, -32601, `Método no soportado: ${method}`, framing);
    }
  } catch (err) {
    log("fallo interno:", err.stack || err.message);
    if (!isNotification) fail(id, -32603, err.message, framing);
  }
}

let buf = Buffer.alloc(0);

function pump() {
  for (;;) {
    let skip = 0;
    while (skip < buf.length && [10, 13, 32].includes(buf[skip])) skip++;
    if (skip) buf = buf.subarray(skip);
    if (!buf.length) return;

    const head = buf.subarray(0, Math.min(15, buf.length)).toString("latin1").toLowerCase();
    if (head.startsWith("content-length:")) {
      const sep = buf.indexOf("\r\n\r\n");
      if (sep === -1) return;
      const m = /content-length:\s*(\d+)/i.exec(buf.subarray(0, sep).toString("latin1"));
      if (!m) {
        buf = buf.subarray(sep + 4);
        continue;
      }
      const len = Number(m[1]);
      if (buf.length < sep + 4 + len) return;
      const body = buf.subarray(sep + 4, sep + 4 + len).toString("utf8");
      buf = buf.subarray(sep + 4 + len);
      handle(body, "header");
      continue;
    }

    const nl = buf.indexOf(10);
    if (nl === -1) return;
    const line = buf.subarray(0, nl).toString("utf8").trim();
    buf = buf.subarray(nl + 1);
    if (line) handle(line, "line");
  }
}

process.stdin.on("data", (chunk) => {
  buf = Buffer.concat([buf, chunk]);
  pump();
});

process.stdin.on("end", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));

log(`listo · core=${CORE} · node=${process.version}`);
