/* Cotonou LiVe - R2 : geometrie des routes reelles (OpenStreetMap, ODbL)
 *
 * Transforme assets/data/roads.json en surfaces 3D :
 *   chaussees, caniveaux, bordures (trottoir sureleve), trottoirs, terre-plein central.
 *
 * Aucune dependance a Three.js ici : buildGeometry() produit des tableaux bruts
 * (positions / normales / UV), utilisables par Three.js dans le navigateur
 * (toObject3D) ou par l'outil de controle en Node (tools/r2-dump.js).
 *
 * Repere : x = est, z = sud (z = -y du JSON), y = hauteur.
 * Echelle 1:1, unites = metres.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CotonouRoads = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Fenetre jouable par defaut : 1,2 km (N-S) x 0,9 km (E-O)
  var WINDOW = { cx: 0, cy: 276, hw: 450, hh: 594 };

  // Profil de voirie par classe OSM (metres)
  var PROFILES = {
    trunk:        { kerb: 0.35, kerbH: 0.18, gutter: 0.70, walk: 3.20, median: true },
    primary:      { kerb: 0.35, kerbH: 0.17, gutter: 0.65, walk: 3.00, median: true },
    secondary:    { kerb: 0.30, kerbH: 0.16, gutter: 0.60, walk: 2.50, median: true },
    tertiary:     { kerb: 0.30, kerbH: 0.15, gutter: 0.55, walk: 2.00, median: false },
    unclassified: { kerb: 0.25, kerbH: 0.14, gutter: 0.50, walk: 1.70, median: false },
    residential:  { kerb: 0.25, kerbH: 0.13, gutter: 0.45, walk: 1.60, median: false },
    living_street:{ kerb: 0.20, kerbH: 0.12, gutter: 0.40, walk: 1.20, median: false },
    service:      { kerb: 0.00, kerbH: 0.00, gutter: 0.35, walk: 0.00, median: false },
    track:        { kerb: 0.00, kerbH: 0.00, gutter: 0.30, walk: 0.00, median: false },
    road:         { kerb: 0.25, kerbH: 0.13, gutter: 0.45, walk: 1.50, median: false }
  };

  var MIN_MEDIAN = 6.0;      // ecart mini entre 2 chaussees pour un terre-plein
  var MAX_MEDIAN = 26.0;     // ecart maxi
  var PARALLEL_TOL = 0.35;   // rad, tolerance d'angle
  var CLIP_MARGIN = 40.0;    // marge de decoupe autour de la fenetre

  // ---------------------------------------------------------------- utilitaires
  function profile(cls) { return PROFILES[cls] || PROFILES.residential; }

  function inWindow(p, m) {
    return Math.abs(p[0] - WINDOW.cx) <= WINDOW.hw + m &&
           Math.abs(p[1] - WINDOW.cy) <= WINDOW.hh + m;
  }

  function toXZ(pts) {
    var out = new Array(pts.length);
    for (var i = 0; i < pts.length; i++) out[i] = [pts[i][0], -pts[i][1]];
    return out;
  }

  /* Normales 2D par sommet (moyenne des normales de segments). */
  function vertexNormals(P) {
    var n = P.length, N = new Array(n);
    for (var i = 0; i < n; i++) {
      var ax = 0, az = 0;
      if (i > 0) {
        var dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1];
        var l = Math.hypot(dx, dz) || 1; ax += -dz / l; az += dx / l;
      }
      if (i < n - 1) {
        var ex = P[i + 1][0] - P[i][0], ez = P[i + 1][1] - P[i][1];
        var m = Math.hypot(ex, ez) || 1; ax += -ez / m; az += ex / m;
      }
      var len = Math.hypot(ax, az) || 1;
      N[i] = [ax / len, az / len];
    }
    return N;
  }

  function offset(P, N, d) {
    var out = new Array(P.length);
    for (var i = 0; i < P.length; i++) out[i] = [P[i][0] + N[i][0] * d, P[i][1] + N[i][1] * d];
    return out;
  }

  function nearestOnPolyline(p, P) {
    var best = { d: Infinity, p: P[0], i: 0, t: 0 };
    for (var i = 0; i < P.length - 1; i++) {
      var a = P[i], b = P[i + 1];
      var vx = b[0] - a[0], vz = b[1] - a[1];
      var L2 = vx * vx + vz * vz;
      if (L2 < 1e-9) continue;
      var t = ((p[0] - a[0]) * vx + (p[1] - a[1]) * vz) / L2;
      t = t < 0 ? 0 : (t > 1 ? 1 : t);
      var q = [a[0] + vx * t, a[1] + vz * t];
      var d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < best.d) best = { d: d, p: q, i: i, t: t };
    }
    return best;
  }

  // ------------------------------------------------------------------- batisseur
  function Builder() {
    this.quads = {};   // mat -> [[x,z] x4] (pour le controle 2D)
    this.pos = {};     // mat -> [x,y,z,...]
    this.nor = {};
    this.uv = {};
  }

  Builder.prototype._init = function (m) {
    if (!this.pos[m]) { this.pos[m] = []; this.nor[m] = []; this.uv[m] = []; this.quads[m] = []; }
  };

  /* Quad vertical ou horizontal entre 2 polylignes A et B (meme longueur).
   * minSep : si fourni, on saute les quads dont les deux bords sont plus proches
   * que cette distance (evite un terre-plein qui se referme sur lui-meme). */
  Builder.prototype.ribbon = function (mat, A, B, y, up, uScale, vScale, minSep) {
    this._init(mat);
    var P = this.pos[mat], Nr = this.nor[mat], U = this.uv[mat], Q = this.quads[mat];
    var s = 0;
    for (var i = 0; i < A.length - 1; i++) {
      var a0 = A[i], a1 = A[i + 1], b0 = B[i], b1 = B[i + 1];
      if (minSep) {
        var sep = (Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) +
                   Math.hypot(a1[0] - b1[0], a1[1] - b1[1])) / 2;
        if (sep < minSep) continue;
      }
      var seg = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
      // 2 triangles : a0 b0 b1 / a0 b1 a1
      var t = [a0, b0, b1, a0, b1, a1];
      var uvs = [[0, s * uScale], [vScale, s * uScale],
                 [vScale, (s + seg) * uScale], [0, s * uScale],
                 [vScale, (s + seg) * uScale], [0, (s + seg) * uScale]];
      for (var k = 0; k < 6; k++) {
        P.push(t[k][0], y, t[k][1]);
        if (up) Nr.push(0, 1, 0); else { Nr.push(0, 0, 0); }
        U.push(uvs[k][0], uvs[k][1]);
      }
      Q.push([a0[0], a0[1], b0[0], b0[1], b1[0], b1[1], a1[0], a1[1]]);
      s += seg;
    }
  };

  /* Bande verticale (face de bordure) entre une ligne au sol et la meme surelevee. */
  Builder.prototype.wall = function (mat, A, y0, y1, uScale, flip) {
    this._init(mat);
    var P = this.pos[mat], Nr = this.nor[mat], U = this.uv[mat], Q = this.quads[mat];
    var s = 0;
    for (var i = 0; i < A.length - 1; i++) {
      var a0 = A[i], a1 = A[i + 1];
      var seg = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
      var idx = flip ? [[0, y1], [0, y0], [1, y0], [0, y1], [1, y0], [1, y1]]
                     : [[0, y0], [0, y1], [1, y1], [0, y0], [1, y1], [1, y0]];
      // normale horizontale de la face, perpendiculaire au segment
      var dx = a1[0] - a0[0], dz = a1[1] - a0[1];
      var dl = Math.hypot(dx, dz) || 1;
      var nx = flip ? dx / dl : -dx / dl, nz = flip ? dz / dl : -dz / dl;
      for (var k = 0; k < 6; k++) {
        var pt = idx[k][0] === 0 ? a0 : a1;
        P.push(pt[0], idx[k][1], pt[1]);
        Nr.push(nx, 0, nz);
        U.push(idx[k][0] * uScale, s * 0.5);
      }
      Q.push([a0[0], a0[1], a1[0], a1[1], a1[0], a1[1], a0[0], a0[1]]);
      s += seg;
    }
  };

  // ------------------------------------------------------- detection terre-plein
  /* Cherche les couples de chaussees (sens uniques) paralleles portant le meme nom. */
  function findMedianPairs(edges) {
    var byName = {}, i, j;
    for (i = 0; i < edges.length; i++) {
      var e = edges[i];
      if (e.ow !== 1 || !e.n) continue;
      (byName[e.n] = byName[e.n] || []).push(e);
    }
    var pairs = [];
    for (var name in byName) {
      var list = byName[name];
      for (i = 0; i < list.length; i++) {
        for (j = i + 1; j < list.length; j++) {
          var a = list[i], b = list[j];
          if (a.h !== b.h) continue;
          var A = toXZ(a.p), B = toXZ(b.p);
          var da = Math.atan2(A[A.length - 1][1] - A[0][1], A[A.length - 1][0] - A[0][0]);
          var db = Math.atan2(B[B.length - 1][1] - B[0][1], B[B.length - 1][0] - B[0][0]);
          var diff = Math.abs(((da - db + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2);
          if (diff > PARALLEL_TOL) continue;
          // ecart moyen par projection des sommets de A sur B
          var sum = 0, cnt = 0, ok = 0;
          for (var k = 0; k < A.length; k++) {
            var r = nearestOnPolyline(A[k], B);
            if (r.d < 40) { sum += r.d; cnt++; if (r.d >= MIN_MEDIAN && r.d <= MAX_MEDIAN) ok++; }
          }
          if (cnt < 2 || ok / cnt < 0.6) continue;
          var gap = sum / cnt;
          if (gap < MIN_MEDIAN || gap > MAX_MEDIAN) continue;
          pairs.push({ a: a, b: b, A: A, B: B, gap: gap, name: name });
        }
      }
    }
    return pairs;
  }

  // ------------------------------------------------------------------ generation
  function buildGeometry(doc, opts) {
    opts = opts || {};
    if (opts.window) WINDOW = opts.window;
    var edges = doc.edges || doc;
    var B = new Builder();
    var stats = { edges: 0, asphaltKm: 0, medianPairs: 0, triangles: 0, byClass: {} };

    var kept = [];
    for (var i = 0; i < edges.length; i++) {
      var e = edges[i];
      var any = false;
      for (var k = 0; k < e.p.length; k++) if (inWindow(e.p[k], CLIP_MARGIN)) { any = true; break; }
      if (any) kept.push(e);
    }

    var i2;
    for (i2 = 0; i2 < kept.length; i2++) {
      var ed = kept[i2];
      var pr = profile(ed.h);
      var P = toXZ(ed.p);
      if (P.length < 2) continue;
      var N = vertexNormals(P);
      var half = ed.w / 2;

      // chaussee
      var L = offset(P, N, -half), R = offset(P, N, half);
      B.ribbon('asphalt', L, R, 0.02, true, 1 / 6, ed.w / 6);

      // caniveaux (bandes au pied des bordures, legerement en contrebas)
      if (pr.gutter > 0) {
        var gl0 = offset(P, N, half), gl1 = offset(P, N, half + pr.gutter);
        B.ribbon('gutter', gl0, gl1, 0.008, true, 1 / 2, pr.gutter);
        var gr0 = offset(P, N, -half), gr1 = offset(P, N, -half - pr.gutter);
        B.ribbon('gutter', gr1, gr0, 0.008, true, 1 / 2, pr.gutter);
      }

      // bordures + trottoirs
      if (pr.kerb > 0) {
        var kA = offset(P, N, half + pr.gutter);
        var kB = offset(P, N, half + pr.gutter + pr.kerb);
        B.wall('kerb', kA, 0, pr.kerbH, 1, false);
        B.ribbon('kerb', kA, kB, pr.kerbH, true, 1 / 1.2, pr.kerb);
        var kC = offset(P, N, -half - pr.gutter);
        var kD = offset(P, N, -half - pr.gutter - pr.kerb);
        B.wall('kerb', kC, 0, pr.kerbH, 1, true);
        B.ribbon('kerb', kD, kC, pr.kerbH, true, 1 / 1.2, pr.kerb);
        if (pr.walk > 0) {
          var wA = offset(P, N, half + pr.gutter + pr.kerb);
          var wB = offset(P, N, half + pr.gutter + pr.kerb + pr.walk);
          B.ribbon('sidewalk', wA, wB, pr.kerbH, true, 1 / 3, pr.walk);
          var wC = offset(P, N, -half - pr.gutter - pr.kerb);
          var wD = offset(P, N, -half - pr.gutter - pr.kerb - pr.walk);
          B.ribbon('sidewalk', wD, wC, pr.kerbH, true, 1 / 3, pr.walk);
        }
      }

      var km = 0;
      for (var s = 0; s < P.length - 1; s++) km += Math.hypot(P[s + 1][0] - P[s][0], P[s + 1][1] - P[s][1]);
      stats.asphaltKm += km;
      stats.byClass[ed.h] = (stats.byClass[ed.h] || 0) + 1;
      stats.edges++;
    }

    // terre-plein central : remplissage entre les deux chaussees d'un meme axe
    var pairs = findMedianPairs(kept);
    stats.medianPairs = pairs.length;
    for (var pi = 0; pi < pairs.length; pi++) {
      var pair = pairs[pi];
      var pA = profile(pair.a.h);
      if (!pA.median) continue;
      var NA = vertexNormals(pair.A), NB = vertexNormals(pair.B);
      // cote interieur = cote tourne vers l'autre chaussee
      var midA = [(pair.A[0][0] + pair.A[pair.A.length - 1][0]) / 2,
                  (pair.A[0][1] + pair.A[pair.A.length - 1][1]) / 2];
      var midB = [(pair.B[0][0] + pair.B[pair.B.length - 1][0]) / 2,
                  (pair.B[0][1] + pair.B[pair.B.length - 1][1]) / 2];
      var iA = 0;
      for (var ia = 0; ia < pair.A.length; ia++) {
        if (Math.hypot(pair.A[ia][0] - midA[0], pair.A[ia][1] - midA[1]) <
            Math.hypot(pair.A[iA][0] - midA[0], pair.A[iA][1] - midA[1])) iA = ia;
      }
      var iB = 0;
      for (var ib = 0; ib < pair.B.length; ib++) {
        if (Math.hypot(pair.B[ib][0] - midB[0], pair.B[ib][1] - midB[1]) <
            Math.hypot(pair.B[iB][0] - midB[0], pair.B[iB][1] - midB[1])) iB = ib;
      }
      var sA = (midB[0] - pair.A[iA][0]) * NA[iA][0] + (midB[1] - pair.A[iA][1]) * NA[iA][1] >= 0 ? 1 : -1;
      var sB = (midA[0] - pair.B[iB][0]) * NB[iB][0] + (midA[1] - pair.B[iB][1]) * NB[iB][1] >= 0 ? 1 : -1;
      var innerA = offset(pair.A, NA, sA * pair.a.w / 2);
      var innerB = offset(pair.B, NB, sB * pair.b.w / 2);
      // pour chaque sommet du bord interieur de A, projection sur celui de B
      var line2 = [];
      for (var q = 0; q < innerA.length; q++) {
        line2.push(nearestOnPolyline(innerA[q], innerB).p);
      }
      B.ribbon('median', innerA, line2, 0.12, true, 1 / 2.5, 1 / 2.5, 0.6);
      // bordures du terre-plein
      B.wall('medianKerb', innerA, 0.02, 0.12, 1, false);
    }

    // comptage des triangles
    for (var m in B.pos) stats.triangles += B.pos[m].length / 9;

    return {
      pos: B.pos, nor: B.nor, uv: B.uv, quads: B.quads,
      stats: stats, pairs: pairs.map(function (p) {
        return { name: p.name, gap: Math.round(p.gap * 10) / 10, h: p.a.h };
      })
    };
  }

  // ---------------------------------------------------------------- Three.js
  function toObject3D(THREE, geo, mats) {
    var group = new THREE.Group();
    group.name = 'routes-reelles';
    var defaults = {
      asphalt: { color: 0x2f3237, roughness: 0.96, metalness: 0.0 },
      gutter: { color: 0x6b6862, roughness: 0.95, metalness: 0.0 },
      kerb: { color: 0xd8d3c6, roughness: 0.9, metalness: 0.0 },
      sidewalk: { color: 0xbdb3a4, roughness: 0.92, metalness: 0.0 },
      median: { color: 0xa8523f, roughness: 0.9, metalness: 0.0 },
      medianKerb: { color: 0xd9d2c2, roughness: 0.9, metalness: 0.0 }
    };
    for (var m in geo.pos) {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(geo.pos[m], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(geo.uv[m], 2));
      if (geo.nor && geo.nor[m] && geo.nor[m].length === geo.pos[m].length) {
        g.setAttribute('normal', new THREE.Float32BufferAttribute(geo.nor[m], 3));
      } else {
        g.computeVertexNormals();
      }
      var conf = (mats && mats[m]) || defaults[m] || { color: 0x999999 };
      var mat = (conf.isMaterial) ? conf : new THREE.MeshStandardMaterial(conf);
      var mesh = new THREE.Mesh(g, mat);
      mesh.name = 'route-' + m;
      mesh.receiveShadow = true;
      mesh.castShadow = false;
      if (m === 'kerb' || m === 'medianKerb') mesh.castShadow = true;
      mesh.matrixAutoUpdate = false;
      group.add(mesh);
    }
    return group;
  }

  return {
    WINDOW: WINDOW,
    PROFILES: PROFILES,
    buildGeometry: buildGeometry,
    findMedianPairs: findMedianPairs,
    toObject3D: toObject3D,
    load: function (url) {
      return fetch(url).then(function (r) { return r.json(); });
    }
  };
}));
