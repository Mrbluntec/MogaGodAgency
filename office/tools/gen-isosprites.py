#!/usr/bin/env python3
"""gen-isosprites.py — genera sprites isométricos 64×64 sin dependencias.

Proyección 2:1 (dimétrica), luz fija arriba-izquierda, paleta cerrada y sin antialiasing.
Cada mueble se compone de cajas; las caras se pintan por profundidad (pintor) y se sombrean
según su normal. Salida: PNG RGBA con ancla centro-abajo.

Uso:  python3 office/tools/gen-isosprites.py

Convención de nombres:  <mueble>_<orientación>.png
  orientaciones: se (mira al sureste), sw, ne, nw
"""

import math, os, struct, zlib

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "iso")
SIZE = 64
S = 11            # píxeles por metro
OX, OY = SIZE // 2, SIZE - 17   # ancla: centro-abajo, con sitio para la huella

# paleta cerrada (16 colores)
PAL = {
    "wood":   (201, 169, 126),
    "wood_d": (168, 138, 99),
    "metal":  (108, 116, 128),
    "metal_d":(78, 86, 98),
    "dark":   (38, 42, 50),
    "dark_d": (26, 29, 35),
    "screen": (86, 176, 214),
    "green":  (122, 168, 116),
    "green_d":(94, 136, 90),
    "pot":    (194, 185, 168),
    "fabric": (154, 163, 178),
    "fabric_d":(124, 133, 148),
    "white":  (238, 240, 242),
    "paper":  (224, 226, 220),
    "accent": (168, 85, 247),
}

def shade(c, f):
    return tuple(max(0, min(255, int(v * f))) for v in c)

def proj(x, y, z):
    """Mundo (x,y,z) → píxel, proyección 2:1."""
    sx = OX + (x - y) * 0.5 * S
    sy = OY + (x + y) * 0.25 * S - z * S
    return sx, sy

def rot(x, y, o):
    """Rota la huella según la orientación (0,90,180,270)."""
    if o == 0:   return x, y          # se
    if o == 90:  return -y, x         # sw
    if o == 180: return -x, -y        # nw
    return y, -x                      # ne

