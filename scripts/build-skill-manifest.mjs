#!/usr/bin/env node
// build-skill-manifest.mjs — escanea skills/vendor/ y regenera manifest.json + INDEX.md.
//
// Fuente de verdad del licenciamiento: el frontmatter `license` de cada SKILL.md; si no lo
// declara, la licencia del pack del que vino (skills/vendor/.provenance.json). Sin ninguna de
// las dos, la skill queda como "no declarada" = uso local, y el índice lo dice en voz alta.
//
// Uso: node scripts/build-skill-manifest.mjs [--quiet]
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const SELF = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const VENDOR = path.join(SELF, "skills", "vendor");
const PROV_FILE = path.join(VENDOR, ".provenance.json");
const quiet = process.argv.includes("--quiet");

if (!fs.existsSync(VENDOR)) {
  console.error("✗ no existe skills/vendor/");
  process.exit(1);
}

const provenance = fs.existsSync(PROV_FILE)
  ? JSON.parse(fs.readFileSync(PROV_FILE, "utf8"))
  : {};

const walk = (dir) => {
  let files = 0;
  let bytes = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = walk(p);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += fs.statSync(p).size;
    }
  }
  return { files, bytes };
};

const frontmatter = (md) => {
  if (!md.startsWith("---")) return {};
  const body = md.split(/^---\s*$/m)[1] || "";
  const out = {};
  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = /^([a-zA-Z_-]+):\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    let v = m[2].trim().replace(/^["']|["']$/g, "");
    // Bloques YAML: `>` (plegado), `|` (literal) y sus variantes con chomping. Sin esto,
    // cientos de skills quedaban con la descripción vacía y el reparto se hacía a ciegas.
    if (/^[>|][+-]?$/.test(v)) {
      const buf = [];
      let j = i + 1;
      while (j < lines.length && (/^\s+\S/.test(lines[j]) || lines[j].trim() === "")) {
        buf.push(lines[j].trim());
        j++;
      }
      v = buf.join(" ").replace(/\s+/g, " ").trim();
      i = j - 1;
    }
    if (!(m[1] in out)) out[m[1]] = v;
  }
  return out;
};

const names = fs
  .readdirSync(VENDOR, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith(".") && !e.name.startsWith("_"))
  .map((e) => e.name)
  .sort();

const entries = [];
for (const name of names) {
  const dir = path.join(VENDOR, name);
  const skillFile = path.join(dir, "SKILL.md");
  const md = fs.existsSync(skillFile) ? fs.readFileSync(skillFile, "utf8") : "";
  const fm = frontmatter(md);
  const prov = provenance[name] || null;
  // Un frontmatter que delega ("Complete terms in LICENSE.txt") no es una licencia: si el pack
  // declara una SPDX, manda la del pack y el texto completo vive en _licenses/.
  const delegada = /^complete terms|^see license|^license\.txt$/i.test(String(fm.license || "").trim());
  // Skill local que delega en su archivo: se identifica la licencia leyéndola, no adivinándola.
  let sniffed = "";
  if (delegada && !prov) {
    for (const cand of ["LICENSE.txt", "LICENSE", "LICENSE.md"]) {
      const licPath = path.join(dir, cand);
      if (!fs.existsSync(licPath)) continue;
      const txt = fs.readFileSync(licPath, "utf8").slice(0, 600);
      if (/Apache License/i.test(txt)) sniffed = "Apache-2.0";
      else if (/MIT License/i.test(txt)) sniffed = "MIT";
      else if (/BSD 3-Clause/i.test(txt)) sniffed = "BSD-3-Clause";
      else sniffed = `ver ${cand}`;
      break;
    }
  }
  const license = (delegada ? "" : fm.license) || (prov && prov.license) || sniffed || "";
  const { files, bytes } = walk(dir);

  let version = fm.version || "";
  if (!version && fm.metadata) {
    const v = /version:\s*([^\s]+)/.exec(md.slice(0, 400));
    if (v) version = v[1];
  }

  entries.push({
    name,
    status: fs.existsSync(skillFile) ? "ok" : "SIN SKILL.md",
    origin: prov ? prov.pack : "local",
    license: license || "no declarada",
    redistribution: license ? "permitida con atribución" : "verificar antes de redistribuir",
    version,
    files,
    size_kb: Math.max(1, Math.round(bytes / 1024)),
    skill_sha256_12: md
      ? crypto.createHash("sha256").update(md).digest("hex").slice(0, 12)
      : "",
    description: (fm.description || "").replace(/\s+/g, " ").slice(0, 140),
    ...(prov && prov.name_original ? { renamed_from: prov.name_original } : {}),
    _attribution: prov ? prov.attribution : "",
    _homepage: prov ? prov.homepage : "",
    _commit: prov ? prov.commit : "",
  });
}

const ok = entries.filter((e) => e.status === "ok");
const packs = {};
for (const e of entries) {
  if (e.origin === "local") continue;
  packs[e.origin] ??= {
    license: e.license,
    attribution: e._attribution,
    homepage: e._homepage,
    commit: e._commit,
    count: 0,
    size_kb: 0,
  };
  packs[e.origin].count += 1;
  packs[e.origin].size_kb += e.size_kb;
}

const manifest = {
  generated: new Date().toISOString(),
  count: ok.length,
  total_kb: entries.reduce((a, e) => a + e.size_kb, 0),
  packs,
  skills: entries,
};

fs.writeFileSync(
  path.join(VENDOR, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n"
);

// ---------------------------------------------------------------- INDEX.md
const pad = (s, n) => (String(s) + " ".repeat(n)).slice(0, n);
const row = (e) => {
  const label = e.renamed_from
    ? `\`${e.name}\` *(antes \`${e.renamed_from}\`)*`
    : `\`${e.name}\``;
  return e.status !== "ok"
    ? `| ${label} | — | — | — | **${e.status}** |`
    : `| ${label} | ${e.license} | ${e.files} | ${e.size_kb} KB | ${e.redistribution} |`;
};

const localRows = entries.filter((e) => e.origin === "local").map(row).join("\n") || "| — | — | — | — | — |";

const packSections = Object.entries(packs)
  .map(([id, p]) => {
    const rows = entries.filter((e) => e.origin === id).map(row).join("\n");
    return `### \`${id}\` — ${p.license} · ${p.count} skills · ${p.size_kb} KB · commit \`${p.commit}\`

${p.attribution} · [origen](${p.homepage})

| Skill | Licencia | Archivos | Tamaño | Redistribución |
|---|---|---|---|---|
${rows}`;
  })
  .join("\n\n");

const sinLicencia = entries.filter((e) => e.license === "no declarada").length;

fs.writeFileSync(
  path.join(VENDOR, "INDEX.md"),
  `# Skills empaquetadas

Generado: ${manifest.generated.slice(0, 10)}
${manifest.count} skills · ${manifest.total_kb} KB en disco

Estas copias viven dentro del paquete. Si el entorno no resuelve una skill por nombre,
la ruta canónica es \`skills/vendor/<nombre>/SKILL.md\`.

## Skills locales de la agencia

Copiadas de la biblioteca del usuario vía \`skills/vendor.list\`.

| Skill | Licencia | Archivos | Tamaño | Redistribución |
|---|---|---|---|---|
${localRows}

## Packs externos

${packSections}

## Reglas

- No se edita una skill aquí: se edita en su origen y se resincroniza.
  Locales: \`scripts/vendor-skills.sh\`. Packs: \`scripts/vendor-pack.sh <id>\`.
- Reejecutar sincroniza y elimina archivos huérfanos (\`rsync --delete\` por skill, no global).
- Si una skill desaparece del origen, se conserva la copia y se avisa.
- Licencia "no declarada" = uso local. Antes de publicar el paquete, verificar cada fila.
${sinLicencia ? `\n**⚠ ${sinLicencia} skills sin licencia declarada.** Revisar antes de redistribuir.\n` : ""}`
);

if (!quiet) {
  const secs = Object.entries(packs)
    .map(([id, p]) => `${p.count} de \`${id}\``)
    .join(" · ");
  console.log(
    `✓ manifiesto: ${ok.length} skills · ${manifest.total_kb} KB${secs ? ` · ${secs}` : ""}`
  );
  if (sinLicencia) {
    console.log(`⚠ ${sinLicencia} sin licencia declarada: uso local.`);
  }
}
