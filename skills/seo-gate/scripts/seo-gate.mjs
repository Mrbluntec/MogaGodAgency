#!/usr/bin/env node
// seo-gate.mjs — puerta de validación técnica antes de dar por terminado un despliegue web.
//
// Mide lo que se puede medir sin navegador: HTML semántico, metadatos, datos estructurados,
// indexabilidad, señales de rendimiento estáticas y respuesta HTTP real.
//
// NO mide Core Web Vitals de campo (LCP, CLS, INP) ni renderiza JavaScript: para eso hace falta
// un navegador. El informe lo dice explícitamente en "no medido" en lugar de inventar un número.
//
// Uso:
//   node seo-gate.mjs <url|archivo.html|carpeta> [opciones]
//     --json                 salida JSON (para CI)
//     --fail-on error|warn|none   cuándo devolver código de salida 1 (por defecto: error)
//     --budget-kb N          presupuesto de peso HTML (por defecto 150)
//     --quiet                solo el resumen
//
// Código de salida: 0 si pasa el umbral, 1 si no, 2 si el objetivo no es alcanzable.

import { readFile, readdir, stat, mkdtemp, rm } from "node:fs/promises";
import { extname, join, resolve, isAbsolute, dirname, basename } from "node:path";
import { tmpdir } from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createServer } from "node:http";

const exec = promisify(execFile);

const argv = process.argv.slice(2);
const target = argv.find((a) => !a.startsWith("--"));
const flag = (name, def = null) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? def : argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : true;
};
const has = (name) => argv.includes(`--${name}`);

const AS_JSON = has("json");
const QUIET = has("quiet");
const FAIL_ON = flag("fail-on", "error");
const BUDGET_KB = Number(flag("budget-kb", 150));

// Modo navegador (Lighthouse). Apagado por defecto: el gate estático no necesita red.
const AS_BROWSER = has("browser");
const ALLOW_INSTALL = has("allow-install");
const DEVICE = String(flag("device", "mobile")).toLowerCase() === "desktop" ? "desktop" : "mobile";
const LH_TIMEOUT = Number(flag("lh-timeout", 180000));
const MIN_A11Y = Number(flag("min-a11y", 0.9));
const MIN_SEO = Number(flag("min-seo", 0.9));
const MIN_PERF = flag("min-perf", null) === null ? null : Number(flag("min-perf"));

if (!target) {
  console.error("Uso: node seo-gate.mjs <url|archivo.html|carpeta> [--json] [--fail-on error|warn|none]");
  console.error("     --browser [--device mobile|desktop] [--allow-install] [--min-a11y 0.9] [--min-seo 0.9] [--min-perf 0.9]");
  process.exit(2);
}

/* ---------------------------------------------------------------- utilidades */

const decode = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

const stripTags = (s) => decode(s.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

const attrs = (tag) => {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:@][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    out[m[1].toLowerCase()] = m[3] ?? m[4] ?? m[5] ?? "";
  }
  for (const m of tag.matchAll(/(?:^|\s)([a-zA-Z_:@][\w:.-]*)(?=\s|\/?>|$)/g)) {
    const k = m[1].toLowerCase();
    if (!(k in out) && k !== "meta" && k !== "link" && k !== "img" && k !== "a") out[k] = "";
  }
  return out;
};

const findings = [];
const add = (level, rule, detail, fix) =>
  findings.push({ level, rule, detail, ...(fix ? { fix } : {}) });

/* ---------------------------------------------------------------- checks HTML */

