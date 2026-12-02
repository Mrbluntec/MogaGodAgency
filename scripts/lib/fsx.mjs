/**
 * fsx.mjs — utilidades de fichero y texto para la agencia.
 *
 * Reglas que motivaron este módulo (ver SAFETY_NOTES.md):
 *
 *  1. NO se-cirugía-por-regex sobre JSON/JSONC. Una regex que busca "}," corta
 *     en el cierre de un objeto anidado y deja el fichero inservible. Aquí la
 *     edición se hace CONTANDO LLAVES.
 *  2. La búsqueda va ACOTADA al contenedor RAÍZ y, dentro de él, a las claves
 *     de primer nivel. ~/.claude.json tiene "ae-mcp" dos veces (contador de uso
 *     y servidor real) y un "mcpServers" por proyecto.
 *  3. El texto original se conserva VERBATIM. Quitar y reponer una entrada
 *     devuelve el fichero byte a byte como estaba, con sus comentarios.
 *  4. Escritura atómica (temporal + fsync + rename) y copias con rotación.
 */
import fs from "node:fs";
import path from "node:path";

/* ── comentarios y cadenas ─────────────────────────────────────────────────
   Un stripper que quita "//" dentro de una cadena rompe las URLs. Este
   respeta cadenas, escapes y comentarios de bloque. */
export function stripJsonc(src) {
  let out = "";
  let i = 0;
  let inStr = false;
  let esc = false;
  while (i < src.length) {
    const c = src[i];
    const c2 = src[i + 1];
    if (inStr) {
      out += c;
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      i++;
      continue;
    }
    if (c === '"') {
      inStr = true;
      out += c;
      i++;
      continue;
    }
    if (c === "/" && c2 === "/") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && c2 === "*") {
      i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

export function hasComments(src) {
  let i = 0;
  let inStr = false;
  let esc = false;
  while (i < src.length) {
    const c = src[i];
    const c2 = src[i + 1];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      i++;
      continue;
    }
    if (c === '"') { inStr = true; i++; continue; }
    if (c === "/" && c2 === "/") return true;
    if (c === "/" && c2 === "*") return true;
    i++;
  }
  return false;
}

/* La primera llave de un JSON/JSONC, saltando comentarios y cadenas. Un
   comentario de cabecera con una "{" dentro inutilizaba la herramienta
   entera: todo se rompía de forma silenciosa. */
export function firstJsonBrace(src) {
  let i = 0;
  let inStr = false;
  let esc = false;
  while (i < src.length) {
    const c = src[i];
    const c2 = src[i + 1];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      i++;
      continue;
    }
    if (c === '"') { inStr = true; i++; continue; }
    if (c === "/" && c2 === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (c === "/" && c2 === "*") { i += 2; while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) i++; i += 2; continue; }
    if (c === "{") return i;
    i++;
  }
  return -1;
}

/* ── lectura tolerante ───────────────────────────────────────────────────── */
export function readJsonFile(f) {
  return JSON.parse(stripTrailingCommas(stripJsonc(fs.readFileSync(f, "utf8"))));
}

/* Una coma final ("a": 1,) es habitual en .jsonc. JSON.parse la rechaza y
   hacía que install creyera que la entrada no existía: la reinsertaba y
   dejaba la clave DUPLICADA. */
export function stripTrailingCommas(src) {
  let out = "";
  let inStr = false;
  let esc = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      out += c;
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; out += c; continue; }
    if (c === ",") {
      const rest = src.slice(i + 1);
      if (/^\s*[}\]]/.test(rest)) continue;   // coma final: se quita
    }
    out += c;
  }
  return out;
}

/* ── escritura atómica ──────────────────────────────────────────────────────
   Escribir encima trunca el fichero: si el proceso muere a mitad, el cliente
   se queda sin configuración. Se escribe a un temporal, se vuelca a disco y se
   renombra (el rename es atómico en POSIX). */
export function writeAtomic(f, content) {
  const dir = path.dirname(f);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, `.${path.basename(f)}.tmp.${process.pid}`);
  // Se conservan los permisos del original: un 600 (configuración de Gemini o
  // de Claude Code) se convertía en 644 al renombrar el temporal.
  let mode = 0o644;
  try { mode = fs.statSync(f).mode & 0o777; } catch { /* el fichero es nuevo */ }
  const fd = fs.openSync(tmp, "w", mode);
  try {
    fs.writeSync(fd, content);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmp, f);
}

