#!/usr/bin/env node
/**
 * install-mcp.mjs — registra los servidores MCP de la agencia en los cinco
 * destinos: OpenCode, Claude Code, Codex, Antigravity y Antigravity (app).
 *
 * Idempotente: si ya está y coincide, no toca nada. Antes de escribir deja
 * copia con marca de tiempo (y rotación). Un cliente mal configurado es peor
 * que un cliente sin servidor.
 *
 * Al actualizar una entrada se MERGEA: se conservan las claves que el usuario
 * haya añadido (MI_TOKEN, timeout, customFlag…) y sólo se tocan las de la
 * agencia. Un install NUNCA borra el estado diferido.
 *
 *   node scripts/install-mcp.mjs            instala
 *   node scripts/install-mcp.mjs --check    informa sin tocar
 *   node scripts/install-mcp.mjs --remove   desinstala
 *   node scripts/install-mcp.mjs --list     vuelca el registro en JSON
 */
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import {
  readJsonFile,
  writeAtomic,
  backupFile,
  replaceJsonEntry,
  removeJsonEntry,
  insertJsonEntry,
  ensureContainer,
  withVaultLock,
  jsonEntryRange,
  indentOf,
  stripJsonc,
  tomlSection,
  tomlSetKey,
} from "./lib/fsx.mjs";

const CORE =
  process.env.AI_AGENCY_CORE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SERVER = path.join(CORE, "mcp-memory-server", "server.mjs");
const HOME = os.homedir();
const nodeBin = fs.existsSync("/opt/homebrew/bin/node") ? "/opt/homebrew/bin/node" : process.execPath;

/* ── los servidores ──────────────────────────────────────────────────────────
   blender-mcp: el oficial de Blender (blender.org). Habla por un socket TCP con
   el add-on ya instalado en Blender 5.2, así que sirve para trabajar con la
   aplicación abierta. Para modelar SIN abrirla, la agencia usa las skills de
   Blender en headless (blender --background --python).
   ae-mcp: manda ExtendScript a After Effects por el panel CEP; exige el panel
   abierto y una composición cargada. */
/* BLENDER_MCP_DIR: en la máquina del autor estaba en /Users/godfilms/blender_mcp/mcp.
   Eso no viaja: se busca en los sitios habituales y, si no aparece, el servidor
   NO se registra (un cliente mal configurado es peor que un cliente sin
   servidor — ver la cabecera de este fichero). */
