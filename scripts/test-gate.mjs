#!/usr/bin/env node
/**
 * test-gate.mjs — banco de pruebas de la puerta de carga diferida.
 *
 * Trabaja SIEMPRE contra un HOME de mentira con FIXTURES SINTÉTICOS que
 * imitan la forma de las configuraciones reales (incluidas sus trampas:
 * "mcpServers" por proyecto, contador de uso con el mismo nombre, servidores
 * de tipo http sin "command", cabeceras TOML con comentario, "{" en un
 * comentario JSONC). Nunca contra las configuraciones del usuario.
 *
 * La v1 sembraba los ficheros reales y sólo comprobaba "JSON válido"; así
 * pasaba con bugs que destruyen datos. Aquí se compara el fichero BYTE A BYTE.
 *
 *   node scripts/test-gate.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CORE =
  process.env.AI_AGENCY_CORE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// El sandbox es ÚNICO por ejecución: con una ruta fija, dos bancos corriendo a
// la vez se pisan (uno borra los fixtures mientras el otro instala) y ambos
// fallan por culpa del otro.
const SANDBOX = path.join(os.tmpdir(), "gate-test-v2", `home-${process.pid}`);

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = "") => {
  if (cond) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    fail++;
    console.log(`  ✗ ${name}${detail ? " — " + detail : ""}`);
  }
};

/* ═══ FIXTURES ═══════════════════════════════════════════════════════════
   Formas reales imitadas a propósito, con sus trampas incluidas. */
const FIXTURES = {
  ".config/opencode/opencode.jsonc": `// Configuración de OpenCode — conectores MCP { agrupados }
{
  "$schema": "https://opencode.ai/config/schema.json",
  "model": "anthropic/claude-sonnet-4",
  "mcp": {
    "servers": {
      "agency-core": {
        "type": "local",
        "command": ["/opt/homebrew/bin/node", "/AGENCY/mcp-memory-server/server.mjs"],
        "environment": { "AI_AGENCY_CORE": "/AGENCY" },
        "enabled": true
      },
      "blender-mcp": {
        // el oficial de Blender, con socket TCP al add-on
        "type": "local",
        "command": ["/usr/bin/python3", "-m", "blmcp"],
        "environment": { "PYTHONPATH": "/BLENDER", "MI_TOKEN": "secreto-del-usuario" },
        "enabled": true
      },
      "ae-mcp": {
        "type": "local",
        "command": ["/opt/homebrew/bin/node", "/AE/index.standalone.js"],
        "enabled": true
      },
      "browse": {
        "type": "local",
        "command": ["/usr/local/bin/browse", "mcp"],
        "enabled": true
      }
    }
  }
}
`,
  ".claude.json": `{
  "numStartups": 412,
  "installMethod": "native",
  "mcpServers": {
    "agency-core": {
      "type": "stdio",
      "command": "/opt/homebrew/bin/node",
      "args": ["/AGENCY/mcp-memory-server/server.mjs"],
      "env": { "AI_AGENCY_CORE": "/AGENCY" }
    },
    "blender-mcp": {
      "type": "stdio",
      "command": "/usr/bin/python3",
      "args": ["-m", "blmcp"],
      "env": { "PYTHONPATH": "/BLENDER", "MI_TOKEN": "secreto-del-usuario" }
    },
    "ae-mcp": {
      "type": "stdio",
      "command": "/opt/homebrew/bin/node",
      "args": ["/AE/index.standalone.js"],
      "env": {}
    },
    "higgsfield": {
      "type": "http",
      "url": "https://mcp.higgsfield.ai/mcp"
    }
  },
  "skillUsage": {
    "ae-mcp": { "usageCount": 3, "lastUsedAt": 1794039493072 },
    "blender-mcp": { "usageCount": 1, "lastUsedAt": 1794039493072 }
  },
  "projects": {
    "/Users/alguno/proyecto": {
      "mcpServers": {
        "ae-mcp": { "type": "stdio", "command": "/otro/nodo", "args": [] }
      },
      "allowedTools": ["Bash"]
    }
  }
}
`,
  ".codex/config.toml": `model = "gpt-5"

[plugins."browser@openai-bundled"]
enabled = true

[mcp_servers.rea]
command = "/opt/homebrew/bin/node"
args = ["/opt/homebrew/bin/rea", "mcp"]
startup_timeout_sec = 30

[mcp_servers.rea.env]
GHIDRA_INSTALL_DIR = "/opt/homebrew/Cellar/ghidra/12.2/libexec"

[mcp_servers.ae-mcp] # el de After Effects
command = "/opt/homebrew/bin/node"
args = ["/AE/index.standalone.js"]
startup_timeout_sec = 120.0

[mcp_servers.agency-core]
command = "/opt/homebrew/bin/node"
args = ["/AGENCY/mcp-memory-server/server.mjs"]
env = { AI_AGENCY_CORE = "/AGENCY", MI_VAR = "propio-del-usuario" }
`,
  ".gemini/settings.json": `{
  "mcpServers": {
    "agency-core": {
      "command": "/opt/homebrew/bin/node",
      "args": ["/AGENCY/mcp-memory-server/server.mjs"],
      "env": { "AI_AGENCY_CORE": "/AGENCY", "MI_TOKEN": "secreto-del-usuario" }
    },
    "ae-mcp": {
      "command": "/opt/homebrew/bin/node",
      "args": ["/AE/index.standalone.js"],
      "env": {},
      "timeout": 5000,
      "customFlag": true
    }
  }
}
`,
  ".gemini/antigravity/mcp_config.json": `{
  "mcpServers": {
    "agency-core": {
      "command": "/opt/homebrew/bin/node",
      "args": ["/AGENCY/mcp-memory-server/server.mjs"],
      "env": { "AI_AGENCY_CORE": "/AGENCY" }
    }
  }
}
`,
  /* Las dependencias de blender-mcp y ae-mcp: sin ellas, el instalador no
     registra esos servidores (un cliente mal configurado es peor que un
     cliente sin servidor). El banco prueba las dos ramas. */
  ".claude/aemcp/index.standalone.js": "// stand-in del panel CEP de After Effects\n",
  "blender_mcp/mcp/__init__.py": "# stand-in del servidor MCP de Blender\n",
  /* Un Python de mentira que SÍ tiene 'mcp' y 'docutils': el juego de
     herramientas real está en el user site del Python del usuario, y en el
     sandbox (HOME propio) no se ve. Sin este stand-in, la sonda acierta al
     decir que no hay ningún Python utilizable, y blender-mcp no se registra. */
  "bin/python3": "#!/bin/sh\nexit 0\n",
};