/* Copia con resolución de milisegundos y rotación: dos escrituras en el
   mismo segundo no pueden pisarse, y las copias no se acumulan sin fin. */
export function backupFile(f, keep = 10) {
  try {
    const d = new Date();
    const p = (n, w = 2) => String(n).padStart(w, "0");
    const stamp =
      `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-` +
      `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-` +
      `${p(d.getMilliseconds(), 3)}`;
    let name = `${f}.bak.${stamp}`;
    let n = 1;
    while (fs.existsSync(name)) name = `${f}.bak.${stamp}-${n++}`;
    fs.copyFileSync(f, name);
    // rotación: se quedan las `keep` copias más recientes
    const all = fs
      .readdirSync(path.dirname(f))
      .filter((x) => x.startsWith(path.basename(f) + ".bak."))
      .map((x) => path.join(path.dirname(f), x))
      .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
    for (const old of all.slice(keep)) {
      try { fs.unlinkSync(old); } catch { /* ya no está */ }
    }
    return true;
  } catch {
    return false;
  }
}

/* ── edición de entradas JSON ─────────────────────────────────────────────── */

/* Localiza el contenedor RAÍZ por su ruta de claves: ["mcp","servers"]. */
export function rootContainer(src, path) {
  const rootOpen = firstJsonBrace(src);
  if (rootOpen === -1) return null;
  const rootClose = matchBrace(src, rootOpen);
  if (rootClose === -1) return null;
  let inner = src.slice(rootOpen + 1, rootClose);
  let base = rootOpen + 1;   // offset absoluto del interior actual
  let keyStart = rootOpen;
  for (const name of path) {
    const hit = depthZeroKey(inner, name);
    if (!hit) return null;
    const close = matchBrace(inner, hit.open);
    if (close === -1) return null;
    keyStart = base + hit.keyStart;
    base = base + hit.open + 1;
    inner = inner.slice(hit.open + 1, close);
  }
  return { keyStart, open: base - 1, close: base + inner.length, text: inner };
}

/* Busca "name": { en el primer nivel del interior dado (profundidad 0). */
function depthZeroKey(inner, name) {
  const keyRe = new RegExp(`^"${escapeRe(name)}"\\s*:\\s*\\{`);
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') {
      if (depth === 0) {
        const m = keyRe.exec(inner.slice(i));
        if (m) return { keyStart: i, open: i + m[0].lastIndexOf("{") };
      }
      inStr = true;
      continue;
    }
    if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") depth--;
  }
  return null;
}

/* El índice de la llave que cierra a la que abre en `open`, o -1. */
export function matchBrace(src, open) {
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; continue; }
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/* Rango de una entrada: desde su llave hasta la llave que cierra su objeto. */
export function jsonEntryRange(src, name, path) {
  const c = rootContainer(src, path);
  if (!c) return null;
  const hit = depthZeroKey(c.text, name);
  if (!hit) return null;
  const close = matchBrace(c.text, hit.open);
  if (close === -1) return null;
  return {
    keyStart: c.open + 1 + hit.keyStart,
    open: c.open + 1 + hit.open,
    close: c.open + 1 + close,
    text: c.text.slice(hit.open, close + 1),
    container: c,
  };
}

/* Nombre de la entrada hermana que precede a la que empieza en `offset`
   (relativo al interior del contenedor). Sólo se consideran las claves de
   PRIMER nivel: una regex simple tomaba "env" (que está anidado dentro de la
   hermana anterior) y la reinserción acababa en el sitio equivocado. */
export function prevSiblingKey(containerText, offset) {
  let depth = 0;
  let inStr = false;
  let esc = false;
  let last = null;
  for (let i = 0; i < containerText.length && i < offset; i++) {
    const c = containerText[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') {
      if (depth === 0) {
        // Se acepta CUALQUIER valor: objeto, array o escalar. Antes sólo se
        // aceptaban los objetos, así que una hermana escalar ("x": 1) hacía
        // perder el ancla y la reinserción acababa al principio del contenedor.
        const m = /^"([^"]+)"\s*:/.exec(containerText.slice(i));
        if (m) last = m[1];
      }
      inStr = true;
      continue;
    }
    if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") depth = Math.max(0, depth - 1);
  }
  return last;
}