function findBlenderMcpDir() {
  if (process.env.BLENDER_MCP_DIR) return process.env.BLENDER_MCP_DIR;
  const candidates = [
    path.join(HOME, "blender_mcp", "mcp"),
    path.join(HOME, "blender-mcp", "mcp"),
    path.join(HOME, ".config", "blender_mcp", "mcp"),
    path.join(HOME, ".local", "share", "blender_mcp", "mcp"),
    "/opt/blender_mcp/mcp",
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}
const BLENDER_MCP_DIR = findBlenderMcpDir();
const AE_MCP_SCRIPT = path.join(HOME, ".claude", "aemcp", "index.standalone.js");

/* El Python que sirve el MCP de Blender debe tener `mcp` y `docutils`. El
   /usr/bin/python3 de macOS es el de Xcode (3.9) y no los trae: buscar el
   intérprete que sí puede importarlos, o el servidor muere al arrancar.
   El resultado se cachea: `status` lo llama en cada ejecución y no debe
   lanzar cinco procesos de Python para responder. */
const PROBE_CACHE = process.env.MGA_PROBE_CACHE || path.join(CORE, "state", "python-probe.json");

function pythonForBlender() {
  const cached = (() => {
    try {
      const c = JSON.parse(fs.readFileSync(PROBE_CACHE, "utf8"));
      if (c && c.bin && Date.now() - (c.at || 0) < 24 * 3600 * 1000) return c;
    } catch { /* sin caché */ }
    return null;
  })();
  if (cached) return { bin: cached.bin, ok: cached.ok !== false };

  const candidates = [
    process.env.BLENDER_MCP_PYTHON,
    "/opt/homebrew/bin/python3",
    "/Library/Frameworks/Python.framework/Versions/3.14/bin/python3",
    "/usr/local/bin/python3",
    "/usr/bin/python3",
  ].filter(Boolean);
  // La sonda se lanza con el entorno LIMPIO: si el shell del usuario arrastra
  // un PYTHONPATH de otro Python, el import falla y la sonda da un falso
  // negativo ("no hay ningún Python con mcp y docutils") que además se cachea
  // durante 24 h. Aquí se midió: el 3.14 del framework sí los tenía.
  const cleanEnv = { ...process.env };
  delete cleanEnv.PYTHONPATH;
  delete cleanEnv.PYTHONHOME;
  let found = null;
  for (const c of candidates) {
    try {
      const r = spawnSync(c, ["-c", "import mcp, docutils"], { stdio: "ignore", env: cleanEnv });
      if (r.status === 0) {
        found = c;
        break;
      }
    } catch { /* siguiente candidato */ }
  }
  const out = { bin: found || "/usr/bin/python3", ok: Boolean(found), at: Date.now() };
  try {
    fs.mkdirSync(path.dirname(PROBE_CACHE), { recursive: true });
    fs.writeFileSync(PROBE_CACHE, JSON.stringify(out, null, 2) + "\n");
  } catch { /* la caché es una optimización, no un requisito */ }
  return out;
}

const py = pythonForBlender();

const SERVERS = [
  {
    name: "agency-core",
    command: nodeBin,
    args: [SERVER],
    env: { AI_AGENCY_CORE: CORE },
  },
  {
    name: "blender-mcp",
    command: py.bin,
    args: ["-m", "blmcp"],
    env: { PYTHONPATH: BLENDER_MCP_DIR },
    requires: [BLENDER_MCP_DIR],
    installable: py.ok,
    warning: py.ok
      ? null
      : "no hay ningún Python con 'mcp' y 'docutils': NO se instala (esa configuración moriría al arrancar)",
  },
  {
    name: "ae-mcp",
    command: nodeBin,
    args: [AE_MCP_SCRIPT],
    env: {},
    requires: [AE_MCP_SCRIPT],
  },
];

/* ── el vault: definiciones diferidas ───────────────────────────────────────
   Si un servidor fue diferido, install NO debe volver a registrarlo: eso
   desarmaría la puerta y dejaría una copia obsoleta. */
const VAULT = process.env.MGA_VAULT || path.join(CORE, "state", "mcp-vault.json");

function readVault() {
  if (!fs.existsSync(VAULT)) return {};
  try {
    return JSON.parse(fs.readFileSync(VAULT, "utf8"));
  } catch (e) {
    // Un vault corrupto tratado como vacío hace que install RE-REGISTRE los
    // servidores que estaban diferidos: desarma la puerta en silencio.
    console.error(`✗ el vault está corrupto (${e.message}): ${VAULT}`);
    console.error("  se aborta el install; un install con el vault vacío devolvería");
    console.error("  a 'cargar' los servidores diferidos sin avisar.");
    console.error("  Repáralo o bórralo (state/mcp-vault.json) y vuelve a ejecutar.");
    process.exit(1);
  }
}
function writeVault(v) {
  fs.mkdirSync(path.dirname(VAULT), { recursive: true });
  if (fs.existsSync(VAULT)) backupFile(VAULT);
  writeAtomic(VAULT, JSON.stringify(v, null, 2) + "\n");
}

/* ── TOML ──────────────────────────────────────────────────────────────────
   Una tabla inline de TOML NO es JSON: es { CLAVE = "valor" }. Escribir
   {"CLAVE":"valor"} produce un TOML INVÁLIDO y Codex deja de leer el archivo. */
const tomlKey = (k) => (/^[A-Za-z0-9_-]+$/.test(k) ? k : JSON.stringify(k));
const tomlInline = (env) => {
  const entries = Object.entries(env || {});
  if (!entries.length) return "";
  return `{ ${entries.map(([k, v]) => `${tomlKey(k)} = ${JSON.stringify(v)}`).join(", ")} }`;
};

/* ── los cinco destinos ──────────────────────────────────────────────────── */
const FILES = {
  OpenCode: path.join(HOME, ".config", "opencode", "opencode.jsonc"),
  "Claude Code": path.join(HOME, ".claude.json"),
  Codex: path.join(HOME, ".codex", "config.toml"),
  Antigravity: path.join(HOME, ".gemini", "settings.json"),
  "Antigravity (app)": path.join(HOME, ".gemini", "antigravity", "mcp_config.json"),
};
const CLIENT_ID = {
  OpenCode: "opencode",
  "Claude Code": "claude",
  Codex: "codex",
  Antigravity: "gemini",
  "Antigravity (app)": "antigravity",
};
/* Dónde vive el bloque de servidores MCP en cada cliente. La búsqueda va
   acotada a ese contenedor: ~/.claude.json repetía "ae-mcp" fuera de él. */
const jsonPathFor = (label) => (label === "OpenCode" ? ["mcp", "servers"] : ["mcpServers"]);

/* ── edición de una entrada JSON, con fusión ────────────────────────────────
   Se conservan las claves del usuario (MI_TOKEN, timeout, customFlag…) y sólo
   se tocan las de la agencia. El env se FUSIONA: sustituirlo borraba los
   tokens propios del usuario sin avisar. */
function mergeJsonEntry(src, name, path, agency, envKey) {
  const rng = jsonEntryRange(src, name, path);
  if (!rng) return null;
  let prev = {};
  try {
    prev = JSON.parse(stripJsonc(rng.text));
  } catch (e) {
    console.error(`  ⚠ no se pudo leer la entrada "${name}": ${e.message}`);
    return null;
  }
  const merged = { ...prev, ...agency };
  if (envKey) merged[envKey] = { ...(prev[envKey] || {}), ...(agency[envKey] || {}) };
  // La base es la indentación de la LÍNEA DE LA LLAVE, no la de su interior:
  // usar la del interior sumaba dos espacios en cada install y el fichero
  // crecía sin parar.
  const base = indentOf(src, rng.keyStart);
  const text = JSON.stringify(merged, null, 2)
    .split("\n")
    .map((l, i) => (i === 0 ? l : base + l))
    .join("\n");
  return replaceJsonEntry(src, name, `"${name}": ${text}`, path);
}

/* ── OpenCode: opencode.jsonc ───────────────────────────────────────────── */
function opencode(f, s) {
  if (!fs.existsSync(f)) {
    try {
      fs.mkdirSync(path.dirname(f), { recursive: true });
      writeAtomic(f, JSON.stringify({ "$schema": "https://opencode.ai/config/schema.json", mcp: { servers: {} } }, null, 2) + "\n");
    } catch (e) { return { ok: false, msg: `no se pudo crear ${path.basename(f)}: ${e.message}` }; }
  }
  const src = fs.readFileSync(f, "utf8");
  const PATH = jsonPathFor("OpenCode");
  const bag = (() => {
    try { return readJsonFile(f).mcp?.servers || {}; } catch { return {}; }
  })();
  const cur = bag[s.name];
  // Se comparan SÓLO las claves de la agencia: si el usuario tiene su propio
  // env (MI_TOKEN...), comparar el env entero hacía que install reescribiera
  // su fichero en cada ejecución (y generara una copia .bak por servidor).
  const envDelUsuario = cur && (cur.environment || cur.env || {});
  const envAgenciaOk =
    cur && Object.entries(s.env || {}).every(([k, v]) => envDelUsuario[k] === v);
  const same =
    cur &&
    JSON.stringify(cur.command) === JSON.stringify([s.command, ...s.args]) &&
    envAgenciaOk;
  if (same) return { ok: true, msg: "ya registrado" };

  const agency = {
    type: "local",
    command: [s.command, ...s.args],
    ...(Object.keys(s.env || {}).length ? { environment: s.env } : {}),
    enabled: cur && cur.enabled === false ? false : true,
  };
  const upd = mergeJsonEntry(src, s.name, PATH, agency, "environment");
  if (upd && upd.found) {
    backupFile(f);
    writeAtomic(f, upd.src);
    return { ok: true, msg: "actualizado" };
  }
  const entry =
    `${JSON.stringify(s.name)}: {\n` +
    `        "type": "local",\n` +
    `        "command": [${JSON.stringify(s.command)}, ${s.args.map((a) => JSON.stringify(a)).join(", ")}],\n` +
    (Object.keys(s.env || {}).length ? `        "environment": ${JSON.stringify(s.env)},\n` : "") +
    `        "enabled": true\n` +
    `      }`;
  const conContenedor = ensureContainer(src, PATH);
  const ins = insertJsonEntry(conContenedor.src, s.name, entry, PATH);
  if (!ins.found) return { ok: false, msg: 'no se encontró el bloque "mcp" > "servers"' };
  backupFile(f);
  writeAtomic(f, ins.src);
  return { ok: true, msg: "registrado" };
}

/* ── Claude Code: ~/.claude.json, clave mcpServers ────────────────────────── */
function claudeCode(f, s) {
  if (!fs.existsSync(f)) {
    try { writeAtomic(f, "{}\n"); } catch (e) { return { ok: false, msg: e.message }; }
  }
  const src = fs.readFileSync(f, "utf8");
  const PATH = jsonPathFor("Claude Code");
  let bag;
  try { bag = readJsonFile(f).mcpServers || {}; } catch { return { ok: false, msg: "JSON inválido" }; }
  const cur = bag[s.name];
  const envDelUsuario = cur && (cur.env || {});
  const envAgenciaOk =
    cur && Object.entries(s.env || {}).every(([k, v]) => envDelUsuario[k] === v);
  const same =
    cur &&
    cur.command === s.command &&
    JSON.stringify(cur.args || []) === JSON.stringify(s.args) &&
    envAgenciaOk;
  if (same) return { ok: true, msg: "ya registrado" };

  const agency = { type: "stdio", command: s.command, args: s.args, env: s.env || {} };
  const upd = mergeJsonEntry(src, s.name, PATH, agency, "env");
  if (upd && upd.found) {
    backupFile(f);
    writeAtomic(f, upd.src);
    return { ok: true, msg: "actualizado" };
  }
  const entry =
    `${JSON.stringify(s.name)}: {\n` +
    `      "type": "stdio",\n` +
    `      "command": ${JSON.stringify(s.command)},\n` +
    `      "args": ${JSON.stringify(s.args)},\n` +
    `      "env": ${JSON.stringify(s.env || {})}\n` +
    `    }`;
  const conContenedor = ensureContainer(src, PATH);
  const ins = insertJsonEntry(conContenedor.src, s.name, entry, PATH);
  if (!ins.found) return { ok: false, msg: 'no se encontró la clave "mcpServers"' };
  backupFile(f);
  writeAtomic(f, ins.src);
  return { ok: true, msg: "registrado" };
}

/* ── Codex: ~/.codex/config.toml ───────────────────────────────────────────
   Al actualizar NO se reemplaza el bloque: se conservan las claves del usuario
   (enabled, cwd, startup_timeout_sec…) y sólo se tocan command, args y env.
   El env se FUSIONA clave a clave: sustituirlo borraba las variables propias
   del usuario sin avisar. */
function codexEnvOf(src, name) {
  const env = {};
  const sec = tomlSection(src, name);
  if (sec) {
    const m = sec.body.match(/^\s*env\s*=\s*\{([^}]*)\}/m);
    if (m) for (const mm of m[1].matchAll(/([A-Za-z0-9_-]+)\s*=\s*"([^"]*)"/g)) env[mm[1]] = mm[2];
  }
  const sub = tomlSection(src, `${name}.env`);
  if (sub) for (const mm of sub.body.matchAll(/([A-Za-z0-9_-]+)\s*=\s*"([^"]*)"/g)) env[mm[1]] = mm[2];
  return env;
}