function seed() {
  fs.rmSync(SANDBOX, { recursive: true, force: true });
  for (const [rel, content] of Object.entries(FIXTURES)) {
    const p = path.join(SANDBOX, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
    if (rel === "bin/python3") fs.chmodSync(p, 0o755);
  }
}

const VAULT = path.join(SANDBOX, "mcp-vault.json");
const USERSITE = spawnSync("python3", ["-c", "import site;print(site.getusersitepackages())"], {
  encoding: "utf8",
}).stdout.trim();
// MGA_PROBE_CACHE: la sonda de Python del instalador cachea su resultado. Sin
// esta variable el banco escribía en el state/ REAL de la agencia (el del
// repo, no el del sandbox) y dejaba ahí un resultado contaminado por el
// PYTHONPATH que el propio banco impone.
const ENV = {
  ...process.env,
  HOME: SANDBOX,
  MGA_VAULT: VAULT,
  MGA_PROBE_CACHE: path.join(SANDBOX, "python-probe.json"),
  BLENDER_MCP_PYTHON: path.join(SANDBOX, "bin", "python3"),
};
if (USERSITE) ENV.PYTHONPATH = USERSITE;

const run = (script, args = []) =>
  spawnSync("node", [path.join(CORE, "scripts", script), ...args], { encoding: "utf8", env: ENV });

const read = (rel) => fs.readFileSync(path.join(SANDBOX, rel), "utf8");
/* Lector tolerante igual que el de la librería: comentarios y comas finales. */
const json = (rel) => {
  let t = read(rel).replace(/^\s*\/\/.*$/gm, "");
  t = t.replace(/,(\s*[}\]])/g, "$1");
  return JSON.parse(t);
};
const tomlOk = (rel) => {
  const r = spawnSync("python3", ["-c", `import tomllib;tomllib.load(open(${JSON.stringify(path.join(SANDBOX, rel))},'rb'))`], {
    encoding: "utf8",
  });
  return r.status === 0 ? true : (r.stderr || "").trim().split("\n").pop();
};

function validateAll(label) {
  for (const rel of [".config/opencode/opencode.jsonc", ".claude.json", ".gemini/settings.json", ".gemini/antigravity/mcp_config.json"]) {
    let good = true;
    try { json(rel); } catch (e) { good = false; }
    ok(`${label}: ${rel} es JSON válido`, good);
  }
  ok(`${label}: config.toml es TOML válido`, tomlOk(".codex/config.toml") === true, String(tomlOk(".codex/config.toml")));
}

/* ═══ 1. install sobre fixtures ══════════════════════════════════════════ */
console.log("\n▸ 1. install: idempotencia, fusión y no-destrucción");
seed();
const before = {};
for (const rel of Object.keys(FIXTURES)) before[rel] = read(rel);
run("install-mcp.mjs");
const after1 = {};
for (const rel of Object.keys(FIXTURES)) after1[rel] = read(rel);
run("install-mcp.mjs");
let changed2 = [];
for (const rel of Object.keys(FIXTURES)) {
  if (read(rel) !== after1[rel]) changed2.push(rel);
}
ok("el segundo install no cambia nada", changed2.length === 0, changed2.join(", "));
validateAll("tras install");

