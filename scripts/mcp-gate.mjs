#!/usr/bin/env node
/**
 * mcp-gate.mjs — la puerta de carga diferida de la agencia.
 *
 *   agency mcp status                 auditoría: qué hay en cada cliente y qué está diferido
 *   agency mcp defer <servidor>       difiere un servidor (deja de cargarse)
 *   agency mcp restore <servidor>     lo devuelve
 *   agency mcp weigh --cliente <id>   mide cuántas herramientas expone cada servidor
 *
 * `status` NO conecta con ningún servidor: sólo lee archivos. Es la única forma
 * segura de averiguar qué hay, porque `claude mcp list` arranca y verifica todo.
 *
 * `weigh` sí conecta (una vez, para pedir la lista de herramientas y contarla):
 * es una auditoría explícita, nunca automática.
 *
 * El vault guarda el TEXTO ORIGINAL de cada entrada diferida, verbatim. Al
 * restaurar se reinyecta ese texto tal cual: el fichero vuelve a ser byte a
 * byte el que era, con sus comentarios y sin claves inventadas.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  readJsonFile,
  writeAtomic,
  backupFile,
  replaceJsonEntry,
  removeJsonEntry,
  insertJsonEntry,
  insertJsonEntryAfter,
  jsonEntryRange,
  prevSiblingKey,
  rootContainer,
  indentOf,
  stripJsonc,
  tomlSection,
  tomlSetKey,
} from "./lib/fsx.mjs";

const CORE =
  process.env.AI_AGENCY_CORE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME = os.homedir();

/* ── destinos ───────────────────────────────────────────────────────────────
   Cada cliente guarda sus MCP en un archivo distinto. Codex usa TOML; el
   resto, JSON (uno de ellos con extensión .jsonc). */
const CLIENTS = [
  {
    id: "opencode",
    label: "OpenCode",
    file: path.join(HOME, ".config", "opencode", "opencode.jsonc"),
    kind: "json",
    defers: "enabled",
    path: ["mcp", "servers"],
    note: "difiere nativo (catálogo parcial + search en Code Mode): el esquema no se paga hasta usarlo",
  },
  {
    id: "claude",
    label: "Claude Code",
    file: path.join(HOME, ".claude.json"),
    kind: "json",
    defers: "remove",
    path: ["mcpServers"],
    note: "difiere nativo (ToolSearch): el esquema no se paga hasta usarlo. NO acepta 'disabled' por servidor: aquí el diferido RETIRA la entrada",
  },
  {
    id: "codex",
    label: "Codex",
    file: path.join(HOME, ".codex", "config.toml"),
    kind: "toml",
    defers: "enabled",
    note: "difiere nativo por HERRAMIENTA (tool_search/BM25): sólo viajan el nombre del namespace y una línea. 'enabled = false' sólo sirve para que el servidor no arranque",
  },
  {
    id: "gemini",
    label: "Antigravity",
    file: path.join(HOME, ".gemini", "settings.json"),
    kind: "json",
    defers: "excluded",
    path: ["mcpServers"],
    note: "difiere con \"mcp\": {\"excluded\": [...]}: Gemini RECHAZA la clave 'enabled' por entrada",
  },
  {
    id: "antigravity",
    label: "Antigravity (app)",
    file: path.join(HOME, ".gemini", "antigravity", "mcp_config.json"),
    kind: "json",
    defers: "excluded",
    path: ["mcpServers"],
    note: "difiere con \"mcp\": {\"excluded\": [...]}: Gemini RECHAZA la clave 'enabled' por entrada",
  },
];

/* Servidores que NO se tocan nunca: son infraestructura del agente, no
   herramientas que se carguen a demanda. Diferir context-mode apagaría su MCP
   y dejaría sus hooks corriendo a ciegas (mitad vivo, mitad muerto). */
const PROTEGIDOS = new Set(["context-mode"]);

/* El vault guarda lo que se retira o se desactiva, con el texto original.
   Vive en el core de la agencia: es la agencia quien posee las definiciones. */
const VAULT = process.env.MGA_VAULT || path.join(CORE, "state", "mcp-vault.json");

function readVault() {
  if (!fs.existsSync(VAULT)) return {};
  try {
    return JSON.parse(fs.readFileSync(VAULT, "utf8"));
  } catch (e) {
    // Un vault corrupto NO es "no hay nada diferido": es "no se sabe qué hay
    // diferido". Tratarlo como vacío hacía que status no mostrara nada y que
    // restore fuera imposible.
    console.error(`✗ el vault está corrupto (${e.message}): ${VAULT}`);
    console.error("  La definición de lo que esté diferido sólo está en las copias .bak de state/.");
    console.error("  Repáralo o restáuralo desde state/mcp-vault.json.bak.* antes de seguir.");
    process.exit(1);
  }
}