function codex(f, s) {
  if (!fs.existsSync(f)) {
    if (!fs.existsSync(path.dirname(f))) {
      return { ok: true, msg: "Codex no está instalado (no se toca)" };
    }
    try { writeAtomic(f, ""); } catch (e) { return { ok: false, msg: e.message }; }
  }
  const src = fs.readFileSync(f, "utf8");
  const header = `[mcp_servers.${s.name}]`;
  const sec = tomlSection(src, s.name);
  if (!sec) {
    const env = Object.keys(s.env || {}).length ? `\nenv = ${tomlInline(s.env)}` : "";
    const block = `\n${header}\ncommand = ${JSON.stringify(s.command)}\nargs = [${s.args.map((a) => JSON.stringify(a)).join(", ")}]${env}\n`;
    backupFile(f);
    writeAtomic(f, src.replace(/\n*$/, "\n") + block);
    return { ok: true, msg: "registrado" };
  }
  const wantCmd = `command = ${JSON.stringify(s.command)}`;
  const wantArgs = `args = [${s.args.map((a) => JSON.stringify(a)).join(", ")}]`;
  const envNow = codexEnvOf(src, s.name);
  const envWanted = { ...envNow, ...(s.env || {}) };
  const envSame = JSON.stringify(envNow) === JSON.stringify(envWanted);
  const cmdSame = sec.body.split("\n").some((l) => l.trim() === wantCmd);
  const argsSame = sec.body.split("\n").some((l) => l.trim() === wantArgs);
  if (cmdSame && argsSame && envSame) return { ok: true, msg: "ya registrado" };

  let body = tomlSetKey(sec.body, "command", JSON.stringify(s.command));
  body = tomlSetKey(body, "args", `[${s.args.map((a) => JSON.stringify(a)).join(", ")}]`);
  const hasSubtable = src.includes(`[mcp_servers.${s.name}.env]`);
  if (!hasSubtable && Object.keys(envWanted).length) {
    // Tabla inline: se fusiona clave a clave para no borrar lo del usuario.
    let inline = "";
    for (const [k, v] of Object.entries(envWanted)) inline += `${tomlKey(k)} = ${JSON.stringify(v)}, `;
    body = tomlSetKey(body, "env", `{ ${inline.replace(/, $/, "")} }`);
  }
  // newSrc se construye UNA sola vez: aplicar dos veces los mismos índices
  // duplicaba el bloque y dejaba basura en el TOML.
  let newSrc = src.slice(0, sec.start) + `${sec.header}\n${body}` + src.slice(sec.end);
  if (hasSubtable) {
    // El entorno vive en su propia subtabla: se fusiona allí, no en línea.
    const sub = tomlSection(newSrc, `${s.name}.env`);
    if (sub) {
      let subBody = sub.body;
      for (const [k, v] of Object.entries(envWanted)) subBody = tomlSetKey(subBody, k, JSON.stringify(v));
      newSrc = newSrc.slice(0, sub.start) + `${sub.header}\n${subBody}` + newSrc.slice(sub.end);
    }
  }
  backupFile(f);
  writeAtomic(f, newSrc);
  return { ok: true, msg: "actualizado" };
}