/* Posición justo después del VALOR de una clave de primer nivel. Hace falta
   para las anclas: una hermana escalar ("x": 1) no tiene llave de cierre, y
   buscar su "}" devolvía null → la reinserción acababa al principio del
   contenedor y el fichero no volvía a ser el de antes. */
export function anchorEnd(src, name, path) {
  const c = rootContainer(src, path);
  if (!c) return null;
  const hit = depthZeroKeyAny(c.text, name);
  if (!hit) return null;
  const rest = c.text.slice(hit.valueStart);
  const ws = rest.match(/^\s*/)[0];
  const afterWs = rest.slice(ws.length);
  let valueEnd;
  if (afterWs.startsWith("{")) {
    const close = matchBrace(afterWs, 0);
    if (close === -1) return null;
    valueEnd = hit.valueStart + ws.length + close + 1;
  } else if (afterWs.startsWith("[")) {
    const close = matchBracket(afterWs, 0);
    if (close === -1) return null;
    valueEnd = hit.valueStart + ws.length + close + 1;
  } else if (afterWs.startsWith('"')) {
    // Un string debe terminar en su PROPIA comilla: la regex genérica cortaba
    // en la primera coma o llave DENTRO del texto y partía el JSON.
    let j = 1;
    let esc = false;
    for (; j < afterWs.length; j++) {
      const ch = afterWs[j];
      if (esc) { esc = false; continue; }
      if (ch === "\\") { esc = true; continue; }
      if (ch === '"') break;
    }
    if (j >= afterWs.length) return null;
    valueEnd = hit.valueStart + ws.length + j + 1;
  } else {
    const m = afterWs.match(/^[^,\n}]*/);
    valueEnd = hit.valueStart + ws.length + (m ? m[0].length : 0);
  }
  const abs = c.open + 1 + valueEnd;
  const comma = /^\s*,/.exec(src.slice(abs));
  return { end: abs, commaEnd: comma ? abs + comma[0].length : abs, hasComma: Boolean(comma) };
}

/* Localiza una clave de primer nivel sea cual sea el tipo de su valor, y
   devuelve dónde empieza el valor. */
function depthZeroKeyAny(inner, name) {
  const keyRe = new RegExp(`^"${escapeRe(name)}"\\s*:`);
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') {
      if (depth === 0) {
        const m = keyRe.exec(inner.slice(i));
        if (m) {
          const valueStart = i + m[0].length;
          return { keyStart: i, valueStart };
        }
      }
      inStr = true;
      continue;
    }
    if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") depth = Math.max(0, depth - 1);
  }
  return null;
}

/* Índice de la llave "]" que cierra a la que abre en `open`. */
function matchBracket(src, open) {
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; continue; }
    if (c === "[") depth++;
    else if (c === "]") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/* Sustituye la entrada por un texto literal (que debe incluir la llave y las
   llaves). Si newText es "", la quita llevándose su coma. */
export function replaceJsonEntry(src, name, newText, path) {
  const rng = jsonEntryRange(src, name, path);
  if (!rng) return { src, found: false, changed: false };
  let head = src.slice(0, rng.keyStart);
  let tail = src.slice(rng.close + 1);
  if (newText === "") {
    const after = /^\s*,/.exec(tail);
    if (after) tail = tail.slice(after[0].length);
    else {
      const before = /,\s*$/.exec(head);
      if (before) head = head.slice(0, head.length - before[0].length);
    }
    // Y la sangría de la línea: si al quitarla la línea queda sólo con
    // espacios, desaparece entera — incluido el salto de línea que la
    // precedía, o el fichero queda con una línea en blanco de más.
    const lineStart = head.lastIndexOf("\n") + 1;
    if (/^[ \t]*$/.test(head.slice(lineStart))) {
      const prevNl = head.lastIndexOf("\n", lineStart - 1);
      head = prevNl === -1 ? head.slice(0, lineStart) : head.slice(0, prevNl);
    }
    return { src: head + tail, found: true, changed: true };
  }
  const replaced = head + newText + tail;
  return { src: replaced, found: true, changed: replaced !== src };
}

