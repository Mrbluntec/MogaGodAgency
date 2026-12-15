#!/usr/bin/env node
/**
 * mogagod — CLI del paquete npm de MogaGod Agency.
 *
 *   mogagod install     instala la agencia en esta máquina (por defecto)
 *   mogagod update      actualiza la instalación existente
 *   mogagod doctor      diagnóstico de la instalación
 *
 * NO hay postinstall: instalar el paquete npm NO debe instalar la agencia
 * por sorpresa. La instalación ocurre cuando se pide explícitamente.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import https from "node:https";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INSTALL_SH = path.join(PKG_ROOT, "install.sh");
const REPO = "https://github.com/Mrbluntec/MogaGodAgency";

/* Destino: el que diga el entorno, el que apunte el enlace canónico
   ~/MogaGodAgency, y sólo si no hay ninguno, el de fábrica. Sin esto, una
   instalación movida de sitio se "actualizaría" creando una segunda copia. */
function resolveDest() {
  if (process.env.AI_AGENCY_CORE) return process.env.AI_AGENCY_CORE;
  try {
    const real = fs.realpathSync(path.join(os.homedir(), "MogaGodAgency"));
    if (fs.existsSync(path.join(real, "install.sh"))) return real;
  } catch {}
  return path.join(os.homedir(), "ai-agency-core");
}
const DEST = resolveDest();

const c = {
  b: (s) => `\x1b[1m${s}\x1b[0m`,
  d: (s) => `\x1b[2m${s}\x1b[0m`,
  y: (s) => `\x1b[33m${s}\x1b[0m`,
  g: (s) => `\x1b[32m${s}\x1b[0m`,
  r: (s) => `\x1b[31m${s}\x1b[0m`,
};

function say(s = "") {
  console.log(s);
}

function banner() {
  say("");
  say(c.b("  MOGAGOD AGENCY"));
  say(c.d(`  ${REPO}`));
  say("");
}

function usage() {
  say(`${c.b("mogagod")} — MogaGod Agency

  ${c.b("mogagod install [--no-skills] [--dest <ruta>]")}
      Instala la agencia: MCP en los cinco entornos, skills, hooks, comandos,
      la CLI \`agency\` en el PATH y el enlace ~/MogaGodAgency.

  ${c.b("mogagod update [--force]")}
      Compara con la última versión publicada y, si hay una nueva, la descarga
      y reinstala. Sin cambios en tus datos: la reinstalación es idempotente.

  ${c.b("mogagod autoupdate [on|off|status]")}
      Programa (o desprograma) la actualización automática diaria. Opt-in.

  ${c.b("mogagod doctor")}
      Diagnóstico de la instalación actual.

  ${c.b("mogagod help")}

Destino por defecto: ${DEST}
`);
}

function windowsBlock() {
  say(c.r("✗ Windows nativo no está soportado por el instalador."));
  say("");
  say(c.b("  Usa WSL (Windows Subsystem for Linux):"));
  say("    1. Instala WSL:  wsl --install -d Ubuntu");
  say("    2. Dentro de WSL:  curl -fsSL https://raw.githubusercontent.com/Mrbluntec/MogaGodAgency/main/install.sh | bash");
  say("    3. Los clientes (Claude Code, Codex, OpenCode) se configuran dentro de WSL.");
  say("");
  say(c.d("  Motivo: la agencia usa rsync, symlinks y permisos POSIX."));
}

/** Ejecuta install.sh (bash) pasándole los flags dados. */
function runInstall(flags = []) {
  if (!fs.existsSync(INSTALL_SH)) {
    say(c.r(`✗ el paquete está incompleto: falta ${INSTALL_SH}`));
    return 1;
  }
  const r = spawnSync("bash", [INSTALL_SH, "--local", ...flags], {
    stdio: "inherit",
    env: { ...process.env, AI_AGENCY_CORE: DEST },
  });
  if (r.error) {
    say(c.r(`✗ no se pudo lanzar el instalador: ${r.error.message}`));
    return 1;
  }
  return r.status === null ? 1 : r.status;
}