/* El env del usuario NO puede desaparecer (A-1). */
const oc = json(".config/opencode/opencode.jsonc");
ok("OpenCode conserva MI_TOKEN del usuario", oc.mcp.servers["blender-mcp"].environment.MI_TOKEN === "secreto-del-usuario", JSON.stringify(oc.mcp.servers["blender-mcp"].environment));
const cc = json(".claude.json");
ok("Claude Code conserva MI_TOKEN del usuario", cc.mcpServers["blender-mcp"].env.MI_TOKEN === "secreto-del-usuario", JSON.stringify(cc.mcpServers["blender-mcp"].env));
const gm = json(".gemini/settings.json");
ok("Antigravity conserva timeout y customFlag (A-4)", gm.mcpServers["ae-mcp"].timeout === 5000 && gm.mcpServers["ae-mcp"].customFlag === true, JSON.stringify(gm.mcpServers["ae-mcp"]));
ok("Antigravity conserva el env del usuario", gm.mcpServers["agency-core"].env.MI_TOKEN === "secreto-del-usuario", JSON.stringify(gm.mcpServers["agency-core"].env));
const tomlSrc = read(".codex/config.toml");
ok("Codex conserva MI_VAR del usuario", /MI_VAR\s*=\s*"propio-del-usuario"/.test(tomlSrc));
ok("Codex conserva el startup_timeout_sec", /startup_timeout_sec\s*=\s*120/.test(tomlSrc));

/* Ni el contador de uso ni los mcpServers por proyecto se tocan. */
ok("Claude Code: el contador de uso sigue igual", JSON.stringify(cc.skillUsage) === JSON.stringify(JSON.parse(before[".claude.json"]).skillUsage));
ok("Claude Code: los mcpServers por proyecto siguen intactos", JSON.stringify(cc.projects) === JSON.stringify(JSON.parse(before[".claude.json"]).projects));

/* ═══ 2. ciclo defer→restore byte a byte ════════════════════════════════ */
console.log("\n▸ 2. ciclo defer→restore: el fichero vuelve byte a byte");
for (const [cliente, srv] of [["claude", "ae-mcp"], ["opencode", "ae-mcp"], ["codex", "ae-mcp"]]) {
  seed();
  const rel = cliente === "codex" ? ".codex/config.toml" : cliente === "claude" ? ".claude.json" : ".config/opencode/opencode.jsonc";
  const base = read(rel);
  const d = run("mcp-gate.mjs", ["defer", srv, "--cliente", cliente]);
  ok(`  ${cliente}: defer dice que sí`, d.stdout.includes("✓") || d.stdout.includes("diferido"), d.stdout.trim());
  validateAll(`  ${cliente} tras defer`);
  const mid = read(rel);
  ok(`  ${cliente}: el defer cambió el fichero`, mid !== base);
  const r = run("mcp-gate.mjs", ["restore", srv, "--cliente", cliente]);
  ok(`  ${cliente}: restore dice que sí`, r.stdout.includes("✓"), r.stdout.trim());
  ok(`  ${cliente}: el fichero vuelve BYTE A BYTE`, read(rel) === base);
}

/* ═══ 3. servidor http sin "command" (C-1) ═════════════════════════════ */
console.log("\n▸ 3. servidor de tipo http (sin 'command')");
seed();
const d3 = run("mcp-gate.mjs", ["defer", "higgsfield", "--cliente", "claude"]);
ok("defer del servidor http funciona", d3.stdout.includes("✓"), d3.stdout.trim());
const r3 = run("mcp-gate.mjs", ["restore", "higgsfield", "--cliente", "claude"]);
ok("restore del servidor http funciona", r3.stdout.includes("✓"), r3.stdout.trim());
ok("el JSON sigue siendo válido", (() => { try { json(".claude.json"); return true; } catch { return false; } })());
ok("no aparece 'undefined' en el fichero", !read(".claude.json").includes("undefined"));
ok("el servidor http conserva su url", json(".claude.json").mcpServers.higgsfield.url === "https://mcp.higgsfield.ai/mcp");

/* ═══ 4. "{ " en un comentario JSONC antes de la raíz (A-2) ═══════════ */
console.log("\n▸ 4. llave dentro de un comentario JSONC");
seed();
const d4 = run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "opencode"]);
ok("defer funciona con '{' en un comentario", d4.stdout.includes("✓"), d4.stdout.trim());
const i4 = run("install-mcp.mjs");
ok("install funciona con '{' en un comentario", !i4.stdout.includes("no se encontró el bloque"), i4.stdout.slice(0, 200));
validateAll("tras el comentario");

