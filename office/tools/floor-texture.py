#!/usr/bin/env python3
"""floor-texture.py — extrae el suelo de una sala de Claude Office como textura.

Cada sala de Claude Office tiene su suelo pintado en perspectiva isométrica 2:1. Para usar ese
suelo dentro de nuestra planta de 20 salas hace falta:

1. medir el rombo del suelo (mismo método que scene-floor.py: pendientes fijas ±0,5);
2. recortarlo como textura rectangular, deshaciendo esa perspectiva.

El recorte se hace con una transformación afín sobre el rombo: los cuatro vértices del rombo
se mapean a las esquinas del rectángulo, y el resultado es la textura "plana" del suelo, lista
para pegarse en cualquier sala nuestra.

Uso:  python3 office/tools/floor-texture.py [imagen...] [--out dir]
"""

import json
import os
import sys

from PIL import Image, ImageFilter, ImageChops, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from scene_floor import fit_quad  # noqa: E402  (se crea abajo si no existe)

OUT_DIR = os.path.join(HERE, "..", "assets", "agents-office", "floors")
TEXT_W, TEXT_H = 512, 384
SHRINK = 0.62     # fracción del rombo medida que es suelo puro


def flatten(img, radius=52, strength=0.75, lo=0.80, hi=1.20):
    """Corrección de campo plano: quita la luz y deja el material.

    La textura original trae el haz de sol que cruzaba la sala. Pegado al suelo, ese
    gradiente hace que el plano parezca inclinado o abombado. La corrección divide la
    imagen por su versión desenfocada: desaparece el gradiente y queda el grano del
    material, que es lo que se lee como suelo plano.

    El factor va acotado: sin tope, una zona muy oscura respecto a su entorno se
    dispara y quema la textura.
    """
    src = img.convert("RGB")
    blur = src.filter(ImageFilter.GaussianBlur(radius))
    sp, bp = src.load(), blur.load()
    out = Image.new("RGB", src.size)
    op = out.load()
    for y in range(src.height):
        for x in range(src.width):
            r, g, b = sp[x, y]
            br, bg, bb = bp[x, y]
            def corr(v, bv):
                if not bv:
                    return v
                k = 255.0 / bv
                if k < lo: k = lo
                if k > hi: k = hi
                nv = v + (v * k - v) * strength
                return 0 if nv < 0 else (255 if nv > 255 else int(nv))
            op[x, y] = (corr(r, br), corr(g, bg), corr(b, bb))
    return out


def flattenest(tex, win=(128, 96), step=32):
    """Se queda con la porción más uniforme del suelo y la tesela.

    El haz de sol de Claude Office tiene borde duro: es una sombra de ventana, no un
    degradado, y ningún filtro lo quita. La forma limpia de tener un suelo plano es
    elegir la zona de suelo con menos variación de luz —la que no cruza ningún haz— y
    repetirla. El material (tablones, baldosa, moqueta) se conserva; la luz, no.
    """
    W, H = tex.size
    ww, wh = win
    px = tex.load()
    best = None
    for y in range(0, H - wh + 1, step):
        for x in range(0, W - ww + 1, step):
            vals = []
            for j in range(0, wh, 4):
                for i in range(0, ww, 4):
                    r, g, b = px[x + i, y + j]
                    vals.append((r * 299 + g * 587 + b * 114) / 1000)
            vals.sort()
            # rango interdecil: un haz de sol ocupa muchos píxeles, así que la varianza
            # lo premia; el rango p10-p90 lo penaliza como debe ser
            spread = vals[int(len(vals) * 0.9)] - vals[int(len(vals) * 0.1)]
            if best is None or spread < best[0]:
                best = (spread, x, y)
    _, bx, by = best
    tile = tex.crop((bx, by, bx + ww, by + wh))
    out = Image.new("RGB", tex.size)
    for j in range(0, H, wh):
        for i in range(0, W, ww):
            out.paste(tile, (i, j))
    return out


