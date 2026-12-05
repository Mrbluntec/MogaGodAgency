#!/usr/bin/env node
// memory-vector.mjs — memoria vectorial por cliente, sin dependencias ni modelos externos.
//
// QUÉ ES Y QUÉ NO ES, sin adornos:
//   · Es un índice vectorial LÉXICO: cada fragmento se convierte en un vector disperso de 1024
//     dimensiones mediante hashing de términos (FNV-1a) con peso tf-idf. La similitud es coseno.
//   · NO es un embedding neuronal. No descarga modelos, no llama a una API y no "entiende" el
//     lenguaje: encuentra fragmentos que comparten vocabulario, con orden por relevancia.
//   · Es suficiente para que un agente, al entrar en un cliente, recupere el estado del proyecto sin
//     cargar todos los archivos. Y es reproducible: mismo corpus, mismo índice.
//
// Uso:
//   node scripts/memory-vector.mjs reindex <cliente|--all>
//   node scripts/memory-vector.mjs search <cliente|--all> "<consulta>" [--limit N] [--json]
//   node scripts/memory-vector.mjs status [cliente]

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join, relative, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE = process.env.AI_AGENCY_CORE || join(HERE, "..");
const CLIENTS = join(CORE, "clients");
const LIBRARY = join(CORE, "library");   // corpus transversal (patrones visuales y conceptuales)

const DIM = 1024;
const CHUNK = 900;      // caracteres por fragmento
const OVERLAP = 150;    // solape entre fragmentos para no cortar ideas
const INDEX_VERSION = 1;

const STOP = new Set(("de la que el en los del las un una unos unas y o u a ante con contra para por segun sin so sobre tras durante mediante entre hacia hasta desde es son esta estan este esta estos estas fue fueron ser estar ha han hay como mas pero si no al lo le les nos se su sus mi mis tu tus te me con sin muy todo toda todos todas otro otra otros otras mismo misma cuando donde porque aunque tambien solo cada cual quien quienes cuyo cuya the and for with from into over under between about after before during of to in on at by or as is are was were be been being this that these those it its their our your his her not no but if then than so such can could should would may might will just also more most other some any each both few many much own same very only own too s t don now").split(/\s+/));

const norm = (s) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function tokens(text) {
  const out = [];
  for (const raw of norm(text).split(/[^a-z0-9áéíóúñ]+/)) {
    if (raw.length < 3 || raw.length > 40) continue;
    if (STOP.has(raw)) continue;
    if (/^\d+$/.test(raw)) continue;
    // Stem ligero: plurales en -s y -es. Sin diccionario no hay lematización, pero esto ya evita
    // que "colores" y "color" sean términos distintos.
    let t = raw;
    if (t.length > 4 && /es$/.test(t)) t = t.slice(0, -2);
    else if (t.length > 3 && /s$/.test(t)) t = t.slice(0, -1);
    out.push(t);
  }
  return out;
}

function fnv(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function embedTerms(terms, idf) {
  const tf = new Map();
  for (const t of terms) tf.set(t, (tf.get(t) || 0) + 1);
  const vec = new Map();
  for (const [t, c] of tf) {
    const w = (1 + Math.log(c)) * (idf ? idf.get(t) || 1 : 1);
    const h = fnv(t);
    const dim = h % DIM;
    const sign = (fnv(t + "#") & 1) ? 1 : -1;
    vec.set(dim, (vec.get(dim) || 0) + sign * w);
  }
  let normSq = 0;
  for (const v of vec.values()) normSq += v * v;
  const n = Math.sqrt(normSq) || 1;
  const sparse = {};
  for (const [d, v] of vec) sparse[d] = +(v / n).toFixed(5);
  return sparse;
}

function chunkify(text) {
  const chunks = [];
  const paragraphs = text.split(/\n{2,}/);
  let buf = "";
  let start = 0;
  let offset = 0;
  for (const p of paragraphs) {
    if (buf.length + p.length + 2 > CHUNK && buf) {
      chunks.push({ text: buf.trim(), start, end: start + buf.length });
      const tail = buf.slice(-OVERLAP);
      buf = tail + "\n\n" + p;
      start = offset - tail.length;
    } else {
      buf = buf ? buf + "\n\n" + p : p;
    }
    offset += p.length + 2;
  }
  if (buf.trim()) chunks.push({ text: buf.trim(), start: Math.max(0, start), end: offset });
  return chunks.filter((c) => c.text.length > 40);
}

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "memory") continue;
    const p = join(dir, e.name);
    // statSync sigue symlinks: los PROJECT_MAP enlazados desde clientes/projects/ entran al índice.
    let st; try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) walk(p, out);
    else if (st.isFile() && /\.(md|txt)$/i.test(e.name)) out.push(p);
  }
  return out;
}

function clientBase(client) {
  return client === "library" ? LIBRARY : join(CLIENTS, client);
}