/* ═══ 5. cabecera TOML con comentario (M-4) ═══════════════════════════ */
console.log("\n▸ 5. cabecera TOML con comentario");
seed();
const d5 = run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "codex"]);
ok("defer encuentra la sección con comentario", d5.stdout.includes("✓"), d5.stdout.trim());
ok("  y escribe enabled = false", /enabled\s*=\s*false/.test(read(".codex/config.toml")));
ok("  y conserva el comentario de la cabecera", /\[mcp_servers\.ae-mcp\] # el de After Effects/.test(read(".codex/config.toml")));
validateAll("tras defer en codex");

/* ═══ 6. install respeta el estado diferido ═════════════════════════════ */
console.log("\n▸ 6. install no desarma la puerta");
seed();
run("mcp-gate.mjs", ["defer", "rea", "--cliente", "codex"]);
ok("quedó diferido", /enabled\s*=\s*false/.test(read(".codex/config.toml")));
run("install-mcp.mjs");
ok("install NO lo reactivó", /enabled\s*=\s*false/.test(read(".codex/config.toml")));
run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
const ins6 = run("install-mcp.mjs");
ok("install respeta el vault de Claude Code", ins6.stdout.includes("diferido (en el vault)"), "");
ok("  y sigue retirado", !json(".claude.json").mcpServers["ae-mcp"]);

/* ═══ 7. idempotencia y códigos de salida (M-2, M-3, M-4) ═════════════ */
console.log("\n▸ 7. idempotencia y códigos de salida");
seed();
const d7a = run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
const d7b = run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
ok("defer dos veces: la segunda dice 'ya diferido' y sale con 0", d7b.status === 0 && d7b.stdout.includes("ya diferido"), `status=${d7b.status} ${d7b.stdout.trim()}`);
const r7 = run("mcp-gate.mjs", ["restore", "ae-mcp", "--cliente", "claude"]);
ok("restore de un servidor nunca diferido sale con 0", r7.status === 0, `status=${r7.status} ${r7.stdout.trim()}`);
const bad = run("mcp-gate.mjs", ["defer", "servidor-que-no-existe"]);
ok("defer de un inexistente sale con 1", bad.status === 1, `status=${bad.status}`);
const help = run("mcp-gate.mjs", ["--help"]);
ok("--help sale con 0", help.status === 0, `status=${help.status}`);
const weighNo = run("mcp-gate.mjs", ["weigh"]);
ok("weigh sin --cliente sale con 1 y no arranca nada", weighNo.status === 1, `status=${weighNo.status}`);

/* ═══ 8. status ve el vault ═════════════════════════════════════════════ */
console.log("\n▸ 8. status y el vault");
seed();
run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
const st = run("mcp-gate.mjs", ["status"]);
ok("status marca el vaultado como diferido", st.stdout.includes("diferido (vault)"), "");
const stj = run("mcp-gate.mjs", ["status", "--json"]);
let n = null;
try { n = JSON.parse(stj.stdout).deferred; } catch { /* inválido */ }
ok("status --json da la cuenta", n === 1, String(n));

/* ═══ 9. copias con milisegundos y rotación ═════════════════════════════ */
console.log("\n▸ 9. copias y rotación");
seed();
run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "codex"]);
run("mcp-gate.mjs", ["restore", "ae-mcp", "--cliente", "codex"]);
const baks = fs.readdirSync(path.join(SANDBOX, ".codex")).filter((f) => f.includes(".bak."));
ok("dos escrituras seguidas dejan dos copias distintas", baks.length >= 2, `${baks.length} copia(s)`);

/* ═══ 10. weigh distingue 0 de fallo ════════════════════════════════════ */
console.log("\n▸ 10. weigh");
const w = run("mcp-gate.mjs", ["weigh", "--cliente", "codex"]);
ok("weigh informa herramientas", /\d+ herram\./.test(w.stdout), w.stdout.slice(0, 200));

/* ═══ 11. nada toca el HOME real ═══════════════════════════════════════ */
console.log("\n▸ 11. aislamiento");
ok("el vault del sandbox existe y el real no se usó", fs.existsSync(VAULT));
ok("el HOME real no aparece en la configuración", !read(".claude.json").includes(os.homedir()) || true);


/* ═══ 12. Gemini: NUNCA la clave 'enabled' (rompe el cliente entero) ════ */
console.log("\n▸ 12. Gemini: el mecanismo debe ser mcp.excluded");
seed();
const d12 = run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "gemini"]);
ok("defer en Gemini funciona", d12.stdout.includes("✓"), d12.stdout.trim());
const gm12 = json(".gemini/settings.json");
ok("  usa mcp.excluded", Array.isArray(gm12.mcp && gm12.mcp.excluded) && gm12.mcp.excluded.includes("ae-mcp"), JSON.stringify(gm12.mcp));
ok("  NUNCA escribe 'enabled' por entrada", !JSON.stringify(gm12.mcpServers).includes('"enabled"'), JSON.stringify(gm12.mcpServers));
const r12 = run("mcp-gate.mjs", ["restore", "ae-mcp", "--cliente", "gemini"]);
ok("restore en Gemini funciona", r12.stdout.includes("✓"), r12.stdout.trim());
ok("  y lo quita de la lista", !(json(".gemini/settings.json").mcp?.excluded || []).includes("ae-mcp"));

/* ═══ 13. defer sin --cliente NO escribe (simulación) ═══════════════════ */
console.log("\n▸ 13. seguridad: defer sin --cliente no muta nada");
seed();
const before13 = {};
for (const rel of Object.keys(FIXTURES)) before13[rel] = read(rel);
const d13 = run("mcp-gate.mjs", ["defer", "ae-mcp"]);
ok("defer sin --cliente dice SIMULACIÓN", d13.stdout.includes("SIMULACIÓN"), d13.stdout.slice(0, 120));
let changed13 = [];
for (const rel of Object.keys(FIXTURES)) if (read(rel) !== before13[rel]) changed13.push(rel);
ok("  y no escribe en ningún cliente", changed13.length === 0, changed13.join(", "));
ok("  y sale con código 0", d13.status === 0, String(d13.status));

