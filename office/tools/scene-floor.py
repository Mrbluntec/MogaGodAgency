#!/usr/bin/env python3
"""scene-floor.py — mide el suelo de una escena y guarda el rombo en JSON.

Uso:  python3 office/tools/scene-floor.py [imagen] [salida.json]
"""

import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scene_floor import fit_quad  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_IMG = os.path.join(HERE, "..", "assets", "agents-office", "rooms", "office-day.png")
DEFAULT_OUT = os.path.join(HERE, "..", "data", "floor-quad.json")

if __name__ == "__main__":
    from PIL import Image
    img_path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_IMG
    out = sys.argv[2] if len(sys.argv) > 2 else DEFAULT_OUT
    q = fit_quad(Image.open(img_path))
    json.dump(q, open(out, "w"), indent=1)
    for k in ("north", "east", "south", "west"):
        print(f"  {k:6s} {q[k]}")
    print(f"  cobertura del suelo: {q['coverage']}")
    print(f"→ {out}")