function cmdInstall(argv) {
  banner();
  const flags = [];
  for (const a of argv) {
    if (a === "--no-skills" || a === "--full" || a === "--refresh-skills") flags.push(a);
    else if (a === "--dest") continue;
    else if (a.startsWith("--dest=")) continue;
    else if (a === "-h" || a === "--help") {
      usage();
      return 0;
    } else {
      say(c.r(`✗ flag desconocido: ${a}`));
      usage();
      return 2;
    }
  }
  // Sin flags explícitos se traen los packs externos (requiere red).
  if (!flags.includes("--no-skills") && !flags.includes("--full") && !flags.includes("--refresh-skills")) {
    flags.push("--full");
  }
  const rc = runInstall(flags);
  say("");
  if (rc === 0) {
    say(c.g("  ✓ agencia instalada."));
    say(c.d(`  destino: ${DEST}`));
    say(c.d("  siguiente: agency brief   ·   agency office open"));
  } else {
    say(c.y(`  ⚠ el instalador terminó con código ${rc}. Revisa arriba.`));
  }
  say("");
  return rc;
}

/* ── versión: qué hay instalado, qué hay publicado ───────────────────────── */

function installedVersion() {
  for (const p of [path.join(DEST, "package.json"), path.join(DEST, "state", "version.json")]) {
    try {
      const v = JSON.parse(fs.readFileSync(p, "utf8")).version;
      if (v) return v;
    } catch {}
  }
  return null;
}

/* Consulta el registro de npm. Sin dependencias y con timeout: si no hay red,
   devuelve null y nadie se rompe. */
function latestVersion(timeoutMs = 4000) {
  return new Promise((resolve) => {
    const req = https.get(
      "https://registry.npmjs.org/mogagod/latest",
      { headers: { accept: "application/json" }, timeout: timeoutMs },
      (res) => {
        if (res.statusCode !== 200) { res.resume(); return resolve(null); }
        let raw = "";
        res.setEncoding("utf8");
        res.on("data", (d) => { raw += d; });
        res.on("end", () => {
          try { resolve(JSON.parse(raw).version || null); } catch { resolve(null); }
        });
      }
    );
    req.on("timeout", () => { req.destroy(); resolve(null); });
    req.on("error", () => resolve(null));
  });
}

/* Aviso cacheado 24 h en state/update-check.json: informa, no muta. */
async function updateNotice(force = false) {
  const cachePath = path.join(DEST, "state", "update-check.json");
  const now = Date.now();
  let cache = null;
  try { cache = JSON.parse(fs.readFileSync(cachePath, "utf8")); } catch {}
  const fresh = cache && now - (cache.at || 0) < 24 * 3600 * 1000;
  const latest = fresh && !force ? cache.latest : await latestVersion();
  try {
    fs.mkdirSync(path.dirname(cachePath), { recursive: true });
    fs.writeFileSync(cachePath, JSON.stringify({ at: now, latest }, null, 2));
  } catch {}
  const inst = installedVersion();
  if (latest && inst && latest !== inst) {
    say("");
    say(c.y(`  ↑ hay una versión nueva: ${inst} → ${c.b(latest)}`));
    say(c.d("    actualiza con:  mogagod update"));
  }
  return { installed: inst, latest };
}