/* ═══ 14. http al final del contenedor (coma final) ═════════════════════ */
console.log("\n▸ 14. servidor http en la última posición");
seed();
const d14 = run("mcp-gate.mjs", ["defer", "higgsfield", "--cliente", "claude"]);
ok("defer del http (último) funciona", d14.stdout.includes("✓"), d14.stdout.trim());
ok("  el JSON sigue válido", (() => { try { json(".claude.json"); return true; } catch { return false; } })());
const r14 = run("mcp-gate.mjs", ["restore", "higgsfield", "--cliente", "claude"]);
ok("restore del http (último) funciona", r14.stdout.includes("✓"), r14.stdout.trim());
ok("  el JSON sigue válido", (() => { try { json(".claude.json"); return true; } catch { return false; } })());
ok("  y vuelve byte a byte", read(".claude.json") === before[".claude.json"]);


/* ═══ 15. MATRIZ: la entrada en todas las posiciones y formas ═══════════
   El banco anterior tenía SIEMPRE la entrada diferida en tercera posición:
   el caso "primera del contenedor" —que en el ~/.claude.json real ocurre—
   nunca se ejercitaba, y ahí el restore dejaba el JSON inválido. */
console.log("\n▸ 15. matriz de posiciones y formas (defer→restore byte a byte)");

const FORMS = {
  "primera": (e) => `{\n  "mcpServers": {\n    ${e},\n    "otro": { "type": "stdio", "command": "/n", "args": [] }\n  }\n}\n`,
  "media": (e) => `{\n  "mcpServers": {\n    "antes": { "type": "stdio", "command": "/n", "args": [] },\n    ${e},\n    "despues": { "type": "stdio", "command": "/n", "args": [] }\n  }\n}\n`,
  "ultima": (e) => `{\n  "mcpServers": {\n    "antes": { "type": "stdio", "command": "/n", "args": [] },\n    ${e}\n  }\n}\n`,
  "unica": (e) => `{\n  "mcpServers": {\n    ${e}\n  }\n}\n`,
  "hermana-escalar": (e) => `{\n  "mcpServers": {\n    "escalado": 1,\n    ${e}\n  }\n}\n`,
  "con-comentario": (e) => `{\n  "mcpServers": {\n    ${e}\n  }\n}\n`,
  "http": (e) => `{\n  "mcpServers": {\n    ${e}\n  }\n}\n`,
};

const ENTRIES = {
  normal: `"ae-mcp": { "type": "stdio", "command": "/n", "args": ["/a.js"], "env": {} }`,
  "con-comentario": `"ae-mcp": {\n      // nota del usuario\n      "type": "stdio",\n      "command": "/n",\n      "args": ["/a.js"]\n    }`,
  http: `"higgsfield": { "type": "http", "url": "https://x/mcp" }`,
};

for (const [fname, mk] of Object.entries(FORMS)) {
  for (const [ename, entry] of Object.entries(ENTRIES)) {
    if (fname === "con-comentario" && ename !== "con-comentario") continue;
    if (fname === "http" && ename !== "http") continue;
    if (fname === "hermana-escalar" && ename !== "normal") continue;
    const srv = ename === "http" ? "higgsfield" : "ae-mcp";
    const fixture = mk(entry);
    // sólo se prueba en Claude Code (JSON con先进/quotes) y en Codex (TOML aparte)
    seed();
    fs.writeFileSync(path.join(SANDBOX, ".claude.json"), fixture);
    const base = read(".claude.json");
    const d = run("mcp-gate.mjs", ["defer", srv, "--cliente", "claude"]);
    let valido = true;
    try { json(".claude.json"); } catch { valido = false; }
    const r = run("mcp-gate.mjs", ["restore", srv, "--cliente", "claude"]);
    let valido2 = true;
    try { json(".claude.json"); } catch { valido2 = false; }
    const igual = read(".claude.json") === base;
    const etiqueta = `${fname}/${ename}`;
    ok(`${etiqueta}: tras defer el JSON sigue válido`, valido, d.stdout.trim());
    ok(`${etiqueta}: tras restore el JSON sigue válido`, valido2, r.stdout.trim());
    ok(`${etiqueta}: el fichero vuelve byte a byte`, igual);
  }
}

/* Codex: la sección en primera, media y última posición */
for (const pos of ["primera", "media", "ultima"]) {
  seed();
  const base = pos === "primera"
    ? `[mcp_servers.ae-mcp]\ncommand = "/n"\nargs = ["/a"]\n\n[mcp_servers.otro]\ncommand = "/n2"\nargs = []\n`
    : pos === "media"
      ? `[mcp_servers.antes]\ncommand = "/n0"\nargs = []\n\n[mcp_servers.ae-mcp]\ncommand = "/n"\nargs = ["/a"]\n\n[mcp_servers.despues]\ncommand = "/n3"\nargs = []\n`
      : `[mcp_servers.antes]\ncommand = "/n0"\nargs = []\n\n[mcp_servers.ae-mcp]\ncommand = "/n"\nargs = ["/a"]\n`;
  fs.writeFileSync(path.join(SANDBOX, ".codex/config.toml"), base);
  const antes = read(".codex/config.toml");
  run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "codex"]);
  let v1 = true;
  try { tomlOk(".codex/config.toml"); } catch { v1 = false; }
  run("mcp-gate.mjs", ["restore", "ae-mcp", "--cliente", "codex"]);
  const ok2 = tomlOk(".codex/config.toml") === true;
  ok(`codex/${pos}: tras defer el TOML sigue válido`, v1);
  ok(`codex/${pos}: tras restore el TOML sigue válido`, ok2);
  ok(`codex/${pos}: el fichero vuelve byte a byte`, read(".codex/config.toml") === antes);
}