function clientDirs() {
  const dirs = [];
  if (existsSync(CLIENTS)) {
    for (const e of readdirSync(CLIENTS, { withFileTypes: true }))
      if (e.isDirectory() && !e.name.startsWith("_")) dirs.push(e.name);
  }
  // La biblioteca de patrones es transversal: se indexa como un corpus más.
  try { if (statSync(LIBRARY).isDirectory()) dirs.unshift("library"); } catch {}
  return dirs;
}

function indexFile(client) {
  return join(clientBase(client), "memory", "index.json");
}

function reindex(client) {
  const dir = clientBase(client);
  if (!existsSync(dir)) { console.error(`✗ cliente inexistente: ${client}`); return null; }
  const files = walk(dir);
  const raw = [];
  for (const f of files) {
    let text = "";
    try { text = readFileSync(f, "utf8"); } catch { continue; }
    for (const c of chunkify(text)) {
      raw.push({
        client,
        file: relative(CORE, f),
        start: c.start,
        end: c.end,
        text: c.text,
        terms: tokens(c.text),
      });
    }
  }
  // df del corpus para idf
  const df = new Map();
  for (const c of raw) for (const t of new Set(c.terms)) df.set(t, (df.get(t) || 0) + 1);
  const N = raw.length || 1;
  const idf = new Map();
  for (const [t, d] of df) idf.set(t, Math.log((N + 1) / (d + 0.5)));

  const chunks = raw.map((c, i) => ({
    id: `${client}:${i}`,
    client,
    file: c.file,
    start: c.start,
    end: c.end,
    snippet: c.text.replace(/\s+/g, " ").slice(0, 320),
    vec: embedTerms(c.terms, idf),
  }));

  const payload = {
    version: INDEX_VERSION,
    kind: "lexical-hashed-tfidf",
    dim: DIM,
    client,
    built: new Date().toISOString(),
    files: files.length,
    chunks: chunks.length,
    idf: Object.fromEntries([...idf].map(([t, v]) => [t, +v.toFixed(4)])),
    index: chunks,
  };
  mkdirSync(join(dir, "memory"), { recursive: true });
  writeFileSync(indexFile(client), JSON.stringify(payload));
  return payload;
}

function cosine(a, b) {
  let dot = 0;
  const small = Object.keys(a).length < Object.keys(b).length ? a : b;
  const big = small === a ? b : a;
  for (const k in small) if (big[k] !== undefined) dot += small[k] * big[k];
  return dot; // ambos normalizados
}

function search(clients, query, limit = 8) {
  const qTerms = tokens(query);
  if (!qTerms.length) return [];
  const results = [];
  for (const client of clients) {
    const f = indexFile(client);
    if (!existsSync(f)) continue;
    const idx = JSON.parse(readFileSync(f, "utf8"));
    const idf = new Map(Object.entries(idx.idf || {}));
    const qv = embedTerms(qTerms, idf);
    for (const c of idx.index) {
      const s = cosine(qv, c.vec);
      if (s > 0.02) results.push({ score: +s.toFixed(4), client: c.client, file: c.file, start: c.start, end: c.end, snippet: c.snippet });
    }
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

/* ------------------------------------------------------------------- CLI */
const [cmd, a1, ...rest] = process.argv.slice(2);
const flag = (n) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : null; };
const jsonOut = rest.includes("--json");

if (cmd === "reindex") {
  const targets = a1 === "--all" || !a1 ? clientDirs() : [a1];
  if (!targets.length) { console.error("✗ no hay clientes en clients/"); process.exit(1); }
  for (const c of targets) {
    const p = reindex(c);
    if (p) console.log(`✓ ${c}: ${p.chunks} fragmentos de ${p.files} archivos → ${relative(CORE, indexFile(c))}`);
  }
} else if (cmd === "search") {
  const clients = a1 === "--all" || !a1 ? clientDirs() : [a1];
  const q = a1 === "--all" || !a1 ? rest[0] : rest[0];
  if (!q) { console.error('uso: search <cliente|--all> "<consulta>"'); process.exit(1); }
  const res = search(clients, q, Number(flag("--limit")) || 8);
  if (jsonOut) { console.log(JSON.stringify(res, null, 2)); process.exit(0); }
  if (!res.length) { console.log("sin resultados (¿índice construido? ejecute reindex)"); process.exit(0); }
  for (const r of res) {
    console.log(`\n${r.score.toFixed(3)}  ${r.client}  ${r.file}:${r.start}-${r.end}`);
    console.log(`   ${r.snippet.slice(0, 240)}`);
  }
} else if (cmd === "status") {
  const targets = a1 ? [a1] : clientDirs();
  for (const c of targets) {
    const f = indexFile(c);
    if (!existsSync(f)) { console.log(`${c}: sin índice`); continue; }
    const i = JSON.parse(readFileSync(f, "utf8"));
    console.log(`${c}: ${i.chunks} fragmentos · ${i.files} archivos · ${i.kind} · ${i.built.slice(0, 10)}`);
  }
} else {
  console.log("uso: reindex <cliente|--all> | search <cliente|--all> \"consulta\" | status [cliente]");
  process.exit(1);
}
