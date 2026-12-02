#!/usr/bin/env node
// status-server.mjs — bus de estado de la oficina virtual. Cero dependencias.
//
//   POST /activity {"department":"diseno-3d","agent":"motion-vfx-master","state":"working","text":"..."}
//   POST /emit     {"engine":"flow-web","text":"Renderizando Escena 03…","scene":"03"}   (alias media)
//   GET  /events            SSE (EventSource)
//   WS   /ws                WebSocket (handshake y frames implementados a mano)
//   GET  /state        último estado por departamento y cola reciente
//   GET  /worklog      última entrada de worklog por departamento (clientes/*)
//   GET  /tasks        todas las entradas de todos los clientes (la lista de tareas)
//   GET  /health
//
// Un solo proceso, un solo puerto. Si el panel 3D no está abierto, no pasa nada: los eventos se
// guardan como último estado y se entregan al conectar.

import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CORE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CLIENTS = path.join(CORE, "clients");

const PORT = Number(process.env.OFFICE_PORT || 8787);
const ENGINES = new Set(["fish-audio", "flow-web", "higgsfield", "heygen", "idle"]);
let last = { engine: "idle", text: "", scene: null, at: Date.now() };
const STATES = new Set(["queued", "working", "done", "blocked", "idle"]);
const byDept = new Map();     // slug -> { agent, state, text, at }
const recent = [];            // cola de los últimos 200 eventos
let sitManifestAt = 0;        // última vez que se regeneró el manifiesto "-sit"

// Un estado terminal no puede quedarse colgado en la planta para siempre:
// "done" caduca a "idle" si no llega nada más. Sin esto, una sala terminada
// sigue encendida hasta que otro trabajo la toque.
const DONE_TTL_MS = Number(process.env.OFFICE_DONE_TTL_MS || 90_000);

function expireDone() {
  const now = Date.now();
  for (const [slug, ev] of byDept) {
    if (ev.state === "done" && now - ev.at > DONE_TTL_MS) {
      byDept.set(slug, { ...ev, state: "idle", text: `${ev.text || ""}`.split(" · ")[0] || "inactivo" });
    }
  }
}

const sse = new Set();
const sockets = new Set();

/* ------------------------------------------------------------- WebSocket */
function wsAccept(key) {
  return crypto.createHash("sha1").update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
}

