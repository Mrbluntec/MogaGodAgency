#!/usr/bin/env node
// codex-notify-chain.mjs — encadena el `notify` que ya existía con el bus de la oficina.
// No sustituye: ejecuta el comando original registrado en state/codex-notify.json y después publica
// el evento. Si algo falla, el original tiene prioridad y este puente calla.
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureOffice, showOffice } from "./office-window.mjs";
import { report, readMarker, resolveAgent } from "./agency-activity.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const STATE = join(HERE, "..", "..", "state", "codex-notify.json");
const args = process.argv.slice(2);

// 1) comando original
try {
  if (existsSync(STATE)) {
    const { argv } = JSON.parse(readFileSync(STATE, "utf8"));
    if (Array.isArray(argv) && argv.length) {
      if (process.env.CODEX_NOTIFY_DRY !== "1") {
        spawnSync(argv[0], [...argv.slice(1), ...args], { stdio: "ignore", detached: false });
      }
    }
  }
} catch { /* si el original falla, se informa al bus y se sigue */ }

// 1b) la oficina se enciende con el turno y aparece al terminar el trabajo
ensureOffice();
showOffice();

// 2) nuestro evento — mismo criterio que Claude Code: marcador .agency y
//    dueño canónico del departamento como rótulo de agente.
const cwd = process.cwd();
const marker = readMarker(cwd);
const dept = marker.dept || "desarrollo-software";
const agent = resolveAgent({ dept, marker });
const ended = args.includes("turn-ended");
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
