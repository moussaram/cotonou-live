#!/usr/bin/env node
/* R2 - controle : exporte la geometrie generee par src/roads3d.js
 * vers /tmp/r2-geo.json pour le rendu 2D (tools/r2-plan.py).
 *
 *   node tools/r2-dump.js [sortie.json]
 */
const fs = require('fs');
const path = require('path');
const R = require(path.join(__dirname, '..', 'src', 'roads3d.js'));

const doc = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'data', 'roads.json'), 'utf8'));
const geo = R.buildGeometry(doc, { window: { cx: 0, cy: 276, hw: 450, hh: 594 } });

const out = process.argv[2] || '/tmp/r2-geo.json';
fs.writeFileSync(out, JSON.stringify({
  window: { cx: 0, cy: 276, hw: 450, hh: 594 },
  quads: geo.quads,
  stats: geo.stats,
  pairs: geo.pairs
}));
console.log('troncons generes :', geo.stats.edges);
console.log('longueur chaussee:', (geo.stats.asphaltKm / 1000).toFixed(2), 'km');
console.log('triangles        :', Math.round(geo.stats.triangles));
console.log('terre-pleins     :', geo.stats.medianPairs);
console.log('classes          :', JSON.stringify(geo.stats.byClass));
console.log('surfaces (quads) :', Object.keys(geo.quads).map(k => k + '=' + geo.quads[k].length).join(' '));
console.log('ecrit            :', out);
