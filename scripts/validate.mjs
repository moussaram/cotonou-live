import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const [html, p1, p2, p3, p4, p5] = await Promise.all([
  read('../index.html'),
  read('../src/p1.html'),
  read('../src/p2.js'),
  read('../src/p3.js'),
  read('../src/p4.js'),
  read('../src/p5.js'),
]);

assert.equal(html, [p1, p2, p3, p4, p5].join(''),
  'index.html must be the exact concatenation of src/p1.html through src/p5.js');

assert.match(html, /name="viewport"[^>]*viewport-fit=cover/,
  'Mobile viewport must include safe-area support');
assert.match(p5, /screen\.orientation\.lock\('landscape'\)/,
  'Mobile gameplay must request native landscape orientation');
assert.match(p5, /notice\.hidden=\!\(isTouch&&portrait\)/,
  'Portrait warning must only block touch devices');
assert.match(p5, /if\(isTouch&&\!\(await tryLandscape\(\)\)\)/,
  'Landscape gate must not block desktop users');

const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(([, attrs]) => !/\bsrc\s*=/i.test(attrs))
  .map(([, , code]) => code);
assert.ok(inlineScripts.length > 0, 'The assembled game must contain its inline runtime');
for (const code of inlineScripts) new Function(code);

console.log('OK: source assembly, mobile viewport, landscape gate and inline JavaScript syntax.');