/* Escritura del vault con bloqueo transaccional: el ciclo leer→modificar→
   escribir va DENTRO del lock, o dos procesos simultáneos se pisan (medido:
   2 de 60 repeticiones con pérdida real de definición).
   El lock lleva el PID y se considera caduco si ese proceso ya no existe o
   si envejeció: un lock huérfano no puede dejar la puerta inservible. */
function acquireLock() {
  const lock = VAULT + ".lock";
  fs.mkdirSync(path.dirname(VAULT), { recursive: true });
  for (let i = 0; i < 100; i++) {
    try {
      const fd = fs.openSync(lock, "wx");
      fs.writeSync(fd, String(process.pid));
      fs.closeSync(fd);
      return lock;
    } catch {
      // ¿es un lock caduco?
      try {
        const st = fs.statSync(lock);
        const raw = fs.readFileSync(lock, "utf8").trim();
        const pid = Number(raw);
        let vivo = false;
        if (raw && Number.isInteger(pid) && pid > 0 && pid !== process.pid) {
          try { process.kill(pid, 0); vivo = true; } catch { vivo = false; }
        }
        // Sólo es caduco si su dueño no existe Y envejeció. El umbral es
        // corto (2 s) para un lock sin PID: si no, un lock huérfano
        // dejaría la puerta inservible. Con 2 s no se roba el lock de otro
        // proceso (que tiene PID vivo) ni se pisa la ventana de creación.
        const viejo = Date.now() - st.mtimeMs > 2000;
        if (!vivo && viejo) {
          fs.unlinkSync(lock);
          continue;
        }
      } catch { /* ya no está */ }
      spawnSync("sleep", ["0.05"]);
    }
  }
  throw new Error("no se pudo bloquear el vault");
}

function releaseLock(lock) {
  try { fs.unlinkSync(lock); } catch { /* ya no está */ }
}

function writeVault(v) {
  fs.mkdirSync(path.dirname(VAULT), { recursive: true });
  if (fs.existsSync(VAULT)) backupFile(VAULT);
  writeAtomic(VAULT, JSON.stringify(v, null, 2) + "\n");
}

/* Todo cambio del vault pasa por aquí: se bloquea, se lee, se calcula, se
   escribe y se desbloquea. `plan` dice qué hacer:
     vaultSet  { key, value }  registro a guardar
     vaultDel  [key, ...]      registros a borrar
     file      { path, content }  fichero a escribir
     vaultFirst: true|false   en qué orden (defer: vault antes que fichero,
                              para no perder la definición si se corta) */
function commit(plan) {
  let lock;
  try {
    lock = acquireLock();
  } catch (e) {
    return { ok: false, msg: `no se pudo bloquear el vault: ${e.message}` };
  }
  try {
    const vault = readVault();
    // Leer y calcular DENTRO del lock: si se lee antes, la edición que el
    // usuario haga mientras tanto se pierde (y el vault y el fichero acaban
    // contradiciéndose).
    const src =
      plan.file && fs.existsSync(plan.file.path)
        ? fs.readFileSync(plan.file.path, "utf8")
        : "";
    const vops = plan.vault ? plan.vault(src, vault) : null;
    let content = null;
    if (plan.file) {
      const r = plan.file.compute(src);
      if (r && typeof r === "object" && "error" in r) {
        return { ok: false, msg: r.error };
      }
      if (r && typeof r === "object" && r.skip) {
        // Nada que escribir en el fichero: sólo se ajusta el vault.
        if (vops) {
          if (vops.set) vault[vops.set.key] = vops.set.value;
          for (const k of vops.del || []) delete vault[k];
          writeVault(vault);
        }
        return { ok: true, skip: true };
      }
      content = typeof r === "string" ? r : r && r.content;
    }
    const applyVault = () => {
      if (!vops) return;
      if (vops.set) vault[vops.set.key] = vops.set.value;
      for (const k of vops.del || []) delete vault[k];
      writeVault(vault);
    };
    const applyFile = () => {
      if (!plan.file) return;
      backupFile(plan.file.path);
      writeAtomic(plan.file.path, content);
    };
    if (plan.vaultFirst) { applyVault(); applyFile(); }
    else { applyFile(); applyVault(); }
    return { ok: true };
  } catch (e) {
    return { ok: false, msg: `fallo al escribir: ${e.message}` };
  } finally {
    releaseLock(lock);
  }
}