function analyzeHtml(html, ctx) {
  const headMatch = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html);
  const head = headMatch ? headMatch[1] : "";
  const body = headMatch ? html.slice(headMatch.index + headMatch[0].length) : html;
  const htmlTag = /<html\b[^>]*>/i.exec(html);
  const htmlAttrs = htmlTag ? attrs(htmlTag[0]) : {};

  // --- idioma y viewport
  if (!htmlAttrs.lang) add("error", "html-lang", "La etiqueta <html> no declara lang.", 'Añadir lang="es" (o el idioma real).');
  if (!/<meta[^>]+name=["']viewport["']/i.test(head)) {
    add("error", "viewport", "Falta meta viewport.", 'Añadir <meta name="viewport" content="width=device-width, initial-scale=1">.');
  }

  // --- title
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const titleText = title ? stripTags(title[1]) : "";
  if (!titleText) add("error", "title", "Sin <title> o vacío.", "Un título único por URL.");
  else if (titleText.length < 15) add("warn", "title", `Título corto (${titleText.length} car.): "${titleText}".`, "15–65 caracteres.");
  else if (titleText.length > 65) add("warn", "title", `Título largo (${titleText.length} car.), se truncará en SERP.`, "Máximo ~60 caracteres.");

  // --- meta description
  const descTag = /<meta[^>]+name=["']description["'][^>]*>/i.exec(head);
  const desc = descTag ? attrs(descTag[0]).content || "" : "";
  if (!desc) add("warn", "meta-description", "Sin meta description: Google inventará el fragmento.", "50–160 caracteres con la propuesta de valor.");
  else if (desc.length < 50) add("warn", "meta-description", `Meta description corta (${desc.length} car.).`, "Ampliar a 50–160.");
  else if (desc.length > 165) add("warn", "meta-description", `Meta description larga (${desc.length} car.), se cortará.`, "Máximo ~160.");

  // --- canonical
  const canonical = /<link[^>]+rel=["']canonical["'][^>]*>/i.exec(head);
  const canonHref = canonical ? attrs(canonical[0]).href || "" : "";
  if (!canonHref) add("warn", "canonical", "Sin canonical: riesgo de contenido duplicado.", "Una canonical absoluta por URL.");
  else if (!/^https?:\/\//i.test(canonHref)) add("error", "canonical", `Canonical no absoluta: "${canonHref}".`, "Usar URL absoluta con protocolo y host.");
  else if (ctx.finalUrl) {
    const norm = (u) => u.replace(/\/$/, "").replace(/^http:/, "https:");
    if (norm(canonHref) !== norm(ctx.finalUrl)) {
      add("warn", "canonical", `Canonical (${canonHref}) no coincide con la URL servida (${ctx.finalUrl}).`, "Alinear canonical con la URL canónica real.");
    }
  }

  // --- indexabilidad
  const robotsMeta = /<meta[^>]+name=["']robots["'][^>]*>/i.exec(head);
  if (robotsMeta && /noindex/i.test(attrs(robotsMeta[0]).content || "")) {
    add("error", "indexabilidad", "La página se declara noindex: no aparecerá en buscadores.", "Quitar noindex si debe posicionar.");
  }
  if (ctx.xRobotsTag && /noindex/i.test(ctx.xRobotsTag)) {
    add("error", "indexabilidad", `Cabecera X-Robots-Tag noindex: "${ctx.xRobotsTag}".`, "Revisar la configuración del servidor/CDN.");
  }

  // --- encabezados
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    text: stripTags(m[2]),
  }));
  const h1 = headings.filter((h) => h.level === 1);
  if (h1.length === 0) add("error", "h1", "Sin H1.", "Un H1 por página que describa el contenido.");
  else if (h1.length > 1) add("error", "h1", `${h1.length} H1 en la página.`, "Dejar uno solo; el resto a H2.");
  else if (!h1[0].text) add("warn", "h1", "H1 vacío.", "El H1 debe contener texto real.");
  let prev = 1;
  for (const h of headings) {
    if (h.level - prev > 1) add("warn", "jerarquia-encabezados", `Salto de H${prev} a H${h.level} en "${h.text.slice(0, 40)}".`, "No saltarse niveles.");
    prev = h.level;
  }

  // --- Open Graph y Twitter
  const metas = {};
  for (const m of head.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    const key = (a.property || a.name || "").toLowerCase();
    if (key) metas[key] = a.content || "";
  }
  for (const k of ["og:title", "og:description", "og:image"]) {
    if (!metas[k]) add("warn", "open-graph", `Falta ${k}: el enlace se compartirá sin control.`, "Añadir Open Graph completo.");
  }
  if (metas["og:image"] && !/^https?:\/\//i.test(metas["og:image"])) {
    add("error", "open-graph", "og:image no es absoluta; muchas plataformas la ignoran.", "URL absoluta de imagen ≥1200×630.");
  }
  if (!metas["twitter:card"]) add("info", "twitter-card", "Sin twitter:card.", 'Añadir summary_large_image si se comparte en X.');

  // --- datos estructurados
  const ldBlocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldBlocks.length === 0) {
    add("warn", "json-ld", "Sin datos estructurados JSON-LD.", "Schema.org acorde al tipo de página.");
  }
  ldBlocks.forEach((b, i) => {
    try {
      const data = JSON.parse(b[1]);
      const nodes = Array.isArray(data) ? data : data["@graph"] || [data];
      for (const n of [].concat(nodes)) {
        if (!n || typeof n !== "object") continue;
        if (!n["@context"]) add("warn", "json-ld", `Bloque ${i + 1}: falta @context.`, 'Añadir "@context": "https://schema.org".');
        if (!n["@type"]) add("warn", "json-ld", `Bloque ${i + 1}: falta @type.`, "Declarar el tipo schema.org.");
      }
    } catch (e) {
      add("error", "json-ld", `Bloque ${i + 1} no es JSON válido: ${e.message.slice(0, 60)}.`, "Corregir la sintaxis: un JSON-LD roto no aporta nada.");
    }
  });

  // --- imágenes
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => attrs(m[0]));
  const noAlt = imgs.filter((a) => !("alt" in a));
  if (noAlt.length) add("error", "img-alt", `${noAlt.length} de ${imgs.length} imágenes sin atributo alt.`, 'alt="" si es decorativa; texto real si informa.');
  const noDims = imgs.filter((a) => !("width" in a) || !("height" in a));
  if (noDims.length) add("warn", "img-dimensiones", `${noDims.length} imágenes sin width/height: riesgo de CLS.`, "Declarar dimensiones o aspect-ratio.");
  const noLazy = imgs.filter((a) => !("loading" in a) && !("fetchpriority" in a));
  if (noLazy.length > 2) add("warn", "img-lazy", `${noLazy.length} imágenes sin loading ni fetchpriority.`, 'loading="lazy" salvo la candidata a LCP.');

  // --- enlaces
  const anchors = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => ({
    a: attrs(m[0]),
    text: stripTags(m[2]),
  }));
  const emptyAnchors = anchors.filter((x) => !x.text && !x.a["aria-label"] && !/<img/i.test(x.a["aria-label"] || ""));
  const emptyReal = anchors.filter((x) => !x.text && !x.a["aria-label"]);
  if (emptyReal.length) add("error", "enlaces-vacios", `${emptyReal.length} enlaces sin texto ni aria-label.`, "Texto de anclaje descriptivo o aria-label.");
  const placeholders = anchors.filter((x) => /^#?$/.test(x.a.href || "") || /^javascript:/i.test(x.a.href || ""));
  if (placeholders.length) add("warn", "enlaces-placeholder", `${placeholders.length} enlaces con href vacío, "#" o javascript:.`, "Usar <button> para acciones y URL real para navegación.");

  // --- ids duplicados
  const ids = [...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
  const dupes = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  if (dupes.length) add("error", "ids-duplicados", `IDs repetidos: ${dupes.slice(0, 5).join(", ")}.`, "Cada id único: afecta a aria y a los anclajes.");

  // --- semántica de controles
  const divClicks = [...html.matchAll(/<(div|span)\b[^>]*\bonclick\s*=/gi)];
  if (divClicks.length) add("error", "semantica-controles", `${divClicks.length} div/span con onclick: no son accesibles por teclado.`, "Usar <button> o <a>.");
  const inputs = [...html.matchAll(/<(input|select|textarea)\b[^>]*>/gi)].map((m) => attrs(m[0]));
  const labelFor = new Set([...html.matchAll(/<label\b[^>]*\bfor\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]));
  const unlabeled = inputs.filter(
    (a) =>
      !["hidden", "submit", "button", "reset", "image"].includes((a.type || "text").toLowerCase()) &&
      !(a.id && labelFor.has(a.id)) &&
      !a["aria-label"] &&
      !a["aria-labelledby"]
  );
  if (unlabeled.length) add("error", "formularios", `${unlabeled.length} campos sin etiqueta asociada.`, "label[for] o aria-label en cada campo.");

  // --- landmarks
  for (const [tag, level] of [["main", "error"], ["nav", "warn"]]) {
    if (!new RegExp(`<${tag}\\b`, "i").test(html)) {
      add(level, `landmark-${tag}`, `Sin <${tag}>: estructura no declarada.`, `Envolver el contenido en <${tag}>.`);
    }
  }

  // --- iframes
  const iframes = [...html.matchAll(/<iframe\b[^>]*>/gi)].map((m) => attrs(m[0]));
  const untitled = iframes.filter((a) => !a.title);
  if (untitled.length) add("warn", "iframe-title", `${untitled.length} iframes sin title.`, "title descriptivo en cada iframe.");

  // --- hreflang
  const hreflangs = [...head.matchAll(/<link\b[^>]*\bhreflang\s*=\s*["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
  if (hreflangs.length && !hreflangs.some((l) => /x-default/i.test(l))) {
    add("info", "hreflang", "Hay hreflang sin x-default.", "Añadir x-default si hay selector de idioma.");
  }

  // --- rendimiento estático
  const blocking = [...head.matchAll(/<script\b([^>]*)>/gi)]
    .map((m) => m[1])
    .filter((a) => /\bsrc\s*=/.test(a) && !/\b(defer|async)\b/i.test(a) && !/type\s*=\s*["']module["']/i.test(a));
  if (blocking.length) add("error", "render-blocking-js", `${blocking.length} scripts bloquean el render en <head>.`, "defer, async o type=module.");
  const cssCount = (head.match(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi) || []).length;
  if (cssCount > 3) add("warn", "css-head", `${cssCount} hojas de estilo en <head>.`, "Agrupar o usar critical CSS.");
  const inlineJs = [...html.matchAll(/<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi)]
    .reduce((a, m) => a + Buffer.byteLength(m[1], "utf8"), 0);
  if (inlineJs > 60 * 1024) add("warn", "js-inline", `${(inlineJs / 1024).toFixed(0)} KB de JS inline.`, "Externalizar y diferir.");

  // --- peso
  const bytes = Buffer.byteLength(html, "utf8");
  const kb = bytes / 1024;
  if (kb > BUDGET_KB) add("warn", "peso-html", `HTML de ${kb.toFixed(0)} KB (presupuesto ${BUDGET_KB} KB).`, "Reducir marcado, contenido inline y comentarios.");

  return {
    bytes,
    headings: headings.length,
    images: imgs.length,
    links: anchors.length,
    jsonld: ldBlocks.length,
    titleLength: titleText.length,
    descLength: desc.length,
    title: titleText,
  };
}

/* ---------------------------------------------------------------- checks en vivo */

async function liveChecks(url) {
  const t0 = performance.now();
  let res;
  try {
    res = await fetch(url, { redirect: "follow", headers: { "user-agent": "seo-gate/1.0 (+quality gate)" } });
  } catch (e) {
    add("error", "http", `No se pudo alcanzar ${url}: ${e.message}.`, "Verificar DNS, red o certificado.");
    return { html: "", finalUrl: url };
  }
  const ttfb = Math.round(performance.now() - t0);

  if (!res.ok) add("error", "http", `HTTP ${res.status} en ${url}.`, "Una página que no responde 200 no posiciona.");
  if (res.redirected) add("info", "redireccion", `Redirigida a ${res.url}.`, "Comprobar que la cadena tenga un solo salto.");

  const u = new URL(res.url);
  if (u.protocol !== "https:") add("error", "https", "Servida sin HTTPS.", "Forzar HTTPS con redirección 301 y HSTS.");

  const enc = res.headers.get("content-encoding") || "";
  if (!/gzip|br|deflate/i.test(enc)) add("warn", "compresion", "Sin compresión gzip/brotli.", "Activar compresión en el servidor/CDN.");
  if (ttfb > 800) add("warn", "ttfb", `TTFB de ${ttfb} ms.`, "Objetivo < 800 ms: revisar caché y origen.");

  const ctype = res.headers.get("content-type") || "";
  if (!/text\/html/i.test(ctype)) add("warn", "content-type", `Content-Type "${ctype}".`, "Debe ser text/html con charset.");

  const xRobots = res.headers.get("x-robots-tag");
  const html = await res.text();

  // robots.txt y sitemap
  try {
    const rb = await fetch(new URL("/robots.txt", u), { headers: { "user-agent": "seo-gate/1.0" } });
    if (!rb.ok) add("warn", "robots.txt", `robots.txt devuelve ${rb.status}.`, "Publicar robots.txt con referencia al sitemap.");
    else {
      const txt = await rb.text();
      if (!/sitemap:\s*\S+/i.test(txt)) add("warn", "robots.txt", "robots.txt sin línea Sitemap.", "Añadir Sitemap: https://…/sitemap.xml");
      if (/disallow:\s*\/\s*$/im.test(txt)) add("error", "robots.txt", "robots.txt bloquea todo el sitio (Disallow: /).", "Revisar: el sitio no se indexará.");
    }
  } catch { add("info", "robots.txt", "No se pudo comprobar robots.txt.", ""); }

  try {
    const sm = await fetch(new URL("/sitemap.xml", u), { headers: { "user-agent": "seo-gate/1.0" } });
    if (!sm.ok) add("warn", "sitemap", `sitemap.xml devuelve ${sm.status}.`, "Publicar sitemap.xml.");
    else {
      const xml = await sm.text();
      const count = (xml.match(/<loc>/g) || []).length;
      if (count === 0) add("warn", "sitemap", "sitemap.xml sin entradas <loc>.", "Generar URLs reales.");
      else add("info", "sitemap", `${count} URLs en sitemap.`, "");
    }
  } catch { add("info", "sitemap", "No se pudo comprobar sitemap.xml.", ""); }

  return { html, finalUrl: res.url, xRobotsTag: xRobots, status: res.status, ttfb, encoding: enc };
}

/* ---------------------------------------------------------------- navegador */

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

async function findChrome() {
  for (const p of CHROME_CANDIDATES) {
    const s = await stat(p).catch(() => null);
    if (s && s.isFile()) return p;
  }
  return null;
}

async function npxProbe(pkg) {
  const args = ALLOW_INSTALL ? ["--yes", pkg, "--version"] : ["--no-install", pkg, "--version"];
  try {
    const { stdout } = await exec("npx", args, { timeout: ALLOW_INSTALL ? 240000 : 20000, maxBuffer: 8 << 20 });
    const line = String(stdout).trim().split("\n").find((l) => /\d/.test(l));
    return line || "instalado";
  } catch {
    return null;
  }
}

async function runLighthouse(url, chrome, workdir) {
  const out = join(workdir, "lighthouse.json");
  const args = [
    ALLOW_INSTALL ? "--yes" : "--no-install",
    "lighthouse",
    url,
    "--quiet",
    "--only-categories=performance,accessibility,seo,best-practices",
    "--output=json",
    `--output-path=${out}`,
    "--chrome-flags=--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage",
    "--max-wait-for-load=45000",
    ...(DEVICE === "desktop" ? ["--preset=desktop"] : []),
  ];
  await exec("npx", args, {
    timeout: LH_TIMEOUT,
    maxBuffer: 32 << 20,
    env: { ...process.env, CHROME_PATH: chrome },
  });
  return JSON.parse(await readFile(out, "utf8"));
}

function browserReport(lh) {
  const categories = {};
  for (const [id, c] of Object.entries(lh.categories || {})) {
    categories[id] = typeof c.score === "number" ? c.score : null;
  }

  const METRICS = [
    ["largest-contentful-paint", "LCP", 2500, 4000],
    ["cumulative-layout-shift", "CLS", 0.1, 0.25],
    ["total-blocking-time", "TBT", 200, 600],
    ["first-contentful-paint", "FCP", 1800, 3000],
    ["speed-index", "SI", 3400, 5800],
  ];
  const metrics = [];
  for (const [id, label, good, poor] of METRICS) {
    const a = lh.audits?.[id];
    if (!a || typeof a.numericValue !== "number") continue;
    metrics.push({
      id,
      label,
      value: Math.round(a.numericValue * 1000) / 1000,
      display: a.displayValue || String(a.numericValue),
      rating: a.numericValue <= good ? "bueno" : a.numericValue <= poor ? "mejorable" : "pobre",
    });
  }

  // Sólo auditorías con peso en su categoría, evaluables y suspensas.
  // Un `manual` o `notApplicable` no es un hallazgo: es una casilla sin medir.
  const order = ["performance", "accessibility", "seo", "best-practices"];
  const findings = [];
  const seen = new Set();
  for (const cid of order) {
    const cat = lh.categories?.[cid];
    if (!cat) continue;
    for (const ref of cat.auditRefs || []) {
      if (!ref.weight || seen.has(ref.id)) continue;
      const a = lh.audits?.[ref.id];
      if (!a || typeof a.score !== "number" || a.score === 1) continue;
      if (a.scoreDisplayMode === "notApplicable" || a.scoreDisplayMode === "manual") continue;
      seen.add(ref.id);
      findings.push({
        level: a.score === 0 ? "error" : "warn",
        rule: `lh:${cid}`,
        audit: ref.id,
        detail: `${a.title}${a.displayValue ? ` — ${a.displayValue}` : ""}`,
        fix: (a.description || "")
          .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
          .split(/(?<=\.)\s/)[0]
          .slice(0, 200),
      });
    }
  }

  return {
    version: lh.lighthouseVersion,
    formFactor: lh.configSettings?.formFactor === "desktop" ? "desktop" : "mobile",
    url: lh.finalDisplayedUrl || lh.finalUrl || null,
    categories,
    metrics,
    findings,
  };
}

/* Servidor estático efímero: Lighthouse necesita HTTP, no file://. */
const MIME = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".pdf": "application/pdf",
  ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg",
};

async function serveDir(root, entry) {
  const base = resolve(root);
  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
      const rel = pathname.endsWith("/") ? `${pathname}${entry}` : pathname;
      const file = resolve(base, `.${rel}`);
      if (file !== base && !file.startsWith(base + "/")) {
        res.writeHead(403, { "content-type": "text/plain" }).end("403");
        return;
      }
      const s = await stat(file).catch(() => null);
      if (!s || !s.isFile()) {
        res.writeHead(404, { "content-type": "text/plain" }).end("404");
        return;
      }
      res.writeHead(200, {
        "content-type": MIME[extname(file).toLowerCase()] || "application/octet-stream",
        "cache-control": "no-store",
      });
      res.end(await readFile(file));
    } catch {
      res.writeHead(500, { "content-type": "text/plain" }).end("500");
    }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}/`,
    close: () => new Promise((r) => server.close(r)),
  };
}

/* ---------------------------------------------------------------- ejecución */

async function collectFiles(path) {
  const s = await stat(path).catch(() => null);
  if (!s) return [];
  if (s.isFile()) return [path];
  const out = [];
  for (const e of await readdir(path, { withFileTypes: true })) {
    if (["node_modules", ".git", "dist", "build", ".next", ".astro"].includes(e.name)) continue;
    const p = join(path, e.name);
    if (e.isDirectory()) out.push(...(await collectFiles(p)));
    else if ([".html", ".htm"].includes(extname(e.name).toLowerCase())) out.push(p);
  }
  return out;
}

const isUrl = /^https?:\/\//i.test(target);
let pages = [];
let live = null;
let liveFindings = [];

if (isUrl) {
  live = await liveChecks(target);
  liveFindings = [...findings];
  pages = [{ label: target, html: live.html, ctx: { finalUrl: live.finalUrl, xRobotsTag: live.xRobotsTag } }];
} else {
  const abs = isAbsolute(target) ? target : resolve(process.cwd(), target);
  const files = await collectFiles(abs);
  if (!files.length) {
    console.error(`✗ No hay .html en ${target}`);
    process.exit(2);
  }
  for (const f of files) {
    pages = pages.concat({ label: f.replace(abs, "."), html: await readFile(f, "utf8"), ctx: {} });
  }
}

// Un solo conjunto de hallazgos por página, para no mezclar culpables
const perPage = [];
for (const p of pages) {
  findings.length = 0;
  if (liveFindings.length) findings.push(...liveFindings);
  const stats = analyzeHtml(p.html, p.ctx || {});
  perPage.push({ label: p.label, stats, findings: [...findings] });
}

// Modo navegador: se comprueban las herramientas ANTES de gastar dos minutos.
let browser = null;
let browserProbe = null;
if (AS_BROWSER) {
  const chrome = await findChrome();
  if (!chrome) {
    console.error("✗ --browser requiere un navegador Chromium instalado.");
    console.error("  Instalar Chrome o exportar CHROME_PATH=/ruta/al/ejecutable");
    process.exit(2);
  }
  const lhVersion = await npxProbe("lighthouse");
  if (!lhVersion) {
    console.error("✗ Lighthouse no está disponible.");
    console.error("  npm i -g lighthouse          (o repetir con --allow-install)");
    console.error("  Sin navegador no se miden LCP, CLS, INP ni accesibilidad real: el informe no inventará cifras.");
    process.exit(2);
  }
  browserProbe = { chrome, lhVersion };

  let url = target;
  let staticServer = null;
  if (!isUrl) {
    const abs = isAbsolute(target) ? target : resolve(process.cwd(), target);
    const s = await stat(abs).catch(() => null);
    if (!s) {
      console.error(`✗ No existe ${target}`);
      process.exit(2);
    }
    const root = s.isDirectory() ? abs : dirname(abs);
    const entry = s.isDirectory() ? "index.html" : basename(abs);
    staticServer = await serveDir(root, entry);
    url = staticServer.url;
  }

  const workdir = await mkdtemp(join(tmpdir(), "seo-gate-"));
  try {
    const lh = await runLighthouse(url, chrome, workdir);
    browser = browserReport(lh);
    browser.target = url;
  } catch (e) {
    const msg = String(e.stderr || e.message || e).split("\n").filter(Boolean).slice(-3).join("\n  ");
    console.error(`✗ Lighthouse falló.\n  ${msg}`);
    process.exit(2);
  } finally {
    await rm(workdir, { recursive: true, force: true }).catch(() => {});
    if (staticServer) await staticServer.close().catch(() => {});
  }
}

const staticErrors = perPage.flatMap((p) => p.findings).filter((f) => f.level === "error");
const staticWarns = perPage.flatMap((p) => p.findings).filter((f) => f.level === "warn");
const staticInfos = perPage.flatMap((p) => p.findings).filter((f) => f.level === "info");
const lhFindings = browser ? browser.findings : [];
const errors = [...staticErrors, ...lhFindings.filter((f) => f.level === "error")];
const warns = [...staticWarns, ...lhFindings.filter((f) => f.level === "warn")];
const infos = [...staticInfos];

// Peso distinto: Lighthouse ya agrupa por categoría y hundiría la nota con diez hallazgos menores.
const score = Math.max(
  0,
  Math.min(100, 100 - staticErrors.length * 8 - staticWarns.length * 2 - lhFindings.filter((f) => f.level === "error").length * 3 - lhFindings.filter((f) => f.level === "warn").length)
);

const notMeasured = browser
  ? ["conformidad WCAG completa (Lighthouse evalúa ~50 reglas axe, no todas)", "INP de campo (solo laboratorio)"]
  : ["LCP", "CLS", "INP", "TBT", "render con JavaScript", "conformidad WCAG completa (se activa con --browser)"];

/* ---------------------------------------------------------------- informe */

if (AS_JSON) {
  console.log(JSON.stringify({
    target,
    generated: new Date().toISOString(),
    pages: perPage,
    summary: { errors: errors.length, warnings: warns.length, infos: infos.length, score },
    live: live ? { status: live.status, ttfb: live.ttfb, encoding: live.encoding, finalUrl: live.finalUrl } : null,
    browser,
    notMeasured,
  }, null, 2));
} else {
  const icon = { error: "✗", warn: "!", info: "·" };
  console.log(`\nseo-gate · ${target}`);
  if (live) console.log(`HTTP ${live.status} · TTFB ${live.ttfb} ms · ${live.encoding || "sin compresión"} · ${live.finalUrl}`);
  console.log("");

  for (const p of perPage) {
    if (perPage.length > 1) console.log(`── ${p.label}`);
    if (!QUIET) {
      const order = { error: 0, warn: 1, info: 2 };
      const sorted = [...p.findings].sort((a, b) => order[a.level] - order[b.level]);
      for (const f of sorted) {
        console.log(`  ${icon[f.level]} ${f.rule.padEnd(22)} ${f.detail}`);
        if (f.fix && f.level !== "info") console.log(`    ${" ".repeat(24)}→ ${f.fix}`);
      }
      if (!p.findings.length) console.log("  ✓ sin hallazgos");
      const s = p.stats;
      console.log(`    ${s.headings} encabezados · ${s.images} imágenes · ${s.links} enlaces · ${s.jsonld} bloques JSON-LD · HTML ${(s.bytes / 1024).toFixed(0)} KB`);
      console.log("");
    }
  }

  if (browser) {
    const pct = (x) => (typeof x === "number" ? (x * 100).toFixed(0) : "—");
    const c = browser.categories;
    console.log(`── navegador · Lighthouse ${browser.version} · ${browser.formFactor === "desktop" ? "escritorio" : "móvil emulado"}`);
    console.log(`  rendimiento ${pct(c.performance)} · accesibilidad ${pct(c.accessibility)} · SEO ${pct(c.seo)} · buenas prácticas ${pct(c["best-practices"])}`);
    if (browser.metrics.length) {
      console.log(`  ${browser.metrics.map((m) => `${m.label} ${m.display} (${m.rating})`).join(" · ")}`);
    }
    if (!QUIET) {
      console.log("");
      const shown = lhFindings.slice(0, 20);
      for (const f of shown) {
        console.log(`  ${icon[f.level]} ${f.rule.padEnd(22)} ${f.detail}`);
        if (f.fix && f.level !== "info") console.log(`    ${" ".repeat(24)}→ ${f.fix}`);
      }
      if (!lhFindings.length) console.log("  ✓ ninguna auditoría suspensa con peso");
      if (lhFindings.length > shown.length) {
        console.log(`  … ${lhFindings.length - shown.length} hallazgos más; el informe completo está en --json`);
      }
    }
    console.log("");
  }

  console.log(`  ${errors.length} errores · ${warns.length} avisos · ${infos.length} notas · puntuación ${score}/100`);
  console.log(`  No medido: ${notMeasured.join(", ")}.${browser ? "" : " Activar con --browser."}\n`);
}

const staticFailing = FAIL_ON === "warn" ? staticErrors.length + staticWarns.length : staticErrors.length;
let browserFailing = 0;
if (browser && FAIL_ON !== "none") {
  const c = browser.categories;
  if (typeof c.accessibility === "number" && c.accessibility < MIN_A11Y) browserFailing++;
  if (typeof c.seo === "number" && c.seo < MIN_SEO) browserFailing++;
  if (MIN_PERF !== null && typeof c.performance === "number" && c.performance < MIN_PERF) browserFailing++;
  if (browserFailing && !AS_JSON) {
    const why = [];
    if (typeof c.accessibility === "number" && c.accessibility < MIN_A11Y) why.push(`accesibilidad ${c.accessibility.toFixed(2)} < ${MIN_A11Y}`);
    if (typeof c.seo === "number" && c.seo < MIN_SEO) why.push(`SEO ${c.seo.toFixed(2)} < ${MIN_SEO}`);
    if (MIN_PERF !== null && typeof c.performance === "number" && c.performance < MIN_PERF) why.push(`rendimiento ${c.performance.toFixed(2)} < ${MIN_PERF}`);
    console.log(`  ✗ puerta en navegador: ${why.join(" · ")}\n`);
  }
}

process.exit(FAIL_ON === "none" ? 0 : staticFailing + browserFailing >= 1 ? 1 : 0);
