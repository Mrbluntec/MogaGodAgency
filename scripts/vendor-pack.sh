#!/usr/bin/env bash
# vendor-pack.sh — congela dentro del paquete un pack externo de skills.
#
# Lee skills/packs.json, clona el repositorio en el commit fijado y copia skills_path/* a
# skills/vendor/<skill>. Registra la procedencia en skills/vendor/.provenance.json, guarda la
# licencia del pack en skills/vendor/_licenses/ y regenera el manifiesto.
#
# Colisiones: si un nombre ya existe (de otro pack o local), la entrante se guarda como
# <nombre>-<short> y se reescribe su `name:` en el frontmatter. Nunca se sobrescribe en silencio.
#
# Idempotente: rsync --delete por skill, nunca global.
#
# Uso:  ./scripts/vendor-pack.sh                 todos los packs
#       ./scripts/vendor-pack.sh <id>            un pack concreto
#       ./scripts/vendor-pack.sh --check         solo verifica qué commit está fijado
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PACKS="$SELF/skills/packs.json"
VENDOR="$SELF/skills/vendor"
PROV="$VENDOR/.provenance.json"
LICDIR="$VENDOR/_licenses"

say() { printf '%s\n' "$*"; }
die() { printf '✗ %s\n' "$*" >&2; exit 1; }
warn() { printf '%s\n' "$*" >&2; }

# run_timeout <segundos> <cmd...> — corta el comando si se pasa de tiempo.
# macOS no trae `timeout`: se usa gtimeout si existe, y si no, perl con alarm.
run_timeout() {
  local secs="$1"; shift
  if command -v gtimeout >/dev/null 2>&1; then
    gtimeout "$secs" "$@"
  elif command -v timeout >/dev/null 2>&1; then
    timeout "$secs" "$@"
  else
    perl -e 'alarm shift; exec @ARGV' "$secs" "$@"
  fi
}

command -v git >/dev/null 2>&1 || die "git no está disponible."
command -v node >/dev/null 2>&1 || die "node no está disponible."
[ -f "$PACKS" ] || die "falta $PACKS"
mkdir -p "$VENDOR" "$LICDIR"
[ -f "$PROV" ] || printf '{}\n' > "$PROV"

TARGET="${1:-}"

# id<US>repo<TAB>commit<TAB>skills_path<TAB>license<TAB>short<TAB>attribution<TAB>homepage<TAB>single<TAB>name<TAB>include<TAB>license_file<TAB>exclude_paths<TAB>depth<TAB>rename
# single=1 → el repositorio ES la skill (un único SKILL.md en la raíz, sin carpeta por skill).
# rename  → mapa JSON {nombre_origen: nombre_destino} que fija el nombre de forma determinista.
ROWS=()
while IFS= read -r line; do
  [ -n "$line" ] && ROWS+=("$line")