/* El registro de servidores que administra la agencia: lo produce install-mcp. */
function managedServers() {
  const r = spawnSync("node", [path.join(CORE, "scripts", "install-mcp.mjs"), "--list"], {
    encoding: "utf8",
  });
  if (r.status !== 0) return [];
  try {
    return JSON.parse(r.stdout);
  } catch {
    return [];
  }
}

/* ── lectura del estado ──────────────────────────────────────────────────── */
function jsonBag(f) {
  if (!fs.existsSync(f)) return {};
  try {
    const d = readJsonFile(f);
    return d.mcpServers || (d.mcp && d.mcp.servers) || {};
  } catch {
    return {};
  }
}

function clientState(c) {
  if (!fs.existsSync(c.file)) return { exists: false, servers: {} };
  if (c.kind === "toml") {
    const src = fs.readFileSync(c.file, "utf8");
    const servers = {};
    const re = /^\[mcp_servers\.([^\]]+)\][ \t]*(#.*)?\r?\n([\s\S]*?)(?=^\[|(?![\s\S]))/gm;
    let m;
    while ((m = re.exec(src))) {
      const name = m[1];
      if (name.includes(".")) continue;
      const en = m[3].match(/^\s*enabled\s*=\s*(true|false)/m);
      servers[name] = en && en[1] === "false" ? "diferido" : "cargando";
    }
    return { exists: true, servers };
  }
  const bag = jsonBag(c.file);
  const servers = {};
  const excluded = excludedList(c.file);
  for (const [k, v] of Object.entries(bag)) {
    if (excluded.includes(k)) { servers[k] = "diferido (excluded)"; continue; }
    const off = v && (v.enabled === false || v.disabled === true);
    servers[k] = off ? "diferido" : "cargando";
  }
  return { exists: true, servers };
}

/* Gemini CLI (Antigravity) NO admite una clave "enabled" por servidor: el
   validador rechaza el fichero entero ("Unrecognized key(s) in object:
   'enabled'") y se quedan sin MCP TODOS los servidores. Su mecanismo válido
   es una lista: settings.json -> "mcp": { "excluded": ["nombre", ...] }. */
function excludedList(f) {
  if (!fs.existsSync(f)) return [];
  try {
    const d = readJsonFile(f);
    const m = d.mcp || d.settings?.mcp;
    return Array.isArray(m && m.excluded) ? m.excluded : [];
  } catch {
    return [];
  }
}

/* Estos ficheros son pequeños y los escribe la máquina: se editan enteros.
   (En ~/.claude.json, de 224 KB, NO: ahí va la edición quirúrgica.) */
function setExcludedState(c, name, deferred) {
  if (!fs.existsSync(c.file)) return { ok: false, msg: "no existe el archivo" };
  let d;
  try { d = readJsonFile(c.file); } catch { return { ok: false, msg: "JSON inválido" }; }
  d.mcp = d.mcp || {};
  const list = Array.isArray(d.mcp.excluded) ? d.mcp.excluded : [];
  const has = list.includes(name);
  if (deferred) {
    if (has) return { ok: true, msg: "ya diferido (excluded)" };
    list.push(name);
    d.mcp.excluded = list;
    backupFile(c.file);
    writeAtomic(c.file, JSON.stringify(d, null, 2) + "\n");
    return { ok: true, msg: "diferido (mcp.excluded)" };
  }
  if (!has) return { ok: true, msg: "ya estaba restaurado" };
  d.mcp.excluded = list.filter((x) => x !== name);
  backupFile(c.file);
  writeAtomic(c.file, JSON.stringify(d, null, 2) + "\n");
  return { ok: true, msg: "restaurado (quitado de mcp.excluded)" };
}

/* ── operaciones ────────────────────────────────────────────────────────────
   El vault guarda el texto ORIGINAL de la entrada. Así el restore devuelve el
   fichero byte a byte como estaba, sin inventar claves ("enabled": true) ni
   perder comentarios dentro de la entrada. */

/* Texto de la entrada tal cual está en el fichero, incluida su llave. */
function entryText(src, name, path) {
  const rng = jsonEntryRange(src, name, path);
  if (!rng) return null;
  return {
    full: src.slice(rng.keyStart, rng.close + 1),
    anchor: prevSiblingKey(rng.container.text, rng.keyStart - (rng.container.open + 1)),
    indent: indentOf(src, rng.keyStart),
    rng,
  };
}

/* Poner "enabled": false dentro del texto de una entrada, con la MÍNIMA
   edición posible: si la clave existe, se cambia su valor; si no, se inserta.
   Nunca se re-serializa el objeto (eso perdería comentarios). */
