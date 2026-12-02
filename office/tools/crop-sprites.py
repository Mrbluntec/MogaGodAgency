#!/usr/bin/env python3
"""crop-sprites.py — recorta sprites PNG al contenido real y escribe manifest.json.

Los sprites de Claude Office vienen a alta resolución y con mucho canal transparente: si se dibujan
sin recortar, el objeto parece la mitad de grande. Este script los ajusta y anota el tamaño final,
que es el que consume la página.

Uso:  python3 office/tools/crop-sprites.py
"""

import json, os, struct, zlib

ROOT = os.path.join(os.path.dirname(__file__), "..", "assets", "agents-office")

def read_png(path):
    raw = open(path, "rb").read()
    pos, idat = 8, b""
    w = h = ct = bd = None
    while pos < len(raw):
        ln = struct.unpack(">I", raw[pos:pos + 4])[0]
        typ = raw[pos + 4:pos + 8]
        data = raw[pos + 8:pos + 8 + ln]
        pos += 12 + ln
        if typ == b"IHDR":
            w, h, bd, ct = struct.unpack(">IIBB", data[:10])
        elif typ == b"IDAT":
            idat += data
        elif typ == b"IEND":
            break
    if ct != 6 or bd != 8:
        return None
    bpp, stride = 4, w * 4
    img = zlib.decompress(idat)
    out = bytearray()
    prev = bytearray(stride)
    i = 0
    for _ in range(h):
        f = img[i]; i += 1
        line = bytearray(img[i:i + stride]); i += stride
        if f == 1:
            for x in range(bpp, stride): line[x] = (line[x] + line[x - bpp]) & 255
        elif f == 2:
            for x in range(stride): line[x] = (line[x] + prev[x]) & 255
        elif f == 3:
            for x in range(stride):
                a = line[x - bpp] if x >= bpp else 0
                line[x] = (line[x] + ((a + prev[x]) >> 1)) & 255
        elif f == 4:
            for x in range(stride):
                a = line[x - bpp] if x >= bpp else 0
                b = prev[x]
                c = prev[x - bpp] if x >= bpp else 0
                pp = a + b - c
                pa, pb, pc = abs(pp - a), abs(pp - b), abs(pp - c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[x] = (line[x] + pr) & 255
        out += line
        prev = line
    return w, h, bytes(out)

def write_png(path, w, h, buf):
    raw = b"".join(b"\x00" + buf[y * w * 4:(y + 1) * w * 4] for y in range(h))
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    hdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    open(path, "wb").write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", hdr)
                           + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))

def crop(path):
    got = read_png(path)
    if not got:
        return None
    w, h, buf = got
    xs, ys = [], []
    for y in range(h):
        row = buf[y * w * 4:(y + 1) * w * 4]
        for x in range(w):
            if row[x * 4 + 3] > 0:
                xs.append(x); ys.append(y)
    if not xs:
        return None
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    nw, nh = x1 - x0 + 1, y1 - y0 + 1
    out = bytearray()
    for y in range(y0, y1 + 1):
        out += buf[(y * w + x0) * 4:(y * w + x1 + 1) * 4]
    write_png(path, nw, nh, bytes(out))
    return nw, nh

if __name__ == "__main__":
    manifest = {}
    n = 0
    for sub in ["furniture", "decoration", "appliances", "office/props"]:
        d = os.path.join(ROOT, sub)
        if not os.path.isdir(d):
            continue
        for f in sorted(os.listdir(d)):
            if not f.endswith(".png"):
                continue
            p = os.path.join(d, f)
            r = crop(p)
            if r:
                manifest[f"{sub}/{f}"] = {"w": r[0], "h": r[1]}
                n += 1
    out = os.path.join(ROOT, "manifest.json")
    json.dump(manifest, open(out, "w"), indent=1)
    print(f"{n} sprites recortados → {os.path.relpath(out)}")
    for k in list(manifest)[:6]:
        print(" ", k, manifest[k])
