"""Agrega width/height reales a las <img> locales para evitar saltos de layout."""
import re, sys, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def fix(path):
    s = open(path, encoding='utf-8').read()
    def rep(m):
        tag = m.group(0)
        if ' width=' in tag: return tag
        src = re.search(r'src="([^"]+)"', tag)
        if not src or src.group(1).startswith('http') or not src.group(1): return tag
        f = os.path.join(ROOT, src.group(1))
        if not os.path.isfile(f): return tag
        w, h = Image.open(f).size
        return tag[:-1].rstrip() + f' width="{w}" height="{h}">'
    s2 = re.sub(r'<img\b[^>]*>', rep, s)
    open(path, 'w', encoding='utf-8').write(s2)
for p in sys.argv[1:]: fix(p)