function textWithEnabled(entryTextStr, value) {
  const re = /("enabled"\s*:\s*)(true|false)/;
  if (re.test(entryTextStr)) return entryTextStr.replace(re, `$1${value}`);
  const open = entryTextStr.indexOf("{");
  if (open === -1) return entryTextStr;
  const rest = entryTextStr.slice(open + 1);
  const nl = rest.indexOf("\n");
  const insert = nl === -1 ? `"enabled": ${value}, ` : `\n${indentOf(entryTextStr, open + 1)}"enabled": ${value},`;
  return entryTextStr.slice(0, open + 1) + insert + rest;
}

function setJsonDeferred(c, name, deferred) {
  if (!fs.existsSync(c.file)) return { ok: false, msg: "no existe el archivo" };
  const vkey = `${c.id}:${name}`;
  const rec = readVault()[vkey];

  if (!deferred) {
    if (!rec) {
      const src = fs.readFileSync(c.file, "utf8");
      const e = entryText(src, name, c.path);
      return e
        ? { ok: true, msg: "ya estaba restaurado (no estaba en el vault)" }
        : { ok: false, msg: "no está en el vault" };
    }
    if (rec.action === "remove") {
      const r = commit({
        vault: () => ({ del: [vkey] }),
        file: {
          path: c.file,
          compute: (src) => {
            const e = entryText(src, name, c.path);
            if (e) return { skip: true };   // sigue activa: sólo se limpia el vault
            const ins = insertJsonEntryAfter(src, rec.anchor, rec.text, c.path, rec.indent);
            return ins.found ? ins.src : { error: "no se encontró el bloque de servidores" };
          },
        },
        vaultFirst: false,
      });
      if (!r.ok) return r;
      return {
        ok: true,
        msg: r.skip
          ? "ya estaba restaurado (se limpia el registro)"
          : "restaurado (texto original, byte a byte)",
      };
    }
    // action "enabled": se repone el texto original de la entrada.
    let cambiada = false;
    const r = commit({
      vault: () => ({ del: [vkey] }),
      file: {
        path: c.file,
        compute: (src) => {
          const cur = entryText(src, name, c.path);
          // H-6: si el usuario la borró a mano, no hay nada que reponer: se
          // limpia el registro y se cierra el círculo.
          if (!cur) return { skip: true };
          // El aviso compara contra el texto que puso la AGENCIA (el original
          // con enabled:false): comparar contra el original daba siempre
          // "tus cambios se han perdido" (falso positivo).
          const deLaAgencia = textWithEnabled(rec.text, false);
          cambiada = cur.full !== deLaAgencia;
          const rep = replaceJsonEntry(src, name, rec.text, c.path);
          return rep.found ? rep.src : { error: "no se pudo reponer la entrada" };
        },
      },
      vaultFirst: false,
    });
    if (!r.ok) return r;
    return {
      ok: true,
      msg: cambiada
        ? "restaurado con el texto original; TUS cambios mientras estaba diferido se han perdido (había copia .bak)"
        : "restaurado (texto original, byte a byte)",
    };
  }

  if (rec) {
    // H-3: el vault no basta. Si la entrada sigue VIVA en el fichero, el
    // estado es contradictorio y hay que reaplicar el diferido (o decir la
    // verdad); decir "ya diferido" sin hacer nada desarma la puerta.
    const srcNow = fs.readFileSync(c.file, "utf8");
    const e = entryText(srcNow, name, c.path);
    const enFichero =
      rec.action === "remove"
        ? !e
        : Boolean(e && /"enabled"\s*:\s*false/.test(e.full));
    if (enFichero) return { ok: true, msg: "ya diferido (registrado en el vault)" };
  }
  let noExiste = false;
  const r = commit({
    vault: (src) => {
      const e = entryText(src, name, c.path);
      if (!e) { noExiste = true; return null; }
      return {
        set: {
          key: vkey,
          value: {
            // El registro dice QUÉ se hizo: si se retiró la entrada o sólo se
            // apagó. Mezclarlo dejaba el restore en la rama equivocada.
            action: c.defers === "remove" ? "remove" : "enabled",
            text: e.full,
            anchor: e.anchor,
            indent: e.indent,
            client: c.id,
          },
        },
      };
    },
    file: {
      path: c.file,
      compute: (src) => {
        const e = entryText(src, name, c.path);
        if (!e) return { error: "ese servidor no está en este cliente" };
        if (c.defers === "remove") {
          const rm = removeJsonEntry(src, name, c.path);
          return rm.found ? rm.src : { error: "no se pudo localizar la entrada" };
        }
        const newText = textWithEnabled(e.full, false);
        const rep = replaceJsonEntry(src, name, newText, c.path);
        return rep.found ? rep.src : { error: "no se pudo reescribir la entrada" };
      },
    },
    vaultFirst: true,
  });
  if (!r.ok) return r;
  if (noExiste) return { ok: false, msg: "ese servidor no está en este cliente" };
  return {
    ok: true,
    msg:
      c.defers === "remove"
        ? "retirado (guardado en el vault; se devuelve con restore)"
        : "diferido",
  };
}