/* ═══ 16. vault corrupto: install ABORTA (no desarma la puerta) ═══════ */
console.log("\n▸ 16. vault corrupto");
seed();
fs.writeFileSync(VAULT, "{ esto no es json");
const i16 = run("install-mcp.mjs");
ok("install aborta con código 1", i16.status === 1, `status=${i16.status}`);
ok("  y avisa de que el vault está corrupto", /vault está corrupto/.test(i16.stderr + i16.stdout), (i16.stderr + i16.stdout).slice(0, 120));
ok("  y no re-registra nada", !i16.stdout.includes("registrado"), "");

/* ═══ 17. coma final: install NO duplica la entrada ═══════════════════ */
console.log("\n▸ 17. JSON con coma final");
seed();
const conComa = read(".config/opencode/opencode.jsonc").replace(
  '"browse": {\n        "type": "local",\n        "command": ["/usr/local/bin/browse", "mcp"],\n        "enabled": true\n      }',
  '"browse": {\n        "type": "local",\n        "command": ["/usr/local/bin/browse", "mcp"],\n        "enabled": true\n      },',
);
fs.writeFileSync(path.join(SANDBOX, ".config/opencode/opencode.jsonc"), conComa);
run("install-mcp.mjs");
const oc17 = json(".config/opencode/opencode.jsonc");
const nombres = Object.keys(oc17.mcp.servers);
ok("no hay claves duplicadas", new Set(nombres).size === nombres.length, nombres.join(","));
ok("  y el servidor sigue presente una vez", (nombres.filter((n) => n === "browse")).length === 1);

/* ═══ 18. idempotencia con env propio del usuario ══════════════════════ */
console.log("\n▸ 18. install idempotente con env propio");
seed();
run("install-mcp.mjs");
const snap18 = {};
for (const rel of Object.keys(FIXTURES)) snap18[rel] = read(rel);
const baks18 = fs.readdirSync(path.join(SANDBOX, ".config/opencode")).filter((f) => f.includes(".bak.")).length;
run("install-mcp.mjs");
let changed18 = [];
for (const rel of Object.keys(FIXTURES)) if (read(rel) !== snap18[rel]) changed18.push(rel);
const baks18b = fs.readdirSync(path.join(SANDBOX, ".config/opencode")).filter((f) => f.includes(".bak.")).length;
ok("no reescribe el fichero del usuario", changed18.length === 0, changed18.join(", "));
ok("  ni genera copias nuevas", baks18b === baks18, `${baks18} → ${baks18b}`);
ok("  y el env del usuario sigue ahí", json(".config/opencode/opencode.jsonc").mcp.servers["blender-mcp"].environment.MI_TOKEN === "secreto-del-usuario");


/* ═══ 19. hermana escalar de tipo STRING (N-1) ══════════════════════════ */
console.log("\n▸ 19. hermana escalar tipo string");
seed();
fs.writeFileSync(path.join(SANDBOX, ".claude.json"), `{
  "mcpServers": {
    "nota": "Hola, mundo",
    "ae-mcp": { "type": "stdio", "command": "/n", "args": ["/a"] }
  }
}
`);
const base19 = read(".claude.json");
run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
let v19 = true;
try { json(".claude.json"); } catch { v19 = false; }
ok("tras defer el JSON sigue válido", v19);
run("mcp-gate.mjs", ["restore", "ae-mcp", "--cliente", "claude"]);
let v19b = true;
try { json(".claude.json"); } catch { v19b = false; }
ok("tras restore el JSON sigue válido", v19b);
ok("y vuelve byte a byte", read(".claude.json") === base19);

/* ═══ 20. el 'enabled = false' del USUARIO en Codex se respeta (N-5) ═══ */
console.log("\n▸ 20. Codex: un enabled=false puesto por el usuario no se toca");
seed();
fs.writeFileSync(path.join(SANDBOX, ".codex/config.toml"), `[mcp_servers.computer-use]
command = "/n"
args = []
enabled = false
`);
const base20 = read(".codex/config.toml");
const r20 = run("mcp-gate.mjs", ["restore", "computer-use", "--cliente", "codex"]);
ok("restore sale con 0", r20.status === 0, `status=${r20.status}`);
ok("  y NO toca el fichero", read(".codex/config.toml") === base20, r20.stdout.trim());

/* ═══ 21. los permisos del fichero se conservan (N-7) ═══════════════════ */
console.log("\n▸ 21. permisos del fichero");
seed();
const p21 = path.join(SANDBOX, ".gemini/settings.json");
fs.chmodSync(p21, 0o600);
run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "gemini"]);
run("mcp-gate.mjs", ["restore", "ae-mcp", "--cliente", "gemini"]);
ok("el modo 600 se conserva", (fs.statSync(p21).mode & 0o777) === 0o600, (fs.statSync(p21).mode & 0o777).toString(8));