function cmpVer(a, b) {
  const pa = String(a).split(".").map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

function cmdUpdate(argv) {
  banner();
  const force = argv.includes("--force") || argv.includes("--yes");
  const passArgs = argv.filter((a) => !["--force", "--yes", "--check"].includes(a));
  return (async () => {
    const inst = installedVersion();
    const latest = await latestVersion();
    if (!inst) {
      say(c.d(`  · no hay instalación en ${DEST}: se instala de cero.`));
      return cmdInstall(passArgs);
    }
    if (!latest) {
      say(c.y("  ⚠ no se pudo consultar el registro (¿sin red?); se reinstala desde el paquete local."));
      return cmdInstall(passArgs);
    }
    const delta = cmpVer(latest, inst);
    if (delta <= 0 && !force) {
      say(c.g(`  ✓ al día: ${inst} (última publicada: ${latest})`));
      return 0;
    }
    say(c.d(`  · ${inst} → ${latest}: se descarga la versión publicada y se reinstala`));
    /* npx trae el paquete de la versión publicada —con su install.sh— y lo ejecuta.
       Reinstalar es idempotente: respalda, enlaza y no duplica. */
    const r = spawnSync("npx", ["--yes", `mogagod@${latest}`, "install", ...passArgs], {
      stdio: "inherit",
    });
    if (r.status !== 0) {
      say(c.r("  ✗ la actualización falló. Nada se ha borrado: la instalación anterior sigue en pie."));
      say(c.d(`    reintenta a mano:  npx --yes mogagod@${latest} install`));
      return r.status || 1;
    }
    say("");
    say(c.g(`  ✓ actualizado a ${latest}`));
    return 0;
  })();
}

/* ── modo automático (opt-in): launchd en macOS, cron en Linux ───────────── */

const AULABEL = "com.mogagod.autoupdate";
const PLIST = path.join(os.homedir(), "Library", "LaunchAgents", `${AULABEL}.plist`);

function autoupdateCmd(argv) {
  const action = (argv[0] || "status").toLowerCase();
  const node = process.execPath;
  const bin = path.join(DEST, "bin", "mogagod.mjs");
  const log = path.join(DEST, "state", "autoupdate.log");

  if (action === "status") {
    const on = fs.existsSync(PLIST);
    say("");
    say(`  modo automático: ${on ? c.g("ACTIVADO") : c.d("desactivado")}`);
    if (on) {
      say(c.d(`  ${PLIST}`));
      say(c.d(`  registro: ${log}`));
    } else {
      say(c.d("  actívalo con:  mogagod autoupdate on"));
    }
    return 0;
  }

  if (process.platform !== "darwin") {
    say(c.y("  · fuera de macOS el modo automático no se programa solo."));
    say(c.d(`    añade a tu crontab:  0 10 * * *  ${node} ${bin} update --yes >> ${log} 2>&1`));
    return 1;
  }

  if (action === "off") {
    if (fs.existsSync(PLIST)) {
      spawnSync("launchctl", ["unload", PLIST], { stdio: "ignore" });
      fs.rmSync(PLIST, { force: true });
      say(c.g("  ✓ modo automático desactivado"));
    } else {
      say(c.d("  · ya estaba desactivado"));
    }
    return 0;
  }

  if (action === "on") {
    fs.mkdirSync(path.dirname(PLIST), { recursive: true });
    fs.mkdirSync(path.dirname(log), { recursive: true });
    const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>${AULABEL}</string>
  <key>ProgramArguments</key><array>
    <string>${node}</string><string>${bin}</string><string>update</string><string>--yes</string>
  </array>
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>10</integer><key>Minute</key><integer>0</integer></dict>
  <key>RunAtLoad</key><false/>
  <key>StandardOutPath</key><string>${log}</string>
  <key>StandardErrorPath</key><string>${log}</string>
</dict></plist>
`;
    fs.writeFileSync(PLIST, plist);
    spawnSync("launchctl", ["unload", PLIST], { stdio: "ignore" });
    const r = spawnSync("launchctl", ["load", PLIST], { stdio: "ignore" });
    if (r.status !== 0) {
      say(c.y("  ⚠ el plist está escrito pero launchctl no lo cargó; se cargará al reiniciar sesión."));
    }
    say(c.g("  ✓ modo automático ACTIVADO: revisa cada día a las 10:00 y actualiza si hay versión nueva"));
    say(c.d(`    registro: ${log}`));
    say(c.d("    desactívalo con:  mogagod autoupdate off"));
    return 0;
  }

  say(c.r(`✗ acción desconocida: ${action} (on | off | status)`));
  return 2;
}


async function cmdDoctor() {
  banner();
  const agency = path.join(DEST, "scripts", "agency");
  if (!fs.existsSync(agency)) {
    say(c.y(`  · no hay agencia instalada en ${DEST}`));
    say(c.d("    instálala con: npx mogagod install"));
    say("");
    return 1;
  }
  const r = spawnSync("bash", [agency, "doctor"], { stdio: "inherit", env: { ...process.env, AI_AGENCY_CORE: DEST } });
  say("");
  /* Aviso cacheado (24 h): informa de la versión publicada, no reinstala nada. */
  await updateNotice();
  say("");
  return r.status === null ? 1 : r.status;
}

const [, , cmd = "install", ...rest] = process.argv;

if (process.platform === "win32" && cmd !== "help") {
  windowsBlock();
  process.exit(1);
}

/* El despachador espera: `update` y `doctor` consultan el registro por red y
   devuelven promesas. `process.exit(promesa)` lanzaba ERR_INVALID_ARG_TYPE. */
async function main() {
  switch (cmd) {
    case "install":
    case "i":
      return cmdInstall(rest);
    case "update":
    case "u":
      return await cmdUpdate(rest);
    case "autoupdate":
    case "auto":
      return autoupdateCmd(rest);
    case "doctor":
    case "d":
      return await cmdDoctor();
    case "help":
    case "-h":
    case "--help":
      usage();
      return 0;
    default:
      say(c.r(`✗ comando desconocido: ${cmd}`));
      usage();
      return 2;
  }
}

main()
  .then((rc) => process.exit(typeof rc === "number" ? rc : 0))
  .catch((e) => {
    say(c.r(`✗ ${e && e.message ? e.message : e}`));
    process.exit(1);
  });