export function removeJsonEntry(src, name, path) {
  return replaceJsonEntry(src, name, "", path);
}

/* Crea el contenedor MCP si no existe (un cliente recién estrenado no lo
   tiene): sin esto, install decía "no se encontró la clave mcpServers",
   no instalaba nada y salía con código 0: tres de cinco clientes sin
   servidores y el Señor creyendo que estaba todo bien. */
export function ensureContainer(src, path) {
  if (rootContainer(src, path)) return { src, created: false };
  // Se localiza el prefijo más largo que YA existe y se compone el resto de
  // la cadena de dentro hacia fuera: para ["mcp","servers"] sin "mcp" se
  // inserta '"mcp": { "servers": {} }'. Antes sólo se creaba un nivel, y un
  // OpenCode recién instalado (sin clave "mcp") no recibía nada.
  let existe = 0;
  for (let k = path.length; k >= 1; k--) {
    if (rootContainer(src, path.slice(0, k))) { existe = k; break; }
  }
  // De dentro hacia fuera: el nivel más interno es un objeto vacío.
  let texto = "";
  for (let k = path.length - 1; k >= existe; k--) {
    texto = `${JSON.stringify(path[k])}: {${texto}}`;
  }
  if (existe === 0) {
    const rootOpen = firstJsonBrace(src);
    const rootClose = matchBrace(src, rootOpen);
    if (rootOpen === -1 || rootClose === -1) return { src, created: false };
    const cola = src.slice(rootOpen + 1, rootClose);
    const coma = cola.trim().length > 0 ? "," : "";
    return {
      src: src.slice(0, rootOpen + 1) + `\n  ${texto}${coma}\n` + src.slice(rootOpen + 1),
      created: true,
    };
  }
  const parent = rootContainer(src, path.slice(0, existe));
  if (!parent) return { src, created: false };
  const cola = src.slice(parent.open + 1, parent.close);
  const coma = cola.trim().length > 0 ? "," : "";
  return {
    src: src.slice(0, parent.open + 1) + `\n  ${texto}${coma}\n` + src.slice(parent.open + 1),
    created: true,
  };
}

/* ── candado del vault, compartido por la puerta y el instalador ─────────
   Ambos toman el MISMO candado: si el instalador escribiera el fichero de
   un cliente fuera del candado, un 'defer' simultáneo podría dejar el vault
   diciendo "diferido" con el servidor vivo en el fichero (medido: 16-48% de
   las corridas). */
export function withVaultLock(vaultPath, fn) {
  const lock = vaultPath + ".lock";
  fs.mkdirSync(path.dirname(vaultPath), { recursive: true });
  let adquirido = false;
  for (let i = 0; i < 100; i++) {
    try {
      const fd = fs.openSync(lock, "wx");
      fs.writeSync(fd, String(process.pid));
      fs.closeSync(fd);
      adquirido = true;
      break;
    } catch {
      // ¿es un candado caducado? (dueño muerto o sin PID y mayor de 2 s)
      try {
        const st = fs.statSync(lock);
        const raw = fs.readFileSync(lock, "utf8").trim();
        const pid = Number(raw);
        let vivo = false;
        if (raw && Number.isInteger(pid) && pid > 0 && pid !== process.pid) {
          try { process.kill(pid, 0); vivo = true; } catch { vivo = false; }
        }
        if (!vivo && Date.now() - st.mtimeMs > 2000) {
          fs.unlinkSync(lock);
          continue;
        }
      } catch { /* ya no está */ }
      sleepSync(50);
    }
  }
  if (!adquirido) throw new Error("no se pudo bloquear el vault");
  try {
    return fn();
  } finally {
    try { fs.unlinkSync(lock); } catch { /* ya no está */ }
  }
}

/* Espera síncrona corta, sin dependencias. */
function sleepSync(ms) {
  const sab = new SharedArrayBuffer(4);
  Atomics.wait(new Int32Array(sab), 0, 0, ms);
}

/* Inserta una entrada en el contenedor raíz. Si el contenedor está vacío, se
   inserta SIN coma (un "{}," dejaría el JSON inválido). */