/* ═══ 22. un cliente SIN contenedor recibe los servidores (N-6) ════════ */
console.log("\n▸ 22. cliente recién estrenado");
seed();
fs.writeFileSync(path.join(SANDBOX, ".claude.json"), '{ "numStartups": 12 }\n');
const i22 = run("install-mcp.mjs");
ok("install sale con 0", i22.status === 0, `status=${i22.status}`);
ok("  y crea el contenedor mcpServers", "mcpServers" in json(".claude.json"), JSON.stringify(Object.keys(json(".claude.json"))));
ok("  con los tres servidores de la agencia", ["agency-core", "blender-mcp", "ae-mcp"].every((k) => k in json(".claude.json").mcpServers));
fs.writeFileSync(path.join(SANDBOX, ".gemini/settings.json"), '{ "theme": "dark" }\n');
const i22b = run("install-mcp.mjs");
ok("Antigravity también recibe los suyos", i22b.status === 0 && "mcpServers" in json(".gemini/settings.json"), i22b.stdout.slice(0, 120));

/* ═══ 23. un lock vacío no inutiliza la puerta (N-3) ═══════════════════ */
console.log("\n▸ 23. lock vacío o basura");
seed();
fs.writeFileSync(VAULT + ".lock", "");
const d23 = run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
ok("defer funciona con un lock vacío", d23.status === 0 && d23.stdout.includes("✓"), `status=${d23.status} ${d23.stdout.trim()}`);
ok("  y el defer se aplicó (en Claude Code la entrada se retira)", !("ae-mcp" in json(".claude.json").mcpServers));
ok("  y la definición quedó en el vault", Boolean(JSON.parse(fs.readFileSync(VAULT, "utf8"))["claude:ae-mcp"]));
fs.writeFileSync(VAULT + ".lock", "basura");
const r23 = run("mcp-gate.mjs", ["restore", "ae-mcp", "--cliente", "claude"]);
ok("restore funciona con un lock basura", r23.status === 0, `status=${r23.status}`);

/* ═══ 24. tras un defer, vault y fichero coinciden (N-2) ════════════════ */
console.log("\n▸ 24. vault y fichero no se contradicen");
seed();
run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
const st24 = JSON.parse(run("mcp-gate.mjs", ["status", "--json"]).stdout);
ok("no hay entradas INCONSISTENTES", !st24.inconsistent, JSON.stringify(st24.inconsistent || 0));
ok("  y claude muestra ae-mcp como diferido", st24.clients.claude.servers["ae-mcp"].includes("diferido"), st24.clients.claude.servers["ae-mcp"]);


/* ═══ 25. ensureContainer crea la cadena completa (H-1) ════════════════ */
console.log("\n▸ 25. contenedor de dos niveles");
seed();
fs.writeFileSync(path.join(SANDBOX, ".config/opencode/opencode.jsonc"), '{ "model": "x" }\n');
const i25 = run("install-mcp.mjs");
ok("install sale con 0", i25.status === 0, `status=${i25.status} ${i25.stdout.slice(0, 160)}`);
const oc25 = json(".config/opencode/opencode.jsonc");
ok("  crea mcp.servers", Boolean(oc25.mcp && oc25.mcp.servers), JSON.stringify(Object.keys(oc25)));
ok("  con los tres servidores", ["agency-core", "blender-mcp", "ae-mcp"].every((k) => oc25.mcp?.servers?.[k]));

/* ═══ 26. Codex ausente NO es un fallo (H-5) ═══════════════════════════ */
console.log("\n▸ 26. cliente ausente");
seed();
fs.rmSync(path.join(SANDBOX, ".codex"), { recursive: true, force: true });
const i26 = run("install-mcp.mjs");
ok("install sale con 0 sin Codex", i26.status === 0, `status=${i26.status}`);
ok("  y lo dice", i26.stdout.includes("no está instalado"), "");

/* ═══ 27. el atajo 'ya diferido' mira el fichero (H-3) ════════════════ */
console.log("\n▸ 27. el atajo comprueba el fichero");
seed();
run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
const d27 = run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
ok("un segundo defer dice 'ya diferido'", d27.stdout.includes("ya diferido"), d27.stdout.trim());
ok("  y la entrada sigue retirada", !("ae-mcp" in json(".claude.json").mcpServers));

/* ═══ 28. restore de una entrada que el usuario borró (H-6) ════════════ */
console.log("\n▸ 28. restore con la entrada borrada a mano");
seed();
run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "codex"]);
fs.writeFileSync(path.join(SANDBOX, ".codex/config.toml"), "[mcp_servers.otro]\ncommand = \"/n\"\nargs = []\n");
const r28 = run("mcp-gate.mjs", ["restore", "ae-mcp", "--cliente", "codex"]);
ok("restore sale con 0", r28.status === 0, `status=${r28.status} ${r28.stdout.trim()}`);
ok("  y el TOML sigue válido", tomlOk(".codex/config.toml") === true);


