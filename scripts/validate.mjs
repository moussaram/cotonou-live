import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const [html, p1, p2, p3, p4, p5] = await Promise.all([
  read('../index.html'), read('../src/p1.html'), read('../src/p2.js'),
  read('../src/p3.js'), read('../src/p4.js'), read('../src/p5.js'),
]);
assert.equal(html, [p1,p2,p3,p4,p5].join(''), 'index.html must match the ordered source assembly');
assert.match(html, /name="viewport"[^>]*viewport-fit=cover/);
assert.match(p5, /screen\.orientation\.lock\('landscape'\)/);
assert.match(p5, /function start\(\)[\s\S]*?running=true;gameHour=12\.5;prevHr=gameHour;/,
  'Start must enter gameplay immediately in daytime');
assert.match(p5, /addEventListener\('pointerup',e=>\{if\(e\.pointerType==='touch'\)start\(\);\}\)/);
assert.match(p1, /#title\[hidden\]\{display:none!important;visibility:hidden!important;pointer-events:none!important\}/);
const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(([,attrs])=>!/\bsrc\s*=/i.test(attrs)).map(([, ,code])=>code);
assert.ok(scripts.length>0);
for(const code of scripts)new Function(code);
console.log('OK: assembly, mobile viewport, immediate touch start, daytime lighting and JS syntax.');
