#!/usr/bin/env python3
"""R1 - Cotonou LiVe : OSM -> assets/data/roads.json + rendu de controle.

Entree  : fichier .osm (API OSM 0.6, bbox 2.415,6.355,2.446,6.378)
Sortie  : assets/data/roads.json, screenshots/r1-reseau.png

Usage : python3 tools/build-roads.py /chemin/zone.osm
"""
import xml.etree.ElementTree as ET
import math, json, os, sys, time
from collections import defaultdict

PROJ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_JSON = os.path.join(PROJ, 'assets/data/roads.json')
OUT_PNG = os.path.join(PROJ, 'screenshots/r1-reseau.png')

BBOX = (2.415, 6.355, 2.446, 6.378)  # minlon, minlat, maxlon, maxlat
LON0 = (BBOX[0] + BBOX[2]) / 2
LAT0 = (BBOX[1] + BBOX[3]) / 2
MX = 111320.0 * math.cos(math.radians(LAT0))
MY = 110540.0

ROAD_CLASSES = {
    'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified',
    'residential', 'living_street', 'service', 'track', 'road',
    'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link',
}
DEFAULT_WIDTH = {'trunk': 11.0, 'primary': 9.0, 'secondary': 8.0, 'tertiary': 7.0,
                 'unclassified': 5.5, 'residential': 5.5, 'living_street': 5.0,
                 'service': 4.0, 'track': 3.5, 'road': 5.0}
DEFAULT_LANES = {'trunk': 4, 'primary': 4, 'secondary': 2, 'tertiary': 2,
                 'unclassified': 2, 'residential': 2, 'living_street': 2,
                 'service': 1, 'track': 1, 'road': 2}
DEFAULT_SPEED = {'trunk': 70, 'primary': 50, 'secondary': 50, 'tertiary': 40,
                 'unclassified': 30, 'residential': 30, 'living_street': 20,
                 'service': 20, 'track': 20, 'road': 30}


def project(lon, lat):
    return ((lon - LON0) * MX, (lat - LAT0) * MY)


def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def simplify(pts, tol):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        if j <= i + 1:
            continue
        ax, ay = pts[i]; bx, by = pts[j]
        dx, dy = bx - ax, by - ay
        L = math.hypot(dx, dy)
        best, bi = -1.0, -1
        for k in range(i + 1, j):
            px, py = pts[k]
            d = math.hypot(px - ax, py - ay) if L < 1e-9 else abs(dx * (ay - py) - (ax - px) * dy) / L
            if d > best:
                best, bi = d, k
        if best > tol:
            keep[bi] = True
            stack.append((i, bi)); stack.append((bi, j))
    return [p for p, k in zip(pts, keep) if k]


def parse(path):
    root = ET.parse(path).getroot()
    nodes = {}
    for n in root.findall('node'):
        if n.get('action') == 'delete':
            continue
        nodes[n.get('id')] = (float(n.get('lon')), float(n.get('lat')))
    ways = []
    for w in root.findall('way'):
        if w.get('action') == 'delete':
            continue
        tags = {c.get('k'): c.get('v') for c in w.findall('tag')}
        if tags.get('highway') not in ROAD_CLASSES:
            continue
        ways.append((w.get('id'), tags, [nd.get('ref') for nd in w.findall('nd')]))
    return nodes, ways


def inside(lonlat):
    return BBOX[0] <= lonlat[0] <= BBOX[2] and BBOX[1] <= lonlat[1] <= BBOX[3]


