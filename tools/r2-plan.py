#!/usr/bin/env python3
"""R2 - plan de controle de la geometrie generee (chaussees, caniveaux,
bordures, trottoirs, terre-plein) a partir de /tmp/r2-geo.json.

    node tools/r2-dump.js
    python3 tools/r2-plan.py [entree.json] [sortie.png]
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

PROJ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/r2-geo.json'
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(PROJ, 'screenshots/r2-plan.png')

COLORS = [
    ('sidewalk', '#b0a48f'),
    ('gutter', '#55524d'),
    ('asphalt', '#33363b'),
    ('median', '#a8523f'),
    ('medianKerb', '#efe9da'),
    ('kerb', '#efe9da'),
    ('marking', '#f7f5ec'),
]

d0 = json.load(open(SRC))
w = d0['window']
x0, x1 = w['cx'] - w['hw'], w['cx'] + w['hw']
y0, y1 = w['cy'] - w['hh'], w['cy'] + w['hh']

PX = 0.5  # metres par pixel
W = int((x1 - x0) / PX)
H = int((y1 - y0) / PX)
img = Image.new('RGB', (W, H), '#efe9dd')
dr = ImageDraw.Draw(img)


def px(x, y):
    """x est, y nord -> pixels (y inverse)."""
    return ((x - x0) / PX, (y1 - y) / PX)


def area2(q):
    x = [q[0], q[2], q[4], q[6]]
    z = [q[1], q[3], q[5], q[7]]
    a = 0.0
    for i in range(4):
        j = (i + 1) % 4
        a += x[i] * z[j] - x[j] * z[i]
    return abs(a) / 2


for mat, col in COLORS:
    for q in d0['quads'].get(mat, []):
        # les quads sont en (x, z) avec z = -y (repere Three.js) : on repasse en nord
        pts = [px(q[0], -q[1]), px(q[2], -q[3]), px(q[4], -q[5]), px(q[6], -q[7])]
        if mat in ('kerb', 'medianKerb'):
            # face verticale de bordure : en plan on la reduit a son arete mediane
            if area2(q) < 0.05:
                continue
            a0, b0 = pts[0], pts[1]
            a1, b1 = pts[3], pts[2]
            dr.line([((a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2),
                     ((a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2)], fill=col, width=2)
            continue
        if area2(q) < 0.02:
            continue
        dr.polygon(pts, fill=col)

# axes nommes pour se reperer
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
    small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
except OSError:
    font = small = ImageFont.load_default()

marks = [('Carrefour Legba', -317, 382), ('Carrefour Saint-Michel', -70, 72),
         ('Marché Dantokpa', 333, 687)]
for name, x, y in marks:
    X, Y = px(x, y)
    dr.ellipse([X - 9, Y - 9, X + 9, Y + 9], outline='#cc0000', width=3)
    dr.text((X + 14, Y - 11), name, font=font, fill='#a00000',
            stroke_width=3, stroke_fill='white')

st = d0['stats']
title = ("R2 - geometrie des routes reelles : %d troncons, %.2f km de chaussee, %d triangles, %d terre-pleins"
         % (st['edges'], st['asphaltKm'] / 1000, round(st['triangles']), st['medianPairs']))
dr.text((14, 10), title, font=small, fill='#222', stroke_width=3, stroke_fill='white')
dr.text((14, 34), "fenetre jouable 900 x 1188 m - 1 px = %.1f m" % PX, font=small,
        fill='#222', stroke_width=3, stroke_fill='white')

leg = [('chaussee', '#33363b'), ('caniveau', '#55524d'), ('bordure', '#efe9da'),
       ('trottoir', '#b0a48f'), ('terre-plein', '#a8523f'), ('marquage', '#f7f5ec')]
y = H - 26 * len(leg) - 14
for lab, col in leg:
    dr.rectangle([18, y, 58, y + 12], fill=col, outline='#555')
    dr.text((66, y - 3), lab, font=small, fill='#222', stroke_width=2, stroke_fill='white')
    y += 26

img.save(OUT)
print('ecrit:', OUT, img.size)