function setTomlDeferred(c, name, deferred) {
  if (!fs.existsSync(c.file)) return { ok: false, msg: "no existe el archivo" };
  const vkey = `${c.id}:${name}`;
  const rec = readVault()[vkey];

  if (!deferred) {
    if (!rec) {
      // SIN registro en el vault: no se toca el fichero. Podría ser un
      // 'enabled = false' que puso el USUARIO (en ~/.codex/config.toml lo tiene
      // computer-use): borrarlo le rearmaría el servidor sin que lo pidiera.
      const src = fs.readFileSync(c.file, "utf8");
      const sec = tomlSection(src, name);
      if (!sec) return { ok: false, msg: "no está en el vault" };
      return { ok: true, msg: "ya estaba restaurado (no está en el vault; no se toca el fichero)" };
    }
    const sec0 = tomlSection(fs.readFileSync(c.file, "utf8"), name);
    if (!sec0) {
      // H-6: el usuario borró la sección a mano → no hay nada que reponer;
      // se limpia el registro y el círculo cierra solo.
      commit({ vault: () => ({ del: [vkey] }) });
      return { ok: true, msg: "ya estaba restaurado (la entrada ya no estaba en el fichero)" };
    }
    const r = commit({
      vault: () => ({ del: [vkey] }),
      file: {
        path: c.file,
        compute: (src) => {
          const sec = tomlSection(src, name);
          if (!sec) return { error: "la sección ya no está en el fichero" };
          return src.slice(0, sec.start) + rec.text + src.slice(sec.end);
        },
      },
      vaultFirst: false,
    });
    if (!r.ok) return r;
    return { ok: true, msg: "restaurado (texto original, byte a byte)" };
  }

  if (rec) {
    const srcNow = fs.readFileSync(c.file, "utf8");
    const sec = tomlSection(srcNow, name);
    const enFichero = Boolean(sec && /^[ \t]*enabled[ \t]*=[ \t]*false/m.test(sec.body));
    if (enFichero) return { ok: true, msg: "ya diferido (registrado en el vault)" };
  }
  const r = commit({
    vault: (src) => {
      const sec = tomlSection(src, name);
      if (!sec) return null;
      return { set: { key: vkey, value: { action: "enabled", text: src.slice(sec.start, sec.end), client: c.id } } };
    },
    file: {
      path: c.file,
      compute: (src) => {
        const sec = tomlSection(src, name);
        if (!sec) return { error: "ese servidor no está en este cliente" };
        const en = sec.body.match(/^[ \t]*enabled[ \t]*=[ \t]*(true|false)/m);
        if (en && en[1] === "false") return { skip: true };
        const body = tomlSetKey(sec.body, "enabled", "false");
        return src.slice(0, sec.start) + `${sec.header}\n${body}` + src.slice(sec.end);
      },
    },
    vaultFirst: true,
  });
  if (!r.ok) return r;
  return { ok: true, msg: "diferido (Codex no lo arrancará)" };
}

/* ── weigh: coste real por servidor ──────────────────────────────────────── */
function tomlEntries(f) {
  const out = {};
  if (!fs.existsSync(f)) return out;
  const src = fs.readFileSync(f, "utf8");
  const re = /^\[mcp_servers\.([^\]]+)\][ \t]*(#.*)?\r?\n([\s\S]*?)(?=^\[|(?![\s\S]))/gm;
  let m;
  while ((m = re.exec(src))) {
    const name = m[1];
    const body = m[3];
    const cmd = body.match(/^\s*command\s*=\s*"([^"]+)"/m);
    const args = body.match(/^\s*args\s*=\s*\[([^\]]*)\]/m);
    const inlineEnv = body.match(/^\s*env\s*=\s*\{([^}]*)\}/m);
    if (name.endsWith(".env")) {
      const parent = name.slice(0, -4);
      if (!out[parent]) continue;
      for (const mm of body.matchAll(/([A-Za-z0-9_-]+)\s*=\s*"([^"]*)"/g)) out[parent].env[mm[1]] = mm[2];
      continue;
    }
    if (!cmd) continue;   // servidor HTTP: no se puede lanzar en local
    const env = {};
    if (inlineEnv) {
      for (const mm of inlineEnv[1].matchAll(/([A-Za-z0-9_-]+)\s*=\s*"([^"]*)"/g)) env[mm[1]] = mm[2];
    }
    out[name] = {
      command: cmd[1],
      args: args ? args[1].split(",").map((s) => s.trim().replace(/^"|"$/g, "")).filter(Boolean) : [],
      env,
    };
  }
  return out;
}

