// office-window.mjs — puente compartido: enciende la oficina y abre su ventana.
//
// Todo se lanza en segundo plano y desacoplado: un hook nunca debe bloquearse ni
// hacer fallar la sesión del agente por culpa de una ventana.
//
//   ensureOffice()  → arranca bus + servidor estático si faltan (sin tocar la pantalla)
//   showOffice()    → crea la ventana de la oficina si no existe (sin robar el foco)
//   focusOffice()   → enfoca la ventana si existe; si no, la crea

import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE = join(HERE, "..", "..");
const SCRIPT = join(CORE, "office", "tools", "office-window.sh");

function run(mode) {
  try {
    const p = spawn(SCRIPT, [mode], {
      detached: true,
      stdio: "ignore",
      cwd: CORE,
    });
    p.unref();
  } catch { /* la oficina es un lujo: nunca debe romper una sesión */ }
}

export function ensureOffice() { run("ensure"); }
export function showOffice() { run("show"); }
export function focusOffice() { run("focus"); }
export default { ensureOffice, showOffice, focusOffice };