/* ── Antigravity: dos rutas ─────────────────────────────────────────────────
   Antigravity lee ~/.gemini/settings.json y además el mcp_config.json de su
   carpeta propia. Se escriben las dos: si una dejar de leerse, la otra sigue. */
function antigravity(f, s) {
  if (!fs.existsSync(f)) {
    try {
      fs.mkdirSync(path.dirname(f), { recursive: true });
      writeAtomic(f, JSON.stringify({ mcpServers: {} }, null, 2) + "\n");
    } catch (e) { return { ok: false, msg: `no se pudo crear ${path.basename(f)}: ${e.message}` }; }
  }
  const src = fs.readFileSync(f, "utf8");
  const PATH = jsonPathFor("Antigravity");
  let bag;
  try { bag = readJsonFile(f).mcpServers || {}; } catch { return { ok: false, msg: "JSON inválido" }; }
  const cur = bag[s.name];
  const same =
    cur &&
    cur.command === s.command &&
    JSON.stringify(cur.args || []) === JSON.stringify(s.args) &&
    JSON.stringify(cur.env || {}) === JSON.stringify(s.env || {});
  if (same) return { ok: true, msg: "ya registrado" };

  const agency = { command: s.command, args: s.args, env: s.env || {} };
  const upd = mergeJsonEntry(src, s.name, PATH, agency, "env");
  if (upd && upd.found) {
    backupFile(f);
    writeAtomic(f, upd.src);
    return { ok: true, msg: "actualizado" };
  }
  const entry =
    `${JSON.stringify(s.name)}: {\n` +
    `      "command": ${JSON.stringify(s.command)},\n` +
    `      "args": ${JSON.stringify(s.args)},\n` +
    `      "env": ${JSON.stringify(s.env || {})}\n` +
    `    }`;
  const conContenedor = ensureContainer(src, PATH);
  const ins = insertJsonEntry(conContenedor.src, s.name, entry, PATH);
  if (!ins.found) return { ok: false, msg: 'no se encontró la clave "mcpServers"' };
  backupFile(f);
  writeAtomic(f, ins.src);
  return { ok: true, msg: "registrado" };
}