function jsonEntries(f) {
  const out = {};
  if (!fs.existsSync(f)) return out;
  let bag;
  try {
    bag = jsonBag(f);
  } catch {
    return out;
  }
  for (const [k, v] of Object.entries(bag)) {
    if (!v) continue;
    if (Array.isArray(v.command)) out[k] = { command: v.command[0], args: v.command.slice(1), env: v.env || v.environment || {} };
    else if (v.command) out[k] = { command: v.command, args: v.args || [], env: v.env || {} };
  }
  return out;
}

function clientEntries(c) {
  return c.kind === "toml" ? tomlEntries(c.file) : jsonEntries(c.file);
}

function weighOne(server) {
  const cmd = server.command;
  const args = server.args || [];
  if (!cmd) return { n: 0, err: "sin comando" };
  const input =
    JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "agency-weigh", version: "1" } },
    }) +
    "\n" +
    JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized", params: {} }) +
    "\n" +
    JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }) +
    "\n";
  const p = spawnSync(cmd, args, {
    input,
    encoding: "utf8",
    timeout: 15000,
    env: { ...process.env, ...(server.env || {}) },
  });
  const lines = (p.stdout || "").split("\n").filter((l) => l.trim().startsWith("{"));
  // La respuesta de `initialize` también menciona "tools" (en capabilities):
  // hay que quedarse con la del id=2 (tools/list).
  const line =
    lines.find((l) => /"id"\s*:\s*2\b/.test(l) && l.includes("tools")) ||
    lines.find((l) => l.includes('"result"') && l.includes('"tools"'));
  if (!line) {
    const err = (p.stderr || "").trim().split("\n").slice(-2).join(" ").slice(0, 120);
    return { n: 0, err: err || "no respondió" };
  }
  try {
    const d = JSON.parse(line);
    const t = (d.result && d.result.tools) || [];
    return { n: t.length, bytes: Buffer.byteLength(JSON.stringify(t)) };
  } catch {
    return { n: 0, err: "respuesta ilegible" };
  }
}

/* ── comandos ────────────────────────────────────────────────────────────── */
function cmdStatus(asJson) {
  const managed = managedServers().map((s) => s.name);
  const vault = readVault();
  const byClient = CLIENTS.map((c) => ({ c, st: clientState(c) }));

  if (asJson) {
    const json = { deferred: 0, clients: {} };
    for (const { c, st } of byClient) {
      const vaulted = Object.keys(vault)
        .filter((k) => k.startsWith(`${c.id}:`))
        .map((k) => k.slice(c.id.length + 1));
      const names = Array.from(new Set([...Object.keys(st.servers), ...vaulted])).sort();
      const servers = {};
      for (const n of names) {
        const inVault = vaulted.includes(n);
        const raw = st.servers[n];
        const contradictorio = inVault && raw === "cargando";
        const deferred = !contradictorio && (inVault || raw === "diferido" || raw === "diferido (excluded)");
        servers[n] = contradictorio
          ? "INCONSISTENTE (en el vault y activo en el fichero)"
          : inVault
            ? "diferido (vault)"
            : raw === "diferido (excluded)"
              ? "diferido (excluded)"
              : deferred
                ? "diferido"
                : "cargando";
        if (deferred) json.deferred++;
        if (contradictorio) json.inconsistent = (json.inconsistent || 0) + 1;
      }
      json.clients[c.id] = { label: c.label, servers };
    }
    process.stdout.write(JSON.stringify(json, null, 2) + "\n");
    return;
  }

  console.log("AGENCIA · puerta de carga diferida\n");
  let nDiff = 0;
  for (const { c, st } of byClient) {
    if (!st.exists) {
      console.log(`  ${c.label.padEnd(20)} (sin archivo)`);
      continue;
    }
    const vaulted = Object.keys(vault)
      .filter((k) => k.startsWith(`${c.id}:`))
      .map((k) => k.slice(c.id.length + 1));
    const names = Array.from(new Set([...Object.keys(st.servers), ...vaulted])).sort();
    const lines = [];
    for (const n of names) {
      const inVault = vaulted.includes(n);
      const raw = st.servers[n];
      // El estado del FICHERO manda. Si el vault dice "diferido" pero la
      // entrada está activa, hay contradicción y hay que decirlo: antes se
      // mostraba "diferido (vault)" y el contador del doctor iba mal.
      const tag =
        inVault && raw === "cargando"
          ? "INCONSISTENTE (en el vault y activo en el fichero)"
          : inVault
            ? "diferido (vault)"
            : raw === "diferido (excluded)"
              ? "diferido (excluded)"
              : raw === "diferido"
                ? "diferido (servidor parado)"
                : "cargando";
      if (tag !== "cargando") nDiff++;
      const own = PROTEGIDOS.has(n) ? " (infraestructura: no diferible)" : managed.includes(n) ? " (agencia)" : "";
      lines.push(`      ${n.padEnd(26)} ${tag}${own}`);
    }
    const loading = lines.filter((l) => l.includes("cargando")).length;
    console.log(`  ${c.label.padEnd(20)} ${loading} cargando · ${lines.length - loading} diferidos`);
    for (const l of lines) console.log(l);
    console.log(`      ↳ ${c.note}`);
  }
  console.log(`\n  ${nDiff} servidor(es) diferido(s) en total.`);
  console.log("  Recordatorio: el cliente sólo/<ToolSearch> difiere los ESQUEMAS; el servidor se conecta igual.");
}