class Canvas:
    def __init__(self, size):
        self.w = self.h = size
        self.buf = [[(0, 0, 0, 0)] * size for _ in range(size)]

    def px(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.buf[y][x] = (c[0], c[1], c[2], 255)

    def span(self, y, x0, x1, c):
        if x0 > x1: x0, x1 = x1, x0
        for x in range(int(math.floor(x0)), int(math.ceil(x1)) + 1):
            self.px(x, y, c)

    def quad(self, p0, p1, p2, p3, c):
        """Rellena un cuadrilátero por scanlines (sin AA)."""
        pts = [p0, p1, p2, p3]
        ys = [p[1] for p in pts]
        for y in range(int(math.floor(min(ys))), int(math.ceil(max(ys))) + 1):
            xs = []
            for i in range(4):
                a, b = pts[i], pts[(i + 1) % 4]
                if (a[1] <= y < b[1]) or (b[1] <= y < a[1]):
                    t = (y - a[1]) / (b[1] - a[1]) if b[1] != a[1] else 0
                    xs.append(a[0] + t * (b[0] - a[0]))
            if len(xs) >= 2:
                self.span(y, min(xs), max(xs), c)

    def crop(self):
        """Recorta al contenido real: el PNG queda ajustado al mueble."""
        xs, ys = [], []
        for y in range(self.h):
            for x in range(self.w):
                if self.buf[y][x][3] > 0:
                    xs.append(x); ys.append(y)
        if not xs:
            return self
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        out = Canvas.__new__(Canvas)
        out.w = x1 - x0 + 1
        out.h = y1 - y0 + 1
        out.buf = [[self.buf[y][x] for x in range(x0, x1 + 1)] for y in range(y0, y1 + 1)]
        return out

    def png(self, path):
        raw = b""
        for y in range(self.h):
            raw += b"\x00" + b"".join(struct.pack("BBBB", *self.buf[y][x]) for x in range(self.w))
        def chunk(t, d):
            c = struct.pack(">I", len(d)) + t + d
            return c + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
        hdr = struct.pack(">IIBBBBB", self.w, self.h, 8, 6, 0, 0, 0)
        data = (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", hdr)
                + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, "wb").write(data)

def cube(cv, x, y, z, w, d, h, col, o=0, top=None):
    """Caja isométrica. (x,y,z) = esquina mínima; w,d,h = tamaño."""
    def R(a, b):
        rx, ry = rot(a, b, o)
        return proj(rx, ry, z)
    p = {
        "a": R(x,     y),
        "b": R(x + w, y),
        "c": R(x + w, y + d),
        "d": R(x,     y + d),
    }
    q = {
        "a": proj(*rot(x, y, o), z + h),
        "b": proj(*rot(x + w, y, o), z + h),
        "c": proj(*rot(x + w, y + d, o), z + h),
        "d": proj(*rot(x, y + d, o), z + h),
    }
    faces = [
        (["d", "c", "c^", "d^"], 0.78),   # izquierda
        (["b", "c", "c^", "b^"], 0.62),   # derecha
        (["a^", "b^", "c^", "d^"], 1.0),  # techo
    ]
    pts = {**p, **{k + "^": v for k, v in q.items()}}
    for names, f in faces:
        cv.quad(*(pts[n] for n in names), shade(top or col, f))

def desk(o):
    cv = Canvas(SIZE)
    cube(cv, 0, 0, 0.62, 1.8, 0.8, 0.07, PAL["wood"], o)          # tablero
    for dx, dy in ((0.05, 0.05), (1.62, 0.05), (0.05, 0.63), (1.62, 0.63)):
        cube(cv, dx, dy, 0, 0.12, 0.12, 0.62, PAL["wood_d"], o)   # patas
    cube(cv, 0.55, 0.26, 0.69, 0.52, 0.07, 0.36, PAL["dark"], o)   # monitor
    cube(cv, 0.58, 0.27, 0.73, 0.46, 0.02, 0.27, PAL["screen"], o)# pantalla
    cube(cv, 0.45, 0.56, 0.69, 0.75, 0.2, 0.03, PAL["paper"], o)   # teclado
    cube(cv, 1.34, 0.58, 0.69, 0.12, 0.16, 0.04, PAL["metal"], o)   # ratón
    cv.crop().png(os.path.join(OUT, f"desk_{['se','sw','nw','ne'][o//90]}.png"))

def chair(o):
    cv = Canvas(SIZE)
    cube(cv, 0, 0, 0.42, 0.62, 0.62, 0.1, PAL["fabric"], o, PAL["fabric"])
    cube(cv, 0, 0.52, 0.42, 0.62, 0.1, 0.55, PAL["fabric_d"], o, PAL["fabric"])
    for dx, dy in ((0.04, 0.04), (0.48, 0.04), (0.04, 0.48), (0.48, 0.48)):
        cube(cv, dx, dy, 0, 0.1, 0.1, 0.42, PAL["metal_d"], o)
    cv.crop().png(os.path.join(OUT, f"chair_{['se','sw','nw','ne'][o//90]}.png"))

def pc(o):
    cv = Canvas(SIZE)
    cube(cv, 0, 0, 0, 0.34, 0.34, 0.62, PAL["dark"], o)
    cube(cv, 0.04, 0.02, 0.08, 0.26, 0.02, 0.44, PAL["screen"], o)
    cube(cv, 0.02, 0.1, 0, 0.3, 0.18, 0.04, PAL["metal"], o)
    cv.crop().png(os.path.join(OUT, f"pc_{['se','sw','nw','ne'][o//90]}.png"))

def shelf(o):
    cv = Canvas(SIZE)
    cube(cv, 0, 0, 0, 1.2, 0.34, 1.7, PAL["wood_d"], o, PAL["wood"])
    for i in range(3):
        cube(cv, 0.05, 0.04, 0.12 + i * 0.55, 1.1, 0.3, 0.06, PAL["wood"], o)
        for b in range(4):
            c = [PAL["paper"], PAL["accent"], PAL["green"], PAL["metal"]][(i + b) % 4]
            cube(cv, 0.1 + b * 0.26, 0.06, 0.18 + i * 0.55, 0.2, 0.26, 0.34, c, o)
    cv.crop().png(os.path.join(OUT, f"shelf_{['se','sw','nw','ne'][o//90]}.png"))

def plant(o):
    cv = Canvas(SIZE)
    cube(cv, 0, 0, 0, 0.5, 0.5, 0.42, PAL["pot"], o)
    for i, (dx, dy, h) in enumerate(((0.1, 0.18, 0.55), (0.22, 0.1, 0.7), (0.3, 0.24, 0.5))):
        cube(cv, dx, dy, 0.42, 0.18, 0.18, h, PAL["green"] if i % 2 == 0 else PAL["green_d"], o)
    cv.crop().png(os.path.join(OUT, f"plant_{['se','sw','nw','ne'][o//90]}.png"))

def sofa(o):
    cv = Canvas(SIZE)
    cube(cv, 0, 0, 0, 1.8, 0.8, 0.35, PAL["fabric"], o)
    cube(cv, 0, 0.66, 0.35, 1.8, 0.14, 0.45, PAL["fabric_d"], o, PAL["fabric"])
    cube(cv, 0, 0, 0.35, 0.16, 0.8, 0.4, PAL["fabric_d"], o)
    cube(cv, 1.64, 0, 0.35, 0.16, 0.8, 0.4, PAL["fabric_d"], o)
    cv.crop().png(os.path.join(OUT, f"sofa_{['se','sw','nw','ne'][o//90]}.png"))

def whiteboard(o):
    cv = Canvas(SIZE)
    cube(cv, 0, 0, 0.5, 1.7, 0.08, 1.15, PAL["white"], o)
    cube(cv, 0.15, 0.06, 1.1, 0.5, 0.02, 0.06, PAL["metal"], o)
    cube(cv, 0.85, 0.06, 0.85, 0.4, 0.02, 0.06, PAL["metal"], o)
    cv.crop().png(os.path.join(OUT, f"whiteboard_{['se','sw','nw','ne'][o//90]}.png"))

# anchura real de cada mueble en el mundo: (ancho + fondo) / 2 en proyección 2:1
WORLD_W = {
    "desk": (1.8 + 0.8) / 2,
    "chair": (0.62 + 0.62) / 2,
    "pc": (0.34 + 0.34) / 2,
    "shelf": (1.2 + 0.34) / 2,
    "plant": (0.5 + 0.5) / 2,
    "sofa": (1.8 + 0.8) / 2,
    "whiteboard": (1.7 + 0.08) / 2,
}

if __name__ == "__main__":
    for o in (0, 90, 180, 270):
        desk(o); chair(o); pc(o); shelf(o); plant(o); sofa(o); whiteboard(o)
    import json
    json.dump({k: round(v, 3) for k, v in WORLD_W.items()},
              open(os.path.join(OUT, "manifest.json"), "w"), indent=1)
    files = sorted(os.listdir(OUT))
    print(f"{len(files)} sprites en {os.path.relpath(OUT)}")
    for f in files[:6]: print(" ", f)