const TARGETS = {
  OpenCode: opencode,
  "Claude Code": claudeCode,
  Codex: codex,
  Antigravity: antigravity,
  "Antigravity (app)": antigravity,
};

const mode = process.argv[2];

/* --list: el registro de servidores que administra la agencia, en JSON.
   Lo consume scripts/mcp-gate.mjs para no duplicar la definición. */
if (mode === "--list") {
  process.stdout.write(
    JSON.stringify(
      SERVERS.map((s) => ({ name: s.name, command: s.command, args: s.args, env: s.env || {} })),
      null,
      2,
    ) + "\n",
  );
  process.exit(0);
}

if (!fs.existsSync(SERVER)) {
  console.error("✗ falta el servidor:", SERVER);
  process.exit(1);
}

/* ── comprobación (no toca nada) ──────────────────────────────────────────── */
function checkEntry(f, s) {
  if (!fs.existsSync(f)) return { ok: false, msg: "sin archivo" };
  if (f.endsWith(".toml")) {
    const sec = tomlSection(fs.readFileSync(f, "utf8"), s.name);
    return sec ? { ok: true, msg: "registrado" } : { ok: false, msg: "NO registrado" };
  }
  try {
    const d = readJsonFile(f);
    const bag = d.mcpServers || (d.mcp && d.mcp.servers) || {};
    return bag[s.name] ? { ok: true, msg: "registrado" } : { ok: false, msg: "NO registrado" };
  } catch {
    return { ok: false, msg: "JSON inválido" };
  }
}