function runOn(targets, name, deferred, dryRun) {
  if (deferred && PROTEGIDOS.has(name)) {
    console.error(`✗ ${name} es infraestructura de contexto: no se difiere.`);
    console.error("  Apagarlo deja sus hooks corriendo sin su MCP (estado a medias).");
    console.error("  Si hay que quitarlo, se hace con su propio instalador:");
    console.error("    context-mode setup --remove");
    return 1;
  }
  let any = false;
  let failed = false;
  for (const c of targets) {
    const st = clientState(c);
    const vault = readVault();
    const known = Boolean(st.servers[name]) || Boolean(vault[`${c.id}:${name}`]);
    if (!known && deferred) continue;
    if (!known && !deferred) continue;
    any = true;
    if (dryRun) {
      console.log(`  ${c.label.padEnd(20)} · ${deferred ? "lo diferiría" : "lo restauraría"}`);
      continue;
    }
    const r =
      c.kind === "toml"
        ? setTomlDeferred(c, name, deferred)
        : c.defers === "excluded"
          ? setExcludedState(c, name, deferred)
          : setJsonDeferred(c, name, deferred);
    if (!r.ok) failed = true;
    console.log(`  ${c.label.padEnd(20)} ${r.ok ? "✓" : "✗"} ${r.msg}`);
    if (r.ok && c.kind === "toml" && !deferred) {
      console.log(`      ↳ en Codex el servidor no arrancará hasta la PRÓXIMA sesión`);
    }
    if (r.ok && c.defers === "remove" && deferred) {
      console.log(`      ↳ en Claude Code la entrada se RETIRA del fichero (queda en el vault)`);
    }
  }
  if (!any) {
    console.error(`✗ ${name} no está en ${targets.length === 1 ? targets[0].label : "ningún cliente"}`);
    return 1;
  }
  return failed ? 1 : 0;
}

function cmdDefer(name, clientFilter, dryRun, todos) {
  const targets = clientFilter ? CLIENTS.filter((c) => c.id === clientFilter) : CLIENTS;
  if (!targets.length) {
    console.error(`✗ cliente desconocido: ${clientFilter}`);
    process.exit(1);
  }
  // Sin --cliente y sin --todos NO se toca nada: se muestra qué haría.
  // Un 'agency mcp defer rea' a secas mutaba las cinco configuraciones.
  if (!clientFilter && !todos) {
    console.log(`SIMULACIÓN · agency mcp defer ${name} (no se escribe nada)\n`);
    for (const c of targets) {
      const st = clientState(c);
      const known = Boolean(st.servers[name]) || Boolean(readVault()[`${c.id}:${name}`]);
      console.log(`  ${c.label.padEnd(20)} ${known ? "lo diferiría" : "no lo tiene"}`);
    }
    const alguno = targets.some((c) => {
      const st = clientState(c);
      return Boolean(st.servers[name]) || Boolean(readVault()[`${c.id}:${name}`]);
    });
    console.log(`\n  Para ejecutarlo: --cliente <id>  (o --todos para los cinco)`);
    if (!alguno) {
      console.error(`✗ ${name} no está en ningún cliente`);
      process.exit(1);
    }
    process.exit(0);
  }
  if (todos && !clientFilter) {
    console.log("  ⚠ sin --cliente: se toca TODOS los clientes\n");
  }
  process.exit(runOn(targets, name, true, dryRun));
}

