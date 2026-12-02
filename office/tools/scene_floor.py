#!/usr/bin/env python3
"""scene_floor.py — medición del suelo (rombo isométrico 2:1) de una escena de Claude Office.

Una escena viene pintada: no sabemos dónde están los escritorios ni las máquinas. Pero el suelo
es un rombo de proyección dimétrica 2:1, y eso significa que sus cuatro aristas tienen solo dos
pendientes: ±0,5. Eso permite ajustar el rombo con cuatro constantes, sin segmentar ni adivinar,
y aun con mobiliario tapando el borde.

    fit_quad(img) -> {"north":[x,y], "east":[...], "south":[...], "west":[...]}  (normalizado 0..1)
"""

SLOPE = 2.0      # x = ±2y + c


def is_wood(c):
    """Madera clara del suelo: cálida, saturada y de valor medio-alto."""
    r, g, b = c
    return r > 165 and 38 < (r - b) < 115 and 0 < (r - g) < 70 and g > b


def pct(vals, q):
    v = sorted(vals)
    if not v:
        return 0.0
    i = max(0, min(len(v) - 1, int(round(q * (len(v) - 1)))))
    return v[i]


def _inside(q, x, y):
    pts = [q["north"], q["east"], q["south"], q["west"]]
    def cross(p, r, s):
        return (r[0] - p[0]) * (s[1] - p[1]) - (r[1] - p[1]) * (s[0] - p[0])
    signs = [cross(pts[i], pts[(i + 1) % 4], (x, y)) for i in range(4)]
    return all(s >= 0 for s in signs) or all(s <= 0 for s in signs)


def fit_quad(img):
    """Devuelve el rombo del suelo en coordenadas normalizadas (0..1)."""
    w, h = img.size
    px = img.convert("RGB").load()

    a_vals, b_vals = [], []
    for y in range(h):
        row = [x for x in range(w) if is_wood(px[x, y])]
        if not row:
            continue
        for x in (min(row), max(row)):
            a_vals.append(x - SLOPE * y)
            b_vals.append(x + SLOPE * y)
    if not a_vals:
        raise SystemExit("no se encontró suelo de madera")

    a_ur = pct(a_vals, 0.97)
    a_ll = pct(a_vals, 0.03)
    b_ul = pct(b_vals, 0.03)
    b_lr = pct(b_vals, 0.97)

    def corner(a, b):
        y = (b - a) / (2 * SLOPE)
        x = SLOPE * y + a
        return x, y

    def quad_of(a_ur, a_ll, b_ul, b_lr):
        return {"north": corner(a_ur, b_ul), "east": corner(a_ur, b_lr),
                "south": corner(a_ll, b_lr), "west": corner(a_ll, b_ul)}

    # ajuste fino por descenso por coordenadas: el mobiliario tapa los bordes y desplaza
    # los percentiles, así que se buscan las constantes que dejan el suelo dentro del rombo.
    mask_rows = []
    for y in range(0, h, 2):
        row = [x for x in range(0, w, 2) if is_wood(px[x, y])]
        if row:
            mask_rows.append((y, row))
    total = sum(len(r) for _, r in mask_rows) or 1

    def coverage(a_ur, a_ll, b_ul, b_lr):
        q = quad_of(a_ur, a_ll, b_ul, b_lr)
        inside = 0
        for y, row in mask_rows:
            for x in row:
                if _inside(q, x, y):
                    inside += 1
        return inside / total, q

    params = [a_ur, a_ll, b_ul, b_lr]
    best_cov, best_q = coverage(*params)
    for _ in range(3):
        improved = False
        for k in range(4):
            for d in (-16, -12, -8, -4, -2, 2, 4, 8, 12, 16):
                trial = list(params)
                trial[k] += d
                c, q = coverage(*trial)
                if c > best_cov:
                    best_cov, best_q, params, improved = c, q, trial, True
        if not improved:
            break

    q = best_q
    out = {k: [round(v[0] / w, 4), round(v[1] / h, 4)] for k, v in q.items()}
    out["size"] = [w, h]
    out["coverage"] = round(best_cov, 4)
    return out