/* ── desinstalar ─────────────────────────────────────────────────────────── */
if (mode === "--remove") {
  const vault = readVault();
  let vaultChanged = false;
  for (const [label] of Object.entries(TARGETS)) {
    const f = FILES[label];
    const cid = CLIENT_ID[label];
    for (const s of SERVERS) {
      const vkey = `${cid}:${s.name}`;
      if (vault[vkey]) {
        delete vault[vkey];
        vaultChanged = true;
        console.log(`✓ retirado ${s.name} del vault de ${label} (su definición desaparece: no queda copia)`);
      }
      if (!fs.existsSync(f)) continue;
      if (f.endsWith(".toml")) {
        const src = fs.readFileSync(f, "utf8");
        const sec = tomlSection(src, s.name);
        if (!sec) continue;
        // Se borra la sección y su subtabla de entorno, para no dejar
        // [mcp_servers.X.env] huérfana.
        let newSrc = src.slice(0, sec.start) + src.slice(sec.end);
        const sub = tomlSection(newSrc, `${s.name}.env`);
        if (sub) newSrc = newSrc.slice(0, sub.start) + newSrc.slice(sub.end);
        backupFile(f);
        writeAtomic(f, newSrc.replace(/\n{3,}/g, "\n\n"));
        console.log(`✓ retirado ${s.name} de ${label}`);
      } else {
        const src = fs.readFileSync(f, "utf8");
        const rm = removeJsonEntry(src, s.name, jsonPathFor(label));
        if (!rm.found) continue;
        backupFile(f);
        writeAtomic(f, rm.src);
        console.log(`✓ retirado ${s.name} de ${label}`);
      }
    }
  }
  if (vaultChanged) writeVault(vault);
  process.exit(0);
}