def synth_tiles(name, size=(512, 384), cell=64, base=(150, 158, 168), seam=(92, 98, 106), seed=3):
    """Baldosa plana, construida. Sin luz, sin sombras: un suelo, no un cuadro."""
    W, H = size
    im = Image.new("RGB", size, base)
    px = im.load()
    rnd = seed
    for y in range(H):
        for x in range(W):
            # variación muy leve por baldosa, para que no parezca un plano morto
            k = ((x // cell) * 7 + (y // cell) * 13 + rnd) % 5
            f = (k - 2) * 1.6
            px[x, y] = tuple(max(0, min(255, int(base[i] + f))) for i in range(3))
    d = ImageDraw.Draw(im)
    for x in range(0, W + 1, cell):
        d.line([(x, 0), (x, H)], fill=seam, width=1)
    for y in range(0, H + 1, cell):
        d.line([(0, y), (W, y)], fill=seam, width=1)
    return im


def synth_panels(name, size=(512, 384), cell=(96, 64), base=(168, 176, 186), seam=(112, 120, 130)):
    """Paneles técnicos planos, como los del cuarto de servidores."""
    W, H = size
    im = Image.new("RGB", size, base)
    px = im.load()
    for y in range(H):
        for x in range(W):
            k = ((x // cell[0]) * 5 + (y // cell[1]) * 11) % 4
            f = (k - 1.5) * 2.2
            px[x, y] = tuple(max(0, min(255, int(base[i] + f))) for i in range(3))
    d = ImageDraw.Draw(im)
    for x in range(0, W + 1, cell[0]):
        d.line([(x, 0), (x, H)], fill=seam, width=2)
    for y in range(0, H + 1, cell[1]):
        d.line([(0, y), (W, y)], fill=seam, width=2)
    return im


def crop_floor(img, quad):
    """Recorta el rombo del suelo y lo devuelve como textura rectangular.

    El rombo (N, E, S, W) es un paralelogramo: S = E + W - N. Por eso cabe una transformación
    afín exacta del rectángulo de textura al rombo, y el resultado es el suelo "desenrollado".
    """
    w, h = img.size
    px = lambda p: (p[0] * w, p[1] * h)
    n = px(quad["north"])
    e = px(quad["east"])
    wst = px(quad["west"])
    s_ = px(quad["south"])

    # El rombo medido envuelve puertas y zócalos de pared: el suelo puro está en el
    # rincón cercano. Se encoge el rombo hacia el sur, que es suelo en todas las salas.
    k = SHRINK
    if k < 1.0:
        n = (s_[0] + k * (n[0] - s_[0]), s_[1] + k * (n[1] - s_[1]))
        e = (s_[0] + k * (e[0] - s_[0]), s_[1] + k * (e[1] - s_[1]))
        wst = (s_[0] + k * (wst[0] - s_[0]), s_[1] + k * (wst[1] - s_[1]))

    # textura (0,0)->N, (TEXT_W,0)->E, (0,TEXT_H)->Oeste, (TEXT_W,TEXT_H)->S
    a = (e[0] - n[0]) / TEXT_W
    b = (wst[0] - n[0]) / TEXT_H
    c = n[0]
    d = (e[1] - n[1]) / TEXT_W
    ex = (wst[1] - n[1]) / TEXT_H
    f = n[1]

    return img.convert("RGBA").transform(
        (TEXT_W, TEXT_H),
        Image.AFFINE,
        (a, b, c, d, ex, f),
        resample=Image.BICUBIC,
    )


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    out_dir = OUT_DIR
    for a in sys.argv[1:]:
        if a.startswith("--out="):
            out_dir = a.split("=", 1)[1]
    if not args:
        args = [os.path.join(HERE, "..", "assets", "agents-office", "rooms", "office-day.png")]
    os.makedirs(out_dir, exist_ok=True)
    meta = {}
    for path in args:
        base = os.path.splitext(os.path.basename(path))[0]
        if base.startswith("corridor"):
            # El corredor de Claude Office viene con sombras de ventana de borde duro:
            # no hay filtro que lo aplane sin romper la baldosa. Se construye.
            tex = synth_tiles(base)
            quad = None
        elif base.startswith("server-room"):
            tex = synth_panels(base)
            quad = None
        else:
            img = Image.open(path)
            quad = fit_quad(img)
            tex = crop_floor(img, quad)
            tex = flatten(tex)
            tex = flattenest(tex)
        name = os.path.splitext(os.path.basename(path))[0] + "-floor.png"
        dest = os.path.join(out_dir, name)
        tex.save(dest)
        meta[name] = {"size": list(tex.size), "quad": quad}
        print(f"  {os.path.basename(path):<26} → {name}  {tex.size}")
    mp = os.path.join(out_dir, "floors.json")
    json.dump(meta, open(mp, "w"), indent=1)
    print(f"→ {mp}")


if __name__ == "__main__":
    main()