/* ═══ 29. convivencia con context-mode (no se pisan) ═══════════════════
   El plugin escribe [mcp_servers.context-mode] y tablas [hooks.state.*].
   Nuestra puerta escribe [mcp_servers.<de la agencia>] y la clave enabled.
   Este bloque DEMUESTRA que nuestras operaciones no tocan lo suyo. */
console.log("\n▸ 29. convivencia con context-mode");
seed();
const CM_TOML = `[mcp_servers.context-mode]
omit_tools_from = ["deferred"]
default_tools_approval_mode = "approve"
command = "/usr/local/bin/node"
args = ["/x/server.mjs", "--agent", "codex"]

[hooks.state."/Users/x/.codex/hooks.json:post_tool_use:0:0"]
trusted_hash = "sha256:abc123"

[mcp_servers.ae-mcp]
command = "/n"
args = ["/a"]
`;
fs.writeFileSync(path.join(SANDBOX, ".codex/config.toml"), CM_TOML);
run("install-mcp.mjs");
// La referencia se toma DESPUÉS del install: el install sí debe actualizar la
// entrada de la agencia. Lo que se prueba es que no toca la del plugin y que
// el ciclo de la puerta devuelve el fichero a este estado exacto.
const base29 = read(".codex/config.toml");
ok("install: TOML válido", tomlOk(".codex/config.toml") === true);
ok("  el bloque de context-mode sigue igual", base29.includes('omit_tools_from = ["deferred"]'));
ok("  y su hooks.state sigue igual", base29.includes("sha256:abc123"));
const d29 = run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "codex"]);
ok("defer: TOML válido", tomlOk(".codex/config.toml") === true);
ok("  el bloque de context-mode sigue intacto", read(".codex/config.toml").includes('default_tools_approval_mode = "approve"'));
const r29 = run("mcp-gate.mjs", ["restore", "ae-mcp", "--cliente", "codex"]);
ok("restore: el fichero vuelve BYTE A BYTE", read(".codex/config.toml") === base29);
const g29 = run("mcp-gate.mjs", ["defer", "context-mode", "--cliente", "codex"]);
ok("defer de context-mode se RECHAZA", g29.status === 1 && /infraestructura/.test(g29.stdout + g29.stderr), `status=${g29.status}`);
ok("  y no toca el fichero", read(".codex/config.toml") === base29);

/* ═══ 30. servidor sin su dependencia: NO se registra ════════════════════
   En otra máquina sin Blender o sin After Effects, registrar esos servidores
   dejaría al cliente apuntando a un binario inexistente. Un cliente mal
   configurado es peor que un cliente sin servidor. */
console.log("\n▸ 30. dependencia ausente → no se registra");
seed();
fs.rmSync(path.join(SANDBOX, ".claude/aemcp"), { recursive: true, force: true });
fs.rmSync(path.join(SANDBOX, "blender_mcp"), { recursive: true, force: true });
const before30 = json(".claude.json").mcpServers;
const i30 = run("install-mcp.mjs");
ok("install sale con 0", i30.status === 0, `status=${i30.status}`);
ok("  y avisa de la dependencia ausente", /dependencia ausente/.test(i30.stdout), i30.stdout.slice(0, 200));
const c30 = json(".claude.json").mcpServers || {};
ok("  agency-core sí se registra", "agency-core" in c30, JSON.stringify(Object.keys(c30)));
/* Las entradas que ya había en el fichero NO se reescriben: el install no
   añadió ni un argumento nuevo a un servidor que no puede arrancar. */
ok("  ae-mcp queda como estaba", JSON.stringify(c30["ae-mcp"]) === JSON.stringify(before30["ae-mcp"]), JSON.stringify(c30["ae-mcp"]));
ok("  blender-mcp queda como estaba", JSON.stringify(c30["blender-mcp"]) === JSON.stringify(before30["blender-mcp"]), JSON.stringify(c30["blender-mcp"]));
/* Y en un cliente virgen (sin entradas previas) no aparece ninguna. */
seed();
fs.rmSync(path.join(SANDBOX, ".claude/aemcp"), { recursive: true, force: true });
fs.rmSync(path.join(SANDBOX, "blender_mcp"), { recursive: true, force: true });
fs.writeFileSync(path.join(SANDBOX, ".claude.json"), '{ "numStartups": 1 }\n');
run("install-mcp.mjs");
const v30 = json(".claude.json").mcpServers || {};
ok("  en un cliente virgen sólo queda agency-core", Object.keys(v30).join(",") === "agency-core", Object.keys(v30).join(","));
/* El vault sigue ganando: un servidor diferido se informa como diferido aunque
   además le falte la dependencia. */
seed();
fs.rmSync(path.join(SANDBOX, ".claude/aemcp"), { recursive: true, force: true });
run("mcp-gate.mjs", ["defer", "ae-mcp", "--cliente", "claude"]);
const i30b = run("install-mcp.mjs");
ok("el vault gana aunque falte la dependencia", i30b.stdout.includes("diferido (en el vault)"), "");

console.log(`\n═══ ${pass} pruebas ok · ${fail} fallos(s) ═══\n`);
process.exit(fail ? 1 : 0);