/* ── instalar ──────────────────────────────────────────────────────────────
   Un servidor que esté en el vault NO se re-registra: está diferido a
   propósito y reintroducirlo desarmaría la puerta. */
let fallos = 0;

/* El candado cubre "leer el vault + escribir los ficheros de cliente": si el
   install escribiera fuera, un 'defer' simultáneo dejaría el vault diciendo
   "diferido" con el servidor vivo en el fichero (medido: 16-48% de las
   corridas). */
withVaultLock(VAULT, () => {
const vault = readVault();
for (const s of SERVERS) {
  console.log(`\n${s.name}`);
  console.log(`  ${s.command} ${s.args.join(" ")}`);
  if (s.warning) console.log(`  ⚠ ${s.warning}`);
  // Un servidor cuyas rutas requeridas NO existen no puede arrancar: registrarlo
  // dejaría al cliente apuntando a un binario inexistente ("un cliente mal
  // configurado es peor que un cliente sin servidor"). En otra máquina sin
  // Blender o sin After Effects, esos servidores simplemente no se registran.
  const missingReq = (s.requires || []).filter((p) => !fs.existsSync(p));
  if (missingReq.length) {
    console.log(`  ⚠ falta ${missingReq.join(", ")}: ese servidor no puede arrancar`);
  }
  for (const [label, fn] of Object.entries(TARGETS)) {
    const f = FILES[label];
    const vkey = `${CLIENT_ID[label]}:${s.name}`;
    // El vault gana siempre: un servidor diferido se informa como diferido,
    // aunque además le falte una dependencia.
    if (vault[vkey]) {
      console.log(`    · ${label.padEnd(20)} diferido (en el vault) — no se toca`);
      continue;
    }
    if (missingReq.length) {
      console.log(`    · ${label.padEnd(20)} no se registra (dependencia ausente)`);
      continue;
    }
    if (s.installable === false) {
      console.log(`    · ${label.padEnd(20)} no se instala: ${s.warning}`);
      continue;
    }
    const r = mode === "--check" ? checkEntry(f, s) : fn(f, s);
    if (!r.ok && mode !== "--check") fallos++;
    console.log(
      `    ${r.ok ? "✓" : "·"} ${label.padEnd(20)} ${r.msg}${r.ok ? "" : mode === "--check" ? " (use --check para comprobar)" : ""}`,
    );
  }
}
});
if (fallos) {
  console.error(`\n✗ ${fallos} destino(s) sin configurar: revisa las líneas "·" de arriba.`);
  process.exit(1);
}