function cmdRestore(name, clientFilter, dryRun) {
  const targets = clientFilter ? CLIENTS.filter((c) => c.id === clientFilter) : CLIENTS;
  if (!targets.length) {
    console.error(`✗ cliente desconocido: ${clientFilter}`);
    process.exit(1);
  }
  if (!clientFilter) {
    console.log(`SIMULACIÓN · agency mcp restore ${name} (no se escribe nada)\n`);
    for (const c of targets) {
      const st = clientState(c);
      const known = Boolean(st.servers[name]) || Boolean(readVault()[`${c.id}:${name}`]);
      console.log(`  ${c.label.padEnd(20)} ${known ? "lo restauraría" : "no lo tiene diferido"}`);
    }
    console.log(`\n  Para ejecutarlo: --cliente <id>`);
    process.exit(0);
  }
  process.exit(runOn(targets, name, false, dryRun));
}

async function cmdWeigh(clientFilter) {
  let servers = [];
  if (clientFilter) {
    const targets = CLIENTS.filter((c) => c.id === clientFilter);
    if (!targets.length) {
      console.error(`✗ cliente desconocido: ${clientFilter}`);
      process.exit(1);
    }
    for (const c of targets) {
      for (const [name, s] of Object.entries(clientEntries(c))) servers.push({ ...s, name, __client: c.label });
    }
  } else {
    console.error("  weigh sin --cliente arrancaría los servidores de la agencia: eso es justo lo que la política evita.");
    console.error("  uso: agency mcp weigh --cliente codex|opencode|claude|gemini|antigravity");
    process.exit(1);
  }
  if (!servers.length) {
    console.error("  no hay servidores stdio que medir en ese cliente");
    process.exit(1);
  }
  console.log("AGENCIA · peso real por servidor (conecta una vez para contar herramientas)\n");
  let total = 0;
  let bytes = 0;
  for (const s of servers) {
    const r = weighOne(s);
    total += r.n;
    bytes += r.bytes || 0;
    const who = s.__client ? ` [${s.__client}]` : "";
    const kb = r.bytes ? `${(r.bytes / 1024).toFixed(1).padStart(7)} KB` : "          —";
    console.log(`  ${(s.name + who).padEnd(34)} ${String(r.n).padStart(4)} herram.  ${kb}${r.err ? "  (" + r.err + ")" : ""}`);
  }
  console.log(`\n  ${total} herramientas · ${(bytes / 1024).toFixed(1)} KB de esquema ≈ ${Math.round(bytes / 3.5)} tokens por turno`);
  console.log("  En Codex eso son esquemas RESIDENTES en cada turno: por eso conviene diferirlos.");
}

/* ── main ────────────────────────────────────────────────────────────────── */
const [, , cmd, ...rest] = process.argv;
const flags = {};
const positional = [];
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (a.startsWith("--")) {
    const [k, inline] = a.replace(/^--/, "").split("=");
    if (inline !== undefined) flags[k] = inline;
    else if (rest[i + 1] !== undefined && !rest[i + 1].startsWith("--")) flags[k] = rest[++i];
    else flags[k] = true;
  } else positional.push(a);
}

switch (cmd) {
  case "status":
    cmdStatus(Boolean(flags.json));
    break;
  case "defer":
    if (!positional[0]) {
      console.error("uso: agency mcp defer <servidor> [--cliente <id>]");
      process.exit(1);
    }
    cmdDefer(positional[0], flags.cliente, Boolean(flags["dry-run"]), Boolean(flags.todos));
    break;
  case "restore":
    if (!positional[0]) {
      console.error("uso: agency mcp restore <servidor> [--cliente <id>]");
      process.exit(1);
    }
    cmdRestore(positional[0], flags.cliente, Boolean(flags["dry-run"]));
    break;
  case "weigh":
    await cmdWeigh(flags.cliente);
    break;
  default:
    console.log(`agencia · puerta de carga diferida

  agency mcp status                 auditoría (no conecta con nada)
  agency mcp defer <servidor>       difiere un servidor
  agency mcp restore <servidor>     lo devuelve
  agency mcp weigh --cliente <id>   mide cuántas herramientas expone cada uno

  --cliente <id>  opencode | claude | codex | gemini | antigravity
  --dry-run       muestra qué haría, sin escribir
  --todos         aplica a los cinco clientes (sin --cliente es simulación)`);
    process.exit(cmd && cmd !== "--help" && cmd !== "-h" && cmd !== "help" ? 1 : 0);
}
