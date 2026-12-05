#!/usr/bin/env python3
"""Rendu de controle du graphe routier (assets/data/roads.json).

  python3 tools/render-roads.py            -> screenshots/r1-reseau.png (plan stylise + noms)
  python3 tools/render-roads.py --overlay  -> screenshots/r1-superposition.png (graphe sur tuiles OSM)
"""
import json, math, os, sys, time, urllib.request
from PIL import Image, ImageDraw, ImageFont

PROJ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(PROJ, 'assets/data/roads.json')
OUT = os.path.join(PROJ, 'screenshots')
Z = 16
UA = 'CotonouLive-R1/1.0 (controle de donnees OSM; contact: projet local)'

ACCENT = {
    'trunk': ('#e2574c', 7), 'primary': ('#e2574c', 6), 'secondary': ('#f0a24b', 4),
    'tertiary': ('#ccd24a', 3), 'residential': ('#9aa0a6', 2),
    'living_street': ('#9aa0a6', 2), 'unclassified': ('#9aa0a6', 2),
    'service': ('#c9ccd1', 1), 'track': ('#c9ccd1', 1), 'road': ('#b0b4b9', 1),
}


def merc(lon, lat, z):
    n = 256 * (2 ** z)
    x = (lon + 180.0) / 360.0 * n
    s = math.sin(math.radians(lat))
    y = (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n
    return x, y


def load():
    with open(DATA, encoding='utf-8') as f:
        return json.load(f)


def bounds_m(doc):
    xs = [p[0] for e in doc['edges'] for p in e['p']]
    ys = [p[1] for e in doc['edges'] for p in e['p']]
    return min(xs), min(ys), max(xs), max(ys)


def render_plain(doc, path):
    x0, y0, x1, y1 = bounds_m(doc)
    W = 1500
    H = int(W * (y1 - y0) / (x1 - x0))
    img = Image.new('RGB', (W, H), '#f2efe9')
    d = ImageDraw.Draw(img)
    sx = W / (x1 - x0); sy = H / (y1 - y0)
    def px(x, y):
        return ((x - x0) * sx, H - (y - y0) * sy)
    for e in sorted(doc['edges'], key=lambda e: -ACCENT.get(e['h'], ('', 1))[1]):
        col, wd = ACCENT.get(e['h'], ('#bbbbbb', 1))
        pts = [px(*q) for q in e['p']]
        if len(pts) > 1:
            d.line(pts, fill=col, width=wd, joint='curve')
    # noms des 14 rues les plus longues
    lens = {}
    for e in doc['edges']:
        if not e['n']:
            continue
        L = sum(math.hypot(b[0]-a[0], b[1]-a[1]) for a, b in zip(e['p'], e['p'][1:]))
        lens[e['n']] = lens.get(e['n'], 0) + L
    top = set(sorted(lens, key=lambda k: -lens[k])[:14])
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
    except OSError:
        font = ImageFont.load_default()
    placed, done = [], set()
    for e in sorted(doc['edges'], key=lambda e: -(lens.get(e['n'], 0))):
        if e['n'] not in top or e['n'] in done:
            continue
        q = e['p'][len(e['p']) // 2]
        tx, ty = px(*q)
        if any(abs(tx-a) < 200 and abs(ty-b) < 20 for a, b in placed):
            continue
        placed.append((tx, ty)); done.add(e['n'])
        d.text((tx + 3, ty - 7), e['n'], font=font, fill='#222',
               stroke_width=3, stroke_fill='white')
    d.text((12, 10), "Cotonou LiVe - R1 : graphe OSM reel, 1 px = %.1f m" % ((x1-x0)/W),
           font=font, fill='#333', stroke_width=2, stroke_fill='white')
    leg = [('trunk / primary', '#e2574c'), ('secondary', '#f0a24b'), ('tertiary', '#ccd24a'),
           ('residential / unclassified', '#9aa0a6')]
    y = H - 22 * len(leg) - 12
    for label, col in leg:
        d.rectangle([14, y, 46, y + 4], fill=col)
        d.text((54, y - 5), label, font=font, fill='#333', stroke_width=2, stroke_fill='white')
        y += 22
    img.save(path)
    print("ecrit:", path, img.size)


def fetch_tiles(x0, y0, x1, y1, z):
    ax, ay = merc(x0, y0, z); bx, by = merc(x1, y1, z)
    ix0, ix1 = int(min(ax, bx) // 256), int(max(ax, bx) // 256)
    iy0, iy1 = int(min(ay, by) // 256), int(max(ay, by) // 256)
    W = (ix1 - ix0 + 1) * 256; H = (iy1 - iy0 + 1) * 256
    mos = Image.new('RGB', (W, H), '#e8e4dc')
    n = 0
    for ix in range(ix0, ix1 + 1):
        for iy in range(iy0, iy1 + 1):
            url = f"https://tile.openstreetmap.org/{z}/{ix}/{iy}.png"
            try:
                req = urllib.request.Request(url, headers={'User-Agent': UA})
                with urllib.request.urlopen(req, timeout=45) as r:
                    t = Image.open(r).convert('RGB')
                mos.paste(t, ((ix - ix0) * 256, (iy - iy0) * 256)); n += 1
            except Exception as ex:
                print("  tuile echouee", url, ex)
            time.sleep(0.15)
    print(f"tuiles: {n} (z={z})")
    return mos, ix0 * 256, iy0 * 256


def render_overlay(doc, path):
    x0, y0, x1, y1 = bounds_m(doc)
    lon0 = doc['meta']['origine_lonlat']['lon']; lat0 = doc['meta']['origine_lonlat']['lat']
    MX = 111320.0 * math.cos(math.radians(lat0)); MY = 110540.0
    ll = lambda x, y: (lon0 + x / MX, lat0 + y / MY)
    c0 = ll(x0, y0); c1 = ll(x1, y1)
    mos, ox, oy = fetch_tiles(c0[0], c0[1], c1[0], c1[1], Z)
    d = ImageDraw.Draw(mos, 'RGBA')
    for e in doc['edges']:
        pts = []
        for x, y in e['p']:
            lon, lat = ll(x, y)
            px_, py_ = merc(lon, lat, Z)
            pts.append((px_ - ox, py_ - oy))
        col, wd = ACCENT.get(e['h'], ('#8888ff', 2))
        d.line(pts, fill=(0, 140, 255, 235), width=max(2, wd), joint='curve')
    # reperes
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
    except OSError:
        font = ImageFont.load_default()
    marks = [("Marché Dantokpa", 6.3727119, 2.4335084), ("Carrefour Legba", 6.3699541, 2.4276387),
             ("Carrefour Saint-Michel", 6.3671487, 2.4298692)]
    for name, lat, lon in marks:
        px_, py_ = merc(lon, lat, Z)
        X, Y = px_ - ox, py_ - oy
        d.ellipse([X-6, Y-6, X+6, Y+6], outline=(200, 0, 0, 255), width=3)
        d.text((X + 9, Y - 8), name, font=font, fill=(160, 0, 0, 255),
               stroke_width=3, stroke_fill=(255, 255, 255, 255))
    d.text((10, 8), "Trait bleu = graphe extrait (roads.json)  |  fond = tuiles OSM z=%d" % Z,
           font=font, fill=(0, 80, 160, 255), stroke_width=3, stroke_fill=(255, 255, 255, 255))
    mos.save(path)
    print("ecrit:", path, mos.size)


if __name__ == '__main__':
    doc = load()
    if '--overlay' in sys.argv:
        render_overlay(doc, os.path.join(OUT, 'r1-superposition.png'))
    else:
        render_plain(doc, os.path.join(OUT, 'r1-reseau.png'))
