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

command -v git >/dev/null 2>&1 || die "git no está disponible."
command -v node >/dev/null 2>&1 || die "node no está disponible."
[ -f "$PACKS" ] || die "falta $PACKS"
mkdir -p "$VENDOR" "$LICDIR"
[ -f "$PROV" ] || printf '{}\n' > "$PROV"

TARGET="${1:-}"

# id<US>repo<TAB>commit<TAB>skills_path<TAB>license<TAB>short<TAB>attribution<TAB>homepage<TAB>single<TAB>name<TAB>include<TAB>license_file
# single=1 → el repositorio ES la skill (un único SKILL.md en la raíz, sin carpeta por skill).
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
                 (x.exclude_paths || []).join(","), String(x.depth || 1)].map(f).join("\u001f"));
  }
' "$PACKS")

[ "${#ROWS[@]}" -gt 0 ] || die "packs.json no declara ningún pack."

TMP="$(mktemp -d "${TMPDIR:-/tmp}/vendor-pack.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT

total_skills=0

for row in ${ROWS[@]+"${ROWS[@]}"}; do
  IFS=$'\x1f' read -r id repo commit skills_path license short attribution homepage single skill_name include_list license_file exclude_list depth <<<"$row"

  if [ -n "$TARGET" ] && [ "$TARGET" != "--check" ] && [ "$TARGET" != "$id" ]; then
    continue
  fi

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
  # Caché de clones: dos packs del mismo repositorio (MengTo web-design y ui) no deben
  # descargar 96 MB dos veces. Se reutiliza por repo+commit y se copia al directorio de trabajo.
  cache_root="${XDG_CACHE_HOME:-$HOME/.cache}/ai-agency-core/clones"
  cslug="$(printf '%s' "$repo" | sed 's#^https://github.com/##; s#\.git$##; s#/#-#g')-$commit"
  cached="$cache_root/$cslug"
  if [ -d "$cached/.git" ]; then
    cp -R "$cached" "$work"
    say "   · clon en caché: $cslug"
  else
    # Clon PARCIAL y DISPERSO: --filter=blob:none trae commits y árboles pero
    # no los blobs (los pide al vuelo), y --sparse deja materializado sólo la
    # carpeta de skills y los ficheros de la raíz (LICENSE, NOTICE). Sin esto,
    # clonar el historial completo de repos con medios (ffmpeg-skill,
    # hyperframes) baja cientos de MB que luego no se usan y tarda media hora.
    # Si el git es antiguo o el servidor no lo admite, se cae al clon completo:
    # el resultado final es idéntico.
    if [ "$skills_path" != "." ] \
       && git clone --quiet --filter=blob:none --sparse --no-checkout "$repo" "$work" 2>/dev/null \
       && git -C "$work" sparse-checkout set "$skills_path" 2>/dev/null; then
      say "   · clon parcial: commits + $skills_path"
    else
      rm -rf "$work"
      git clone --quiet --no-checkout "$repo" "$work" 2>/dev/null || die "no se pudo clonar $repo"
      say "   · clon completo"
    fi
    mkdir -p "$cache_root" 2>/dev/null || true
    cp -R "$work" "$cached" 2>/dev/null || true
  fi

  if ! git -C "$work" cat-file -e "$commit^{commit}" 2>/dev/null; then
    say "   · commit $commit no está en el clon; trayendo"
    git -C "$work" fetch --quiet --depth 1 origin "$commit" 2>/dev/null \
      || git -C "$work" fetch --quiet origin 2>/dev/null \
      || true
  fi

  if git -C "$work" cat-file -e "$commit^{commit}" 2>/dev/null; then
    git -C "$work" checkout --quiet "$commit"
    real_commit="$(git -C "$work" rev-parse --short=7 HEAD)"
    [ "$real_commit" = "$commit" ] \
      && say "   ✓ commit $commit" \
      || say "   · commit pedido $commit, obtenido $real_commit"
  else
    git -C "$work" checkout --quiet
    real_commit="$(git -C "$work" rev-parse --short=7 HEAD)"
    say "   ⚠ commit $commit no alcanzable; se usa HEAD $real_commit (actualice packs.json)"
  fi

  # Licencia y NOTICE del pack: obligatorios cuando la licencia lo exige (Apache-2.0)
  lic_found=0
  for cand in "$work/LICENSE" "$work/LICENSE.txt" "$work/LICENSE.md" \
              "$work/$(dirname "$skills_path")/LICENSE"; do
    if [ -f "$cand" ]; then
      cp "$cand" "$LICDIR/$id-LICENSE.txt"
      lic_found=1
      break
    fi
  done
  for cand in "$work/NOTICE" "$work/NOTICE.txt" "$work/$(dirname "$skills_path")/NOTICE"; do
    [ -f "$cand" ] && cp "$cand" "$LICDIR/$id-NOTICE.txt" && break
  done
  if [ "$lic_found" = 0 ] && [ -n "$license_file" ] && [ -f "$work/$license_file" ]; then
    cp "$work/$license_file" "$LICDIR/$id-LICENSE.txt"
    lic_found=1
    say "   ✓ licencia declarada en $license_file"
  fi
  if [ "$lic_found" = 1 ]; then
    say "   ✓ licencia guardada en skills/vendor/_licenses/$id-LICENSE.txt"
  else
    say "   ⚠ el pack no trae archivo de licencia; revisar antes de redistribuir"
  fi

  src="$work/$skills_path"
  [ -d "$src" ] || die "el pack no tiene la ruta $skills_path"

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
    [ -n "$skill_name" ] || die "pack '$id' marcado single sin campo 'name'"
    [ -f "$src/SKILL.md" ] || die "pack '$id' marcado single pero no hay SKILL.md en $skills_path"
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
          die "'$dest' también está ocupado; no se puede instalar '$name'"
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
    if [ -e "$VENDOR/$name" ] || [ -L "$VENDOR/$name" ]; then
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
      declared="$(grep -m1 '^name:' "$VENDOR/$dest/SKILL.md" \
        | sed 's/^name:[[:space:]]*//' | tr -d "\"'" | tr -d '\r' | sed 's/[[:space:]]*$//')"
      if [ -n "$declared" ] && [ "$declared" != "$dest" ]; then
        other="$(grep -rlE "^name:[[:space:]]*${declared}[[:space:]]*$" "$VENDOR"/*/SKILL.md 2>/dev/null \
          | grep -v "^$VENDOR/$dest/SKILL.md$" | head -1)"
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

say ""
node "$SELF/scripts/build-skill-manifest.mjs"
printf '  %s skills en disco · %s\n' "$total_skills" "$(du -sh "$VENDOR" | cut -f1)"