def build(path):
    nodes, ways = parse(path)

    # --- 1) segments elementaires (paire de noeuds consecutifs) -------------
    segs = []            # (a, b, attrs)
    for wid, tags, refs in ways:
        h = tags['highway'].replace('_link', '')
        ow = 0
        if tags.get('oneway') in ('yes', 'true', '1'):
            ow = 1
        elif tags.get('oneway') == '-1':
            ow = -1
        if tags.get('junction') == 'roundabout':
            ow = 1
        # largeur : tag OSM si present, sinon modele 1 voie = 3,25 m
        try:
            lanes = int(tags.get('lanes', ''))
        except ValueError:
            lanes = 1 if h in ('service', 'track') else 2
        try:
            width = float(str(tags.get('width', '')).replace('m', '').strip())
        except ValueError:
            width = lanes * 3.25
        try:
            speed = int(float(tags.get('maxspeed', '')))
        except ValueError:
            speed = DEFAULT_SPEED.get(h, 30)
        attrs = (tags.get('name', ''), h, ow, lanes, round(width, 1), speed,
                 tags.get('surface', ''),
                 1 if tags.get('bridge') not in (None, 'no') else 0,
                 1 if tags.get('tunnel') not in (None, 'no') else 0)
        for a, b in zip(refs, refs[1:]):
            if a not in nodes or b not in nodes or a == b:
                continue
            pa, pb = nodes[a], nodes[b]
            if not (inside(pa) and inside(pb)):
                continue
            segs.append((a, b, attrs))

    # --- 2) degre de chaque noeud + changement d'attributs ------------------
    deg = defaultdict(int)
    nb = defaultdict(list)
    for a, b, at in segs:
        deg[a] += 1; deg[b] += 1
        nb[a].append((b, at)); nb[b].append((a, at))

    # un noeud est un "point d'arret" si degre != 2, ou si ses aretes n'ont pas
    # toutes les memes attributs (changement de nom, de classe, de sens...)
    stop = set()
    for n, links in nb.items():
        ats = {at for _, at in links}
        if deg[n] != 2 or len(ats) > 1:
            stop.add(n)

    # --- 3) parcours des chaines entre points d'arret -----------------------
    used = set()
    out = []
    def key(a, b):
        return (a, b) if a < b else (b, a)

    for a, b, at in segs:
        if key(a, b) in used:
            continue
        if a not in stop and b not in stop:
            continue
        chain = [a, b]
        used.add(key(a, b))
        cur, prev, att = b, a, at
        while cur not in stop:
            nxt = None
            for m, at2 in nb[cur]:
                if m != prev and key(cur, m) not in used:
                    nxt = (m, at2); break
            if nxt is None:
                break
            m, att = nxt
            used.add(key(cur, m))
            chain.append(m)
            prev, cur = cur, m
        out.append((chain, att))

    # --- 4) polylignes, simplification, dedoublonnage ----------------------
    edges = []
    seen = set()
    for chain, att in out:
        pts = simplify([project(*nodes[n]) for n in chain], 0.4)
        if len(pts) < 2:
            continue
        name, h, ow, lanes, width, speed, sf, br, tn = att
        k = (name, h, ow, tuple((round(x), round(y)) for x, y in pts[::max(1, len(pts) // 3)]))
        if k in seen:
            continue
        seen.add(k)
        edges.append({'n': name, 'h': h, 'ow': ow, 'ln': lanes,
                      'w': width, 'sp': speed, 'sf': sf, 'br': br, 'tn': tn,
                      'p': [[round(x, 1), round(y, 1)] for x, y in pts]})
    edges.sort(key=lambda e: (-e['w'], e['n']))
    for i, e in enumerate(edges):
        e['id'] = i
    junctions = []
    for n in stop:
        if n in nodes and deg[n] >= 3 and inside(nodes[n]):
            x, y = project(*nodes[n])
            junctions.append({'x': round(x, 1), 'y': round(y, 1)})
    return edges, junctions


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mtest/zone.osm'
    t0 = time.time()
    edges, junctions = build(src)
    stats = defaultdict(lambda: [0, 0.0, set()])
    total = 0.0
    for e in edges:
        L = sum(dist(a, b) for a, b in zip(e['p'], e['p'][1:]))
        total += L
        if e['n']:
            s = stats[e['n']]
            s[0] += 1; s[1] += L; s[2].add(e['h'])
    doc = {
        'meta': {
            'projet': 'Cotonou LiVe',
            'source': 'OpenStreetMap, API OSM 0.6 map?bbox=2.415,6.355,2.446,6.378',
            'licence': 'ODbL 1.0',
            'attribution': '(c) OpenStreetMap contributors, ODbL 1.0 - https://www.openstreetmap.org/copyright',
            'genere': time.strftime('%Y-%m-%d'),
            'emprise_lonlat': {'minlon': BBOX[0], 'minlat': BBOX[1], 'maxlon': BBOX[2], 'maxlat': BBOX[3]},
            'origine_lonlat': {'lon': LON0, 'lat': LAT0},
            'projection': 'equirectangulaire locale, metres, echelle 1:1',
            'axes': {'x': 'est', 'y': 'nord', 'conversion_jeu': 'z_jeu = -y'},
            'legende': {
                'n': 'nom de la rue', 'h': 'classe OSM simplifiee',
                'ow': '1 sens du trace, -1 sens inverse, 0 double sens',
                'ln': 'voies', 'w': 'largeur carrossable (m)', 'sp': 'vitesse (km/h)',
                'sf': 'revetement OSM', 'br': 'pont', 'tn': 'tunnel',
                'p': 'polyligne [[x,y]] en metres',
                'largeur': "tag width OSM si present, sinon voies x 3,25 m (voies = tag lanes, sinon 2 ; 1 pour service/track)",
            },
            'statistiques': {'troncons': len(edges), 'rues_nommees': len(stats),
                             'longueur_km': round(total / 1000, 2),
                             'points': sum(len(e['p']) for e in edges),
                             'carrefours': len(junctions)},
        },
        'edges': edges,
        'junctions': junctions,
    }
    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    with open(OUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, separators=(',', ':'))
    print(f"roads.json : {os.path.getsize(OUT_JSON)} octets")
    print(f"troncons   : {len(edges)} | longueur {total/1000:.2f} km | points {doc['meta']['statistiques']['points']}")
    print(f"rues       : {len(stats)} | carrefours {len(junctions)} | {time.time()-t0:.1f} s")
    print("\n--- 18 rues les plus longues")
    for n, (c, L, hs) in sorted(stats.items(), key=lambda kv: -kv[1][1])[:18]:
        print(f"  {L/1000:6.2f} km {c:3d} tr. {','.join(sorted(hs)):10s} {n}")


if __name__ == '__main__':
    main()
