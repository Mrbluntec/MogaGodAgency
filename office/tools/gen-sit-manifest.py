#!/usr/bin/env python3
# gen-sit-manifest.py — mide la caja de contenido de los assets "-sit" y escribe el
# manifiesto que usa la oficina para anclarlos al suelo.
#
# Los sprites "-sit" son escenas completas (persona sentada + silla + escritorio +
# monitor), no personajes sueltos: hay que saber dónde está el contenido real y
# dónde toca el suelo para dibujarlos como cualquier otro mueble.
#
#   python3 tools/gen-sit-manifest.py
#
# Escribe: assets/agents-office/characters-hires/sit-manifest.json
import json
import os
import re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
HIRES = os.path.join(HERE, "..", "assets", "agents-office", "characters-hires")
OUT = os.path.join(HIRES, "sit-manifest.json")

# px por unidad de mundo: el mismo criterio con el que se dibuja el asset del
# escritorio (728 px de arte = 2.0 unidades de alto).
PPM = 364.0

# "employee-3-front-left-sit.png" → ("employee-3", "front-left")
# Ojo: hay archivos SIN extensión .png. La clave se normaliza siempre igual:
# "<rol>-<dirección>". Si no, la mitad del set quedaría inalcanzable.
KEY_RE = re.compile(r"^(?P<role>.+?)-(?P<dir>front-left|front-right|rear-left|rear-right)-sit(?:\.png)?$")


def main():
    manifest = {}
    for name in sorted(os.listdir(HIRES)):
        if "sit" not in name or name == "sit-manifest.json":
            continue
        path = os.path.join(HIRES, name)
        if not os.path.isfile(path):
            continue
        m = KEY_RE.match(name)
        if not m:
            print(f"· {name}: nombre no reconocido (se omite)")
            continue
        key = f"{m.group('role')}-{m.group('dir')}"
        try:
            im = Image.open(path).convert("RGBA")
        except Exception as e:                       # archivo ilegible: se salta
            print(f"· {name}: no se pudo leer ({e})")
            continue
        alpha = im.getchannel("A")
        bbox = alpha.point(lambda p: 255 if p > 12 else 0).getbbox()
        if not bbox:
            print(f"· {name}: sin contenido visible")
            continue
        x0, y0, x1, y1 = bbox
        manifest[key] = {
            "file": name,
            "role": m.group("role"),
            "dir": m.group("dir"),
            "canvas": list(im.size),
            "bbox": [x0, y0, x1, y1],
            # pie de la escena: donde toca el suelo (la base de la silla y las patas)
            "floorY": y1,
            "worldW": round((x1 - x0) / PPM, 4),
            "worldH": round((y1 - y0) / PPM, 4),
        }

    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=1, sort_keys=True)
    print(f"✓ {len(manifest)} assets '-sit' medidos → {os.path.relpath(OUT, HERE)}")
    roles = sorted({v['role'] for v in manifest.values()})
    print(f"  roles con sprite sentado: {', '.join(roles)}")


if __name__ == "__main__":
    main()