export function insertJsonEntry(src, name, entryText, path) {
  const c = rootContainer(src, path);
  if (!c) return { src, found: false, changed: false };
  // Si la entrada YA existe, no se inserta otra: una clave duplicada deja el
  // fichero con dos definiciones y gana la equivocada.
  if (jsonEntryRange(src, name, path)) {
    return { src, found: false, changed: false, exists: true };
  }
  const empty = c.text.trim().length === 0;
  const indent = c.text.match(/\n([ \t]*)"/);
  const ind = indent ? indent[1] : "      ";
  const ins = `\n${ind}${entryText}` + (empty ? "\n" : ",");
  const at = c.open + 1;
  return { src: src.slice(0, at) + ins + src.slice(at), found: true, changed: true };
}

/* Inserta una entrada justo después de la hermana `anchor` (o al principio
   del contenedor si no hay ancla). Devuelve el fichero con la entrada puesta. */
export function insertJsonEntryAfter(src, anchor, entryText, path, indent) {
  const c = rootContainer(src, path);
  if (!c) return { src, found: false, changed: false };
  let at = c.open + 1;
  let hadComma = false;
  if (anchor) {
    const a = anchorEnd(src, anchor, path);
    if (a) {
      at = a.hasComma ? a.commaEnd : a.end;
      hadComma = a.hasComma;
    }
  }
  // Insertar al PRINCIPIO del contenedor: no va coma delante, o el fichero
  // queda con '{"mcpServers": {,' y no parsea. La coma inicial sólo hace
  // falta cuando hay ancla y la ancla no traía coma.
  const atStart = at === c.open + 1;
  const sep = hadComma || atStart ? "" : ",";
  // La sangría es la de las ENTRADAS del contenedor, no la de la línea del
  // contenedor. Si no se conoce, se deduce de la primera entrada hermana.
  let ind = indent;
  if (ind === undefined) {
    const m = c.text.match(/\n([ \t]*)"/);
    ind = m ? m[1] : indentOf(src, at);
  }
  // Si no queda ninguna ENTRADA detrás, NO se pone coma al final: una coma
  // suelta deja el JSON inválido.
  const rest = src.slice(at, c.close);
  const needsComma = hasDepthZeroKey(rest);
  const ins = `${sep}\n${ind}${entryText}${needsComma ? "," : ""}`;
  return { src: src.slice(0, at) + ins + src.slice(at), found: true, changed: true };
}

/* ¿Hay alguna clave de primer nivel en este fragmento? */
export function hasDepthZeroKey(text) {
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') {
      if (depth === 0 && /^"[^"]+"\s*:/.test(text.slice(i))) return true;
      inStr = true;
      continue;
    }
    if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") depth = Math.max(0, depth - 1);
  }
  return false;
}

/* Indentación con que empieza la línea donde está el índice dado. */
export function indentOf(src, index) {
  const lineStart = src.lastIndexOf("\n", index - 1) + 1;
  const m = /^[ \t]*/.exec(src.slice(lineStart));
  return m ? m[0] : "";
}

/* ── TOML ──────────────────────────────────────────────────────────────────
   Una sección va desde su cabecera hasta la siguiente línea que empieza por
   '['. El fin de fichero se reconoce con (?![\s\S]) — OJO: \Z es de PCRE y en
   JavaScript es la letra literal "Z", que dejaba la última sección invisible.
   La cabecera puede llevar comentario: [mcp_servers.X] # nota */
export function tomlSection(src, name) {
  const re = new RegExp(
    `^\\[mcp_servers\\.${escapeRe(name)}\\][ \\t]*(#.*)?\\r?\\n([\\s\\S]*?)(?=^\\[|(?![\\s\\S]))`,
    "m",
  );
  const m = re.exec(src);
  if (!m) return null;
  return { re, header: m[0].split("\n")[0], body: m[2], start: m.index, end: m.index + m[0].length };
}

export function tomlSetKey(body, key, value) {
  const re = new RegExp(`^([ \\t]*)${escapeRe(key)}\\s*=.*$`, "m");
  if (re.test(body)) return body.replace(re, `$1${key} = ${value}`);
  return `${key} = ${value}\n${body}`;
}

export function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
