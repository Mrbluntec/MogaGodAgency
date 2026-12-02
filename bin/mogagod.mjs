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
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INSTALL_SH = path.join(PKG_ROOT, "install.sh");
const REPO = "https://github.com/Mrbluntec/MogaGodAgency";

const DEST = process.env.AI_AGENCY_CORE || path.join(os.homedir(), "ai-agency-core");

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

  ${c.b("mogagod update")}
      Actualiza la instalación existente (git pull + reinstalación).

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

function cmdUpdate(argv) {
  banner();
  if (!fs.existsSync(DEST)) {
    say(c.y("  · no hay instalación en " + DEST + ": se instala de cero."));
    return cmdInstall(argv);
  }
  if (fs.existsSync(path.join(DEST, ".git"))) {
    say(c.d("  · git pull --ff-only en " + DEST));
    const r = spawnSync("git", ["-C", DEST, "pull", "--ff-only"], { stdio: "inherit" });
    if (r.status !== 0) {
      say(c.y("  ⚠ el pull no se pudo hacer (¿cambios locales?). Se reinstala igualmente."));
    }
  } else {
    say(c.d("  · la instalación no es un repositorio git: se reinstala desde el paquete."));
  }
  return cmdInstall(argv);
}

function cmdDoctor() {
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
  return r.status === null ? 1 : r.status;
}

const [, , cmd = "install", ...rest] = process.argv;

if (process.platform === "win32" && cmd !== "help") {
  windowsBlock();
  process.exit(1);
}

switch (cmd) {
  case "install":
  case "i":
    process.exit(cmdInstall(rest));
    break;
  case "update":
  case "u":
    process.exit(cmdUpdate(rest));
    break;
  case "doctor":
  case "d":
    process.exit(cmdDoctor());
    break;
  case "help":
  case "-h":
  case "--help":
    usage();
    process.exit(0);
    break;
  default:
    say(c.r(`✗ comando desconocido: ${cmd}`));
    usage();
    process.exit(2);
}