function wsFrame(str) {
  const payload = Buffer.from(str, "utf8");
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.from([0x81, len]);
  } else if (len < 65536) {
    header = Buffer.from([0x81, 126, len >> 8, len & 0xff]);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81; header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function broadcast(event) {
  const data = JSON.stringify(event);
  for (const res of sse) { try { res.write(`data: ${data}\n\n`); } catch { sse.delete(res); } }
  const frame = wsFrame(data);
  for (const s of sockets) { try { s.write(frame); } catch { sockets.delete(s); } }
}

/* ------------------------------------------------------------------ HTTP */
/* Normalización de departamento: el bus acepta el slug ("animacion-motion"),
   el nombre ("Animación y Motion") o el corto ("Motion") y lo deja siempre en
   slug. Sin esto, una sala que publique su nombre no coincide con ninguna sala
   de la planta y se queda sin ficha. */
const DEPT_ALIAS = new Map();
function loadDeptAliases() {
  try {
    const file = path.join(CORE, "office", "data", "departments.json");
    for (const d of JSON.parse(fs.readFileSync(file, "utf8")).departments || []) {
      DEPT_ALIAS.set(String(d.slug).toLowerCase(), d.slug);
      if (d.name) DEPT_ALIAS.set(String(d.name).toLowerCase(), d.slug);
      if (d.short) DEPT_ALIAS.set(String(d.short).toLowerCase(), d.slug);
    }
  } catch { /* sin catálogo: se usa la clave tal cual */ }
}
loadDeptAliases();

function normDept(dept) {
  const raw = String(dept || "").trim();
  if (!raw) return raw;
  return DEPT_ALIAS.get(raw.toLowerCase()) || raw;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST,GET,OPTIONS" });
    return res.end();
  }

  if (url.pathname === "/state") {
    expireDone();
    res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
    return res.end(JSON.stringify({ departments: Object.fromEntries(byDept), recent, last }));
  }

  if (url.pathname === "/worklog") {
    const last = {};
    try {
      for (const e of fs.readdirSync(CLIENTS, { withFileTypes: true })) {
        if (!e.isDirectory() || e.name.startsWith("_")) continue;
        const f = path.join(CLIENTS, e.name, "worklog.json");
        if (!fs.existsSync(f)) continue;
        let list = [];
        try { list = JSON.parse(fs.readFileSync(f, "utf8")); } catch { continue; }
        for (const w of list) {
          const cur = last[w.department];
          if (!cur || new Date(w.at) > new Date(cur.at)) last[normDept(w.department)] = { ...w, department: normDept(w.department), client: e.name };
        }
      }
    } catch { /* sin clientes */ }
    res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
    return res.end(JSON.stringify({ departments: last }));
  }

  // Todas las entradas de todos los clientes: la lista de tareas de la oficina.
  if (url.pathname === "/tasks") {
    const limit = Number(url.searchParams.get("limit") || 200);
    const client = url.searchParams.get("client") || null;
    const dept = url.searchParams.get("dept") || null;
    const all = [];
    try {
      for (const e of fs.readdirSync(CLIENTS, { withFileTypes: true })) {
        if (!e.isDirectory() || e.name.startsWith("_")) continue;
        if (client && e.name !== client) continue;
        const f = path.join(CLIENTS, e.name, "worklog.json");
        if (!fs.existsSync(f)) continue;
        let list = [];
        try { list = JSON.parse(fs.readFileSync(f, "utf8")); } catch { continue; }
        for (const w of list) {
          if (dept && w.department !== dept) continue;
          all.push({ ...w, department: normDept(w.department), client: w.client || e.name });
        }
      }
    } catch { /* sin clientes */ }
    all.sort((a, b) => new Date(b.at) - new Date(a.at));
    res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
    return res.end(JSON.stringify({ tasks: all.slice(0, limit), total: all.length }));
  }

  // Asignar una tarea desde la oficina: se guarda en el worklog del cliente y se
  // difunde por el bus para que la sala correspondiente se encienda.
  if (url.pathname === "/task" && req.method === "POST") {
    let body = "";
    req.on("data", (d) => { body += d; if (body.length > 1e6) req.destroy(); });
    req.on("end", () => {
      let p = {};
      try { p = JSON.parse(body || "{}"); } catch { /* cuerpo inválido */ }
      const client = String(p.client || "inbox").replace(/[^a-z0-9_-]/gi, "") || "inbox";
      const department = normDept(p.department || "desarrollo-software");
      const action = String(p.action || "").slice(0, 200);
      const agent = String(p.agent || "jarvis-code").slice(0, 60);
      if (!action) {
        res.writeHead(400, { "content-type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "falta action" }));
      }
      const dir = path.join(CLIENTS, client);
      const file = path.join(dir, "worklog.json");
      let list = [];
      try { fs.mkdirSync(dir, { recursive: true }); } catch { /* ya existe */ }
      try { if (fs.existsSync(file)) list = JSON.parse(fs.readFileSync(file, "utf8")); } catch { list = []; }
      const entry = {
        at: new Date().toISOString(), client, project: String(p.project || "").slice(0, 120),
        department, agent, action, artifact: String(p.artifact || "").slice(0, 300),
        status: ["working", "done", "blocked", "queued"].includes(p.status) ? p.status : "working",
        cost: "", irreversible: false,
      };
      list.push(entry);
      try { fs.writeFileSync(file, JSON.stringify(list, null, 2)); } catch { /* disco */ }
      const ev = { kind: "activity", department, agent, state: entry.status, text: action, task: entry.project, client };
      byDept.set(department, { agent, state: entry.status, text: action, at: Date.now() });
      recent.push(ev); if (recent.length > 200) recent.shift();
      broadcast(ev);
      res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
      return res.end(JSON.stringify({ ok: true, entry }));
    });
    return;
  }

  if (url.pathname === "/health") {
    res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
    return res.end(JSON.stringify({ ok: true, clients: sse.size + sockets.size, last }));
  }

  /* Los sprites "-sit" llegan progresivamente: el panel pregunta por el
     manifiesto y el bus lo regenera si hace más de un minuto. Así el Señor
     añade un asset y la oficina lo reconoce sin tocar código. */
  if (url.pathname === "/sit-assets") {
    const gen = path.join(CORE, "office", "tools", "gen-sit-manifest.py");
    const manifest = path.join(CORE, "office", "assets", "agents-office", "characters-hires", "sit-manifest.json");
    const now = Date.now();
    if (now - sitManifestAt > 60_000) {
      sitManifestAt = now;
      try {
        execFileSync("python3", [gen], { stdio: "ignore", timeout: 20_000 });
      } catch { /* sin python: se sirve el manifiesto viejo */ }
    }
    try {
      const body = fs.readFileSync(manifest, "utf8");
      res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
      return res.end(body);
    } catch {
      res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
      return res.end("{}");
    }
  }

  if (url.pathname === "/events") {
    res.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      connection: "keep-alive",
      "access-control-allow-origin": "*",
    });
    res.write(`data: ${JSON.stringify(last)}\n\n`);
    sse.add(res);
    req.on("close", () => sse.delete(res));
    return;
  }

  if (url.pathname === "/activity" && req.method === "POST") {
    let body = "";
    req.on("data", (c) => { if (body.length < 8192) body += c; });
    req.on("end", () => {
      let p;
      try { p = JSON.parse(body || "{}"); } catch { p = null; }
      if (!p || !p.department || !STATES.has(String(p.state))) {
        res.writeHead(400, { "content-type": "application/json", "access-control-allow-origin": "*" });
        return res.end(JSON.stringify({ ok: false, error: `se requiere department y state ∈ ${[...STATES].join(", ")}` }));
      }
      const ev = {
        kind: "activity",
        department: normDept(p.department).slice(0, 64),
        agent: String(p.agent || "").slice(0, 64),
        state: String(p.state),
        text: String(p.text || "").slice(0, 200),
        task: p.task ? String(p.task).slice(0, 120) : null,
        client: p.client ? String(p.client).slice(0, 32) : null,
        at: Date.now(),
      };
      byDept.set(ev.department, ev);
      recent.push(ev);
      if (recent.length > 200) recent.shift();
      broadcast(ev);
      res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
      res.end(JSON.stringify({ ok: true, event: ev }));
    });
    return;
  }

  if (url.pathname === "/emit" && req.method === "POST") {
    let body = "";
    req.on("data", (c) => { if (body.length < 8192) body += c; });
    req.on("end", () => {
      let payload;
      try { payload = JSON.parse(body || "{}"); } catch { payload = null; }
      if (!payload || !ENGINES.has(payload.engine)) {
        res.writeHead(400, { "content-type": "application/json", "access-control-allow-origin": "*" });
        return res.end(JSON.stringify({ ok: false, error: `engine inválido; use ${[...ENGINES].join(", ")}` }));
      }
      last = {
        engine: payload.engine,
        text: String(payload.text || "").slice(0, 160),
        scene: payload.scene ? String(payload.scene).slice(0, 12) : null,
        at: Date.now(),
      };
      broadcast(last);
      res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
      res.end(JSON.stringify({ ok: true, last }));
    });
    return;
  }

  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ ok: false, error: "ruta desconocida" }));
});