done < <(node -e '
  const p = require(process.argv[1]).packs || [];
  for (const x of p) {
    // Separador US (0x1f): el tab es whitespace para `read` y colapsa campos vacíos.
    const f = (v) => String(v ?? "").replace(/[\t\u001f]/g, " ");
    console.log([x.id, x.repo, x.commit, x.skills_path || "skills", x.license || "",
                 x.short || "ext", x.attribution || "", x.homepage || "",
                 x.single ? "1" : "", x.name || "",
                 (x.include || []).join(","), x.license_file || "",
                 (x.exclude_paths || []).join(","), String(x.depth || 1),
                 JSON.stringify(x.rename || {})].map(f).join("\u001f"));
  }
' "$PACKS")

[ "${#ROWS[@]}" -gt 0 ] || die "packs.json no declara ningún pack."

TMP="$(mktemp -d "${TMPDIR:-/tmp}/vendor-pack.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT

total_skills=0
failed_packs=0
ok_packs=0
processed=0
failed_ids=()

for row in ${ROWS[@]+"${ROWS[@]}"}; do
  IFS=$'\x1f' read -r id repo commit skills_path license short attribution homepage single skill_name include_list license_file exclude_list depth rename_json <<<"$row"

  if [ -n "$TARGET" ] && [ "$TARGET" != "--check" ] && [ "$TARGET" != "$id" ]; then
    continue
  fi

  processed=$((processed + 1))
  say ""
  say "── pack: $id"

  if [ "$TARGET" = "--check" ]; then
    say "   repo:    $repo"
    say "   commit:  $commit"
    say "   license: $license"
    continue
  fi

  work="$TMP/$id"
  rm -rf "$work"
  mkdir -p "$work"

  # ── transporte ──────────────────────────────────────────────────────────────
  # El protocolo git de github.com se estrangula en algunas redes (se queda
  # colgado minutos y luego falla); la API HTTP de api.github.com no. Por eso
  # la vía PRINCIPAL es el tarball de la API: una petición, sin historial, sin
  # protocolo git. El git queda como respaldo (con timeout duro para que un
  # intento colgado no se coma el minuto).
  cache_root="${XDG_CACHE_HOME:-$HOME/.cache}/ai-agency-core"
  tar_dir="$cache_root/tarballs"
  clone_dir="$cache_root/clones"
  owner_repo="$(printf '%s' "$repo" | sed 's#^https://github.com/##; s#\.git$##')"
  cslug="$(printf '%s' "$owner_repo" | sed 's#/#-#g')-$commit"

  # Token de GitHub si lo hay: la API sin autenticar limita a 60 peticiones por
  # hora y es la que más se estrangula. No es obligatorio: sin token también
  # entran los 41 packs, sólo que más despacio.
  TOKEN=""
  [ -n "${GH_TOKEN:-}" ] && TOKEN="$GH_TOKEN"
  [ -z "$TOKEN" ] && [ -n "${GITHUB_TOKEN:-}" ] && TOKEN="$GITHUB_TOKEN"
  if [ -z "$TOKEN" ] && command -v gh >/dev/null 2>&1; then
    TOKEN="$(gh auth token 2>/dev/null || true)"
  fi
  AUTH=()
  [ -n "$TOKEN" ] && AUTH=(-H "Authorization: Bearer $TOKEN")

  root=""
  method=""
  fetch_err=""

  # El tarball se descarga FUERA del directorio de extracción: extract_tarball
  # borra el destino antes de extraer, y si el .tgz estuviera dentro, se
  # borraría con él.
  dl_dir="$TMP/dl"
  mkdir -p "$dl_dir" 2>/dev/null || true

  # Extrae un tarball y devuelve la raíz del repo: la única carpeta de primer
  # nivel que contiene skills_path. Si hay varias, se prueba cada una.
  extract_tarball() {
    local tgz="$1" dest="$2" sp="$3" d
    rm -rf "$dest"; mkdir -p "$dest"
    tar xzf "$tgz" -C "$dest" 2>/dev/null || return 1
    for d in "$dest"/*/; do
      [ -d "$d" ] || continue
      if [ "$sp" = "." ] || [ -d "$d/$sp" ]; then
        printf '%s' "${d%/}"
        return 0
      fi
    done
    d="$(find "$dest" -mindepth 1 -maxdepth 1 -type d | head -1 || true)"
    [ -n "$d" ] || return 1
    printf '%s' "$d"
    return 0
  }

  # 1) TARBALL POR API — la vía principal.
  tgz="$tar_dir/$cslug.tgz"
  if [ -f "$tgz" ]; then
    root="$(extract_tarball "$tgz" "$work" "$skills_path")" && method="tarball (caché)"
  else
    mkdir -p "$tar_dir" 2>/dev/null || true
    if curl -fsSL --retry 3 --retry-delay 2 --max-time 300 \
         "${AUTH[@]+"${AUTH[@]}"}" \
         -o "$dl_dir/$cslug.tgz" \
         "https://api.github.com/repos/$owner_repo/tarball/$commit" 2>/dev/null; then
      root="$(extract_tarball "$dl_dir/$cslug.tgz" "$work" "$skills_path")" \
        && method="tarball API" \
        || { fetch_err="el tarball no trae la ruta $skills_path"; rm -f "$dl_dir/$cslug.tgz"; }
      if [ -n "$root" ] && [ -f "$dl_dir/$cslug.tgz" ]; then
        mv -f "$dl_dir/$cslug.tgz" "$tgz" 2>/dev/null || true
      fi
    else
      fetch_err="la API de GitHub no devolvió el tarball"
    fi
  fi

  # 2) GIT CON FILTRO de blobs y profundidad 1 — la vía que baja menos.
  #    Con timeout duro: si github.com se estrangula, cae en segundos.
  if [ -z "$root" ]; then
    say "   · el tarball no funcionó; intento git con filtro (timeout 60 s)"
    rm -rf "$work/gitw"; mkdir -p "$work/gitw"
    if git init -q "$work/gitw" 2>/dev/null \
       && git -C "$work/gitw" remote add origin "$repo" 2>/dev/null; then
      if [ "$single" != "1" ] && [ "$skills_path" != "." ] && [ -n "$skills_path" ]; then
        git -C "$work/gitw" config core.sparseCheckout true 2>/dev/null || true
        git -C "$work/gitw" sparse-checkout set "$skills_path" 2>/dev/null || true
      fi
      fetch_err="$(run_timeout 60 git -C "$work/gitw" fetch --depth 1 --filter=blob:none origin "$commit" 2>&1)" \
        && git -C "$work/gitw" checkout -q FETCH_HEAD 2>/dev/null \
        && { root="$work/gitw"; method="git --filter=blob:none"; }
    fi
  fi

  # 3) CLON COMPLETO — último recurso, con timeout de 300 s.
  if [ -z "$root" ]; then
    say "   · el fetch por SHA no funcionó; clono el repo completo (timeout 300 s)"
    rm -rf "$work/gitw"
    fetch_err="$(run_timeout 300 git clone --no-checkout "$repo" "$work/gitw" 2>&1)" \
      && git -C "$work/gitw" checkout -q "$commit" 2>/dev/null \
      && { root="$work/gitw"; method="clone completo"; }
  fi

  # Un fallo de red no puede costingle el pack: se reintenta una vez más.
  if [ -z "$root" ]; then
    say "   · reintento en 5 s"
    sleep 5
    rm -rf "$work/gitw"
    root=""
    if [ -f "$tgz" ]; then
      root="$(extract_tarball "$tgz" "$work" "$skills_path")" && method="tarball (caché)"
    else
      mkdir -p "$tar_dir" 2>/dev/null || true
      if curl -fsSL --retry 3 --retry-delay 2 --max-time 300 \
           "${AUTH[@]+"${AUTH[@]}"}" \
           -o "$dl_dir/$cslug.tgz" \
           "https://api.github.com/repos/$owner_repo/tarball/$commit" 2>/dev/null; then
        root="$(extract_tarball "$dl_dir/$cslug.tgz" "$work" "$skills_path")" \
          && method="tarball API" \
          || { fetch_err="el tarball no trae la ruta $skills_path"; rm -f "$dl_dir/$cslug.tgz"; }
        if [ -n "$root" ] && [ -f "$dl_dir/$cslug.tgz" ]; then
          mv -f "$dl_dir/$cslug.tgz" "$tgz" 2>/dev/null || true
        fi
      else
        fetch_err="la API de GitHub no devolvió el tarball"
      fi
    fi
  fi

  if [ -z "$root" ]; then
    warn "✗ el pack '$id' no se pudo traer"
    warn "  repo:   $repo"
    warn "  commit: $commit"
    [ -n "$fetch_err" ] && warn "  error:  $(printf '%s' "$fetch_err" | tail -2 | tr '\n' ' ')"
    warn "  la agencia sigue funcionando: faltan las skills de este pack"
    failed_packs=$((failed_packs + 1))
    failed_ids+=("$id")
    continue
  fi
  say "   ✓ commit $commit ($method)"

  # El commit real, para la procedencia. Con el tarball no hay repositorio git:
  # el commit es el que se pidió (y está fijado en packs.json).
  real_commit="$commit"
  if [ -d "$root/.git" ]; then
    real_commit="$(git -C "$root" rev-parse HEAD 2>/dev/null || echo "$commit")"
  fi

  # Licencia y NOTICE del pack: obligatorios cuando la licencia lo exige (Apache-2.0)
  lic_found=0
  for cand in "$root/LICENSE" "$root/LICENSE.txt" "$root/LICENSE.md" \
              "$root/$(dirname "$skills_path")/LICENSE"; do
    if [ -f "$cand" ]; then
      cp "$cand" "$LICDIR/$id-LICENSE.txt"
      lic_found=1
      break
    fi
  done
  for cand in "$root/NOTICE" "$root/NOTICE.txt" "$root/$(dirname "$skills_path")/NOTICE"; do
    [ -f "$cand" ] && cp "$cand" "$LICDIR/$id-NOTICE.txt" && break
  done
  if [ "$lic_found" = 0 ] && [ -n "$license_file" ] && [ -f "$root/$license_file" ]; then
    cp "$root/$license_file" "$LICDIR/$id-LICENSE.txt"
    lic_found=1
    say "   ✓ licencia declarada en $license_file"
  fi
  if [ "$lic_found" = 1 ]; then
    say "   ✓ licencia guardada en skills/vendor/_licenses/$id-LICENSE.txt"
  else
    say "   ⚠ el pack no trae archivo de licencia; revisar antes de redistribuir"
  fi

  src="$root/$skills_path"
  if [ ! -d "$src" ]; then
    warn "✗ el pack '$id' no tiene la ruta $skills_path"
    warn "  se omite: la agencia sigue funcionando sin estas skills"
    failed_packs=$((failed_packs + 1))
    failed_ids+=("$id")
    continue
  fi

  # Exclusiones: se declaran relativas al repo y se traducen al directorio de cada skill antes
  # de copiar. Un patrón "skills/x/examples" aplicado tal cual dentro de skills/x/ no casa nunca.
  EXCL_PAT=()
  if [ -n "$exclude_list" ]; then
    IFS=',' read -r -a _px <<< "$exclude_list"
    for _p in ${_px[@]+"${_px[@]}"}; do
      _p="$(echo "$_p" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
      [ -n "$_p" ] && EXCL_PAT+=("$_p")
    done
  fi

  excl_args() { # $1 = nombre de la skill ("" cuando el repo entero es la skill)
    EXCL=()
    for _q in ${EXCL_PAT[@]+"${EXCL_PAT[@]}"}; do
      if [ "$skills_path" = "." ] || [ -z "${1:-}" ]; then
        EXCL+=("--exclude" "$_q")
        continue
      fi
      case "$_q" in
        "$skills_path/$1/"*) EXCL+=("--exclude" "${_q#"$skills_path/$1/"}") ;;
        "$skills_path/"*)    : ;;   # pertenece a otra skill del mismo pack
        *)                   EXCL+=("--exclude" "$_q") ;;
      esac
    done
  }

  renames="$TMP/renames-$id.txt"
  : > "$renames"
  patchlog="$TMP/patches-$id.txt"
  : > "$patchlog"

  # Parches declarados en packs.json (p. ej. alinear un modelo con la lista blanca del Señor).
  # Se aplican sobre la copia, se registran en .provenance.json y nunca se hacen a mano.
  record_patches() {
    node "$SELF/scripts/apply-patches.mjs" "$PACKS" "$id" "$1" >> "$patchlog" 2>>"$patchlog.err" || true
    if [ -s "$patchlog.err" ]; then sed 's/^/  /' "$patchlog.err" >&2; : > "$patchlog.err"; fi
  }

  added=0
  if [ "$single" = "1" ]; then
    # El repositorio entero es una sola skill (SKILL.md en la raíz).
    if [ -z "$skill_name" ]; then
      warn "✗ pack '$id' marcado single sin campo 'name'"; failed_packs=$((failed_packs + 1)); continue
    fi
    if [ ! -f "$src/SKILL.md" ]; then
      warn "✗ pack '$id' marcado single pero no hay SKILL.md en $skills_path"; failed_packs=$((failed_packs + 1)); continue
    fi
    name="$skill_name"
    dest="$name"
    if [ -e "$VENDOR/$name" ] || [ -L "$VENDOR/$name" ]; then
      owner=""
      [ -f "$VENDOR/$name/.pack" ] && owner="$(cat "$VENDOR/$name/.pack")"
      if [ "$owner" != "$id" ]; then
        dest="$name-$short"
        say "   · colisión: '$name' ya existe (${owner:-local}) → '$dest'"
        printf '%s\t%s\n' "$dest" "$name" >> "$renames"
        if [ -e "$VENDOR/$dest" ] && [ "$(cat "$VENDOR/$dest/.pack" 2>/dev/null || echo)" != "$id" ]; then
          warn "✗ '$dest' también está ocupado; se omite '$name'"; failed_packs=$((failed_packs + 1)); continue
        fi
      fi
    fi
    mkdir -p "$VENDOR/$dest"
    excl_args ""
    _de=""; [ "${#EXCL[@]}" -gt 0 ] && _de="--delete-excluded"
    rsync -a --delete $_de --exclude '.git' ${EXCL[@]+"${EXCL[@]}"} "$src/" "$VENDOR/$dest/"
    printf '%s\n' "$id" > "$VENDOR/$dest/.pack"
    if [ "$dest" != "$name" ] && grep -q '^name:' "$VENDOR/$dest/SKILL.md"; then
      perl -0pi -e "s/^name:.*\$/name: $dest/m" "$VENDOR/$dest/SKILL.md"
      say "     · frontmatter renombrado a '$dest'"
    fi
    record_patches "$VENDOR/$dest"
    added=1
    say "   ✓ skill única: $dest"
  else
  # depth=2: repos donde las skills cuelgan de una categoría (skills/<cat>/<skill>/SKILL.md).
  if [ "${depth:-1}" = "2" ]; then
    set -- "$src"/*/*/
  else
    set -- "$src"/*/
  fi
  for d in "$@"; do
    [ -d "$d" ] || continue
    name="$(basename "$d")"
    if [ -n "$include_list" ]; then
      # Con depth=2 el include nombra categorías; se acepta si casa la hoja o su categoría.
      cat_name=""
      [ "${depth:-1}" = "2" ] && cat_name="$(basename "$(dirname "$d")")"
      case ",$include_list," in
        *",$name,"*|*",$cat_name,"*) ;;
        *) continue ;;
      esac
    fi
    [ -f "$d/SKILL.md" ] || { say "   ⚠ $name sin SKILL.md, omitida"; continue; }

    dest="$name"
    # Nombre forzado desde packs.json (`rename`): hace la instalación determinista.
    # Sin esto el nombre dependía de una colisión con skills ya presentes, de modo que
    # en una máquina limpia entraban `docs`, `upgrade` y `animate` con nombre genérico.
    forced=""
    if [ -n "${rename_json:-}" ] && [ "$rename_json" != "{}" ]; then
      forced="$(RENAME_JSON="$rename_json" NAME="$name" node -e '
        try { const m = JSON.parse(process.env.RENAME_JSON || "{}"); process.stdout.write(m[process.env.NAME] || ""); }
        catch (e) { process.stdout.write(""); }
      ')"
    fi
    if [ -n "$forced" ]; then
      dest="$forced"
      say "   · nombre fijado en packs.json: '$name' → '$dest'"
      printf '%s\t%s\n' "$dest" "$name" >> "$renames"
      if [ -e "$VENDOR/$dest" ] && [ "$(cat "$VENDOR/$dest/.pack" 2>/dev/null || echo)" != "$id" ]; then
        say "   ✗ '$dest' está ocupado por otro dueño; se omite '$name'"
        continue
      fi
    elif [ -e "$VENDOR/$name" ] || [ -L "$VENDOR/$name" ]; then
      owner=""
      [ -f "$VENDOR/$name/.pack" ] && owner="$(cat "$VENDOR/$name/.pack")"
      if [ "$owner" != "$id" ]; then
        dest="$name-$short"
        say "   · colisión: '$name' ya existe (${owner:-local}) → '$dest'"
        printf '%s\t%s\n' "$dest" "$name" >> "$renames"
        if [ -e "$VENDOR/$dest" ] && [ "$(cat "$VENDOR/$dest/.pack" 2>/dev/null || echo)" != "$id" ]; then
          say "   ✗ '$dest' también está ocupado; se omite '$name'"
          continue
        fi
      fi
    fi

    excl_args "$name"
    # --delete-excluded: sin él, lo que ya estaba copiado y ahora se excluye se queda para siempre.
    _de=""; [ "${#EXCL[@]}" -gt 0 ] && _de="--delete-excluded"
    rsync -a --delete $_de ${EXCL[@]+"${EXCL[@]}"} "$d/" "$VENDOR/$dest/"
    printf '%s\n' "$id" > "$VENDOR/$dest/.pack"

    # El nombre del frontmatter debe coincidir con la carpeta, o el entorno resuelve mal.
    if [ "$dest" != "$name" ]; then
      if grep -q '^name:' "$VENDOR/$dest/SKILL.md"; then
        perl -0pi -e "s/^name:.*\$/name: $dest/m" "$VENDOR/$dest/SKILL.md"
        say "     · frontmatter renombrado a '$dest'"
      else
        say "     ⚠ sin campo 'name:' en el frontmatter; revisar a mano"
      fi
    fi

    # La carpeta puede no chocar y el nombre declarado sí: dos skills con el mismo
    # `name:` se pisan en el entorno sin que nadie lo advierta. Se compara con las
    # skills ya instaladas y, si choca, se renombra carpeta y frontmatter.
    if [ -f "$VENDOR/$dest/SKILL.md" ]; then
      # Un grep sin coincidencias sale con 1: con 'set -o pipefail' eso
      # abortaba el script entero. En una instalación limpia (sin skills
      # heredadas) es justo lo que pasa: el nombre declarado no está en
      # ninguna otra skill. El `|| true` neutraliza sólo ese estado de salida.
      declared="$(grep -m1 '^name:' "$VENDOR/$dest/SKILL.md" \
        | sed 's/^name:[[:space:]]*//' | tr -d "\"'" | tr -d '\r' | sed 's/[[:space:]]*$//' || true)"
      if [ -n "$declared" ] && [ "$declared" != "$dest" ]; then
        other="$(grep -rlE "^name:[[:space:]]*${declared}[[:space:]]*$" "$VENDOR"/*/SKILL.md 2>/dev/null \
          | grep -v "^$VENDOR/$dest/SKILL.md$" | head -1 || true)"
        if [ -n "$other" ]; then
          newdest="$declared-$short"
          if [ -e "$VENDOR/$newdest" ] && [ "$(cat "$VENDOR/$newdest/.pack" 2>/dev/null || echo)" != "$id" ]; then
            say "   ✗ '$newdest' también está ocupado; se omite '$declared'"
            rm -rf "$VENDOR/$dest"
            continue
          fi
          rm -rf "$VENDOR/$newdest"
          mv "$VENDOR/$dest" "$VENDOR/$newdest"
          perl -0pi -e "s/^name:.*\$/name: $newdest/m" "$VENDOR/$newdest/SKILL.md"
          printf '%s\t%s\n' "$newdest" "$declared" >> "$renames"
          say "   · colisión de nombre declarado: '$declared' ya existe → '$newdest'"
          dest="$newdest"
        fi
      fi
    fi

    record_patches "$VENDOR/$dest"
    added=$((added + 1))
  done
  fi

  # Un pack con parches declarados que no casa en ninguna skill es señal de que el upstream
  # cambió: se avisa una vez, no diecisiete.
  declared_patches="$(node -e 'const p=(require(process.argv[1]).packs||[]).find(x=>x.id===process.argv[2]);console.log((p&&p.patches&&p.patches.length)||0)' "$PACKS" "$id")"
  if [ "${declared_patches:-0}" -gt 0 ] && ! grep -q '"matches":[1-9]' "$patchlog" 2>/dev/null; then
    say "   ⚠ los parches declarados no casaron en ninguna skill: revisar el upstream"
  fi

  # Procedencia por skill → .provenance.json
  PROV="$PROV" ID="$id" REPO="$repo" COMMIT="$real_commit" LIC="$license" \
  ATTRIB="$attribution" HOME="$homepage" VENDOR="$VENDOR" RENAMES="$renames" PATCHLOG="$patchlog" node -e '
    const fs = require("node:fs");
    const db = JSON.parse(fs.readFileSync(process.env.PROV, "utf8") || "{}");
    const vendor = process.env.VENDOR;
    const raw = fs.existsSync(process.env.RENAMES)
      ? fs.readFileSync(process.env.RENAMES, "utf8").trim() : "";
    const renames = {};
    for (const line of raw ? raw.split("\n") : []) {
      const [dest, orig] = line.split("\t");
      if (dest && orig) renames[dest] = orig;
    }
    // Purga: una entrada de este pack cuya carpeta desapareció (o cambió de dueño) es un zombi.
    for (const [name, meta] of Object.entries(db)) {
      if (!meta || meta.pack !== process.env.ID) continue;
      const marker = `${vendor}/${name}/.pack`;
      const stillMine = fs.existsSync(marker)
        && fs.readFileSync(marker, "utf8").trim() === process.env.ID;
      if (!stillMine) delete db[name];
    }
    for (const d of fs.readdirSync(vendor, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const marker = `${vendor}/${d.name}/.pack`;
      if (!fs.existsSync(marker)) continue;
      if (fs.readFileSync(marker, "utf8").trim() !== process.env.ID) continue;
      const patched = {};
      if (process.env.PATCHLOG && fs.existsSync(process.env.PATCHLOG)) {
        for (const line of fs.readFileSync(process.env.PATCHLOG, "utf8").split("\n")) {
          if (!line.trim().startsWith("{")) continue;
          let o; try { o = JSON.parse(line); } catch { continue; }
          const skill = o.skill || "";
          for (const a of o.applied || []) {
            for (const f of a.files || []) {
              const key = skill ? skill + "/" + f : f;
              patched[key] = patched[key] || [];
              if (!patched[key].includes(a.replacement)) patched[key].push(a.replacement);
            }
          }
        }
      }
      // Las claves del log llevan "<skill>/<archivo>"; en el registro se guardan relativas a la skill.
      const mine = {};
      for (const [k, v] of Object.entries(patched)) {
        if (!k.startsWith(d.name + "/")) continue;
        mine[k.slice(d.name.length + 1)] = v;
      }
      db[d.name] = {
        pack: process.env.ID,
        repo: process.env.REPO,
        commit: process.env.COMMIT,
        license: process.env.LIC,
        attribution: process.env.ATTRIB,
        homepage: process.env.HOME,
        vendored: new Date().toISOString().slice(0, 10),
        ...(renames[d.name] ? { name_original: renames[d.name] } : {}),
        ...(Object.keys(mine).length ? { patched: mine } : {}),
      };
    }
    fs.writeFileSync(process.env.PROV, JSON.stringify(db, null, 2) + "\n");
  '

  say "   ✓ $added skills sincronizadas"
  total_skills=$((total_skills + added))
done

[ "$TARGET" = "--check" ] && exit 0

# ── segundo intento para los packs que quedaron fuera ────────────────────────
# Si la API de GitHub estrangula a media instalación, lo que falla es la red,
# no el pack. Se espera un poco y se reintentan los que faltaron: con el
# tarball en caché, el reintento es instantáneo.
if [ "$failed_packs" -gt 0 ] && [ "$TARGET" = "" ]; then
  say ""
  say "── segundo intento para los ${failed_packs} pack(s) que faltaron (pausa 20 s)"
  sleep 20
  antes="$(node -e 'const fs=require("node:fs");try{const p=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));process.stdout.write(String(Object.keys(p).length))}catch{process.stdout.write("0")}' "$PROV" 2>/dev/null || echo 0)"
  for fid in ${failed_ids[@]+"${failed_ids[@]}"}; do
    say ""
    say "── pack: $fid (segundo intento)"
    bash "$0" "$fid" 2>&1 | grep -E "✓ [0-9]+ skills|✗|no se pudo traer" || true
  done
  despues="$(node -e 'const fs=require("node:fs");try{const p=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));process.stdout.write(String(Object.keys(p).length))}catch{process.stdout.write("0")}' "$PROV" 2>/dev/null || echo 0)"
  if [ "$despues" -gt "$antes" ]; then
    say ""
    say "  ✓ el segundo intento traje $((despues - antes)) skill(s) más"
  fi
fi

say ""
node "$SELF/scripts/build-skill-manifest.mjs"
ok_packs=$(( processed - failed_packs ))
printf '  %s skills sincronizadas · %s de %s packs ok · %s en disco\n' \
  "$total_skills" "$ok_packs" "$processed" "$(du -sh "$VENDOR" | cut -f1)"
if [ "$failed_packs" -gt 0 ]; then
  printf '  ⚠ %s pack(s) no se pudieron traer: %s\n' "$failed_packs" "${failed_ids[*]:-sin detalle}"
  printf '    reintento: bash scripts/vendor-pack.sh <id>\n'
else
  printf '  ✓ los %s packs entraron\n' "$processed"
fi
