#!/usr/bin/env python3
"""to-md.py — convierte un manual HTML en Markdown para el corpus `library/`.

El PDF es para el humano; el Markdown es para los agentes: `agency memory reindex
library` lo indexa y luego responde a `agency memory search library "…"`.

Uso:  python3 to-md.py guia-chat.html > ../../library/manuales/guia-chat.md
"""
import sys
from html.parser import HTMLParser

BLOCK = {"p", "div", "section", "tr", "li", "table", "footer", "header"}
HEAD = {"h1": "# ", "h2": "## ", "h3": "### ", "h4": "#### "}


class MD(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("style", "script"):
            self.skip += 1
        if tag in HEAD:
            self.out.append("\n\n" + HEAD[tag])
        elif tag in BLOCK:
            self.out.append("\n")
        elif tag in ("td", "th"):
            self.out.append(" | ")
        elif tag == "br":
            self.out.append("\n")

    def handle_endtag(self, tag):
        if tag in ("style", "script"):
            self.skip = max(0, self.skip - 1)
        if tag in BLOCK or tag in HEAD:
            self.out.append("\n")

    def handle_data(self, data):
        if self.skip:
            return
        t = " ".join(data.split())
        if t:
            self.out.append(t + " ")


def main(path):
    html = open(path, encoding="utf-8").read()
    p = MD()
    p.feed(html)
    txt = "".join(p.out)
    lines = []
    for ln in txt.split("\n"):
        ln = ln.rstrip()
        if ln.strip() in ("|", "||"):
            continue
        lines.append(ln)
    # colapsa líneas en blanco repetidas
    out, blank = [], False
    for ln in lines:
        if not ln.strip():
            if not blank:
                out.append("")
            blank = True
        else:
            out.append(ln)
            blank = False
    sys.stdout.write("\n".join(out).strip() + "\n")


if __name__ == "__main__":
    main(sys.argv[1])