server.on("upgrade", (req, socket) => {
  if (!req.url.startsWith("/ws")) { socket.destroy(); return; }
  const key = req.headers["sec-websocket-key"];
  if (!key) { socket.destroy(); return; }
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
    "Upgrade: websocket\r\n" +
    "Connection: Upgrade\r\n" +
    `Sec-WebSocket-Accept: ${wsAccept(key)}\r\n\r\n`
  );
  sockets.add(socket);
  socket.write(wsFrame(JSON.stringify(last)));
  socket.on("data", (buf) => {
    // Sólo se atiende close (0x8) y ping (0x9); el panel no envía órdenes.
    const op = buf[0] & 0x0f;
    if (op === 0x8) { sockets.delete(socket); socket.end(); }
    if (op === 0x9) socket.write(Buffer.from([0x8a, 0x00]));
  });
  socket.on("close", () => sockets.delete(socket));
  socket.on("error", () => sockets.delete(socket));
});

server.listen(PORT, () => {
  console.log(`[office] bus de estado en http://localhost:${PORT}`);
  console.log(`[office] POST /emit · GET /events (SSE) · WS /ws · GET /health`);
  // Barrido periódico: mantiene la planta honesta (done → idle) aunque nadie pregunte.
  setInterval(expireDone, 15_000).unref?.();
});
