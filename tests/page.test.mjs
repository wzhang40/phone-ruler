// Node-only tests: safety rules, the device data, and the documents that describe them.
// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { checkPage } from './page-check.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = read('index.html');
const readme = read('README.md');
const tutorial = read('TUTORIAL.md');
// The device table is our own code; it runs in an empty sandbox that can reach nothing.
const DEVICES = vm.runInNewContext(/const DEVICES = (\[[\s\S]*?\n\]);/.exec(html)[1]);

test('the page passes every page-check rule', () => {
  const failed = checkPage(html, []).filter(r => !r.ok && r.rule !== 'ascii');
  assert.deepEqual(failed, []);
});

test('the page is plain ASCII', () => {
  assert.ok(/^[\x09\x0a\x0d\x20-\x7e]*$/.test(html));
});

test('every display: pixels, density and stated diagonal agree within 1.5%', () => {
  // A wrong density is the error that matters most (the ruler scales with it). The stated diagonal
  // is an independent number from the same spec sheet, rounded to 0.1 inch, so they cross-check.
  for (const d of DEVICES) {
    const diag = Math.hypot(d.px[0], d.px[1]) / d.ppi;
    assert.ok(Math.abs(diag / d.diag - 1) < 0.015, `${d.name}: ${diag.toFixed(2)} in vs ${d.diag} in`);
    assert.ok(d.px[0] < d.px[1], d.name + ': short side first');
  }
});

test('every Apple display: CSS size times pixel ratio matches the panel', () => {
  // These models draw at 3x and then scale down to the panel; all others match exactly.
  const scaledDown = ['iPhone 12 mini, 13 mini', 'iPhone Duo (inner screen)'];
  for (const d of DEVICES.filter(x => x.pt)) {
    const drawn = [d.pt[0] * d.dpr, d.pt[1] * d.dpr];
    if (scaledDown.includes(d.name)) {
      assert.ok(drawn[0] > d.px[0] && drawn[0] < d.px[0] * 1.08, d.name);
      assert.ok(Math.abs(drawn[0] / drawn[1] - d.px[0] / d.px[1]) < 0.005, d.name + ' shape');
    } else {
      assert.deepEqual(drawn, [...d.px], d.name); // copy: the sandbox has its own Array
    }
  }
});

test('names are unique, and Pixel entries carry the model name the browser reports', () => {
  assert.equal(new Set(DEVICES.map(d => d.name)).size, DEVICES.length);
  for (const d of DEVICES.filter(x => x.os === 'pixel')) assert.ok(d.name.startsWith(d.model), d.name);
  for (const d of DEVICES.filter(x => x.os !== 'pixel')) assert.ok(d.pt && d.dpr && !d.model, d.name);
});

test('the README lists every display in the table with its numbers', () => {
  for (const d of DEVICES) {
    const row = `| ${d.name} | ${d.px[0]} x ${d.px[1]} | ${d.ppi} | ${(d.px[0] / d.ppi * 25.4).toFixed(2)} |`;
    assert.ok(readme.includes(row), 'README is missing: ' + row);
  }
  const rows = readme.split('\n').filter(l => /^\| (iPhone|iPad|Pixel)/.test(l)).length;
  assert.equal(rows, DEVICES.length, 'README has extra device rows');
});

test('the README states the fine-adjustment range the page enforces', () => {
  assert.match(html, /id="adjust" type="range" min="90" max="110"/);
  assert.match(html, /Math\.min\(110, Math\.max\(90, v\)\)/);
  assert.match(readme, /90% to 110%/);
});

test('the tutorial quotes the scale formula exactly as the page has it', () => {
  const lines = [
    'function shortSideMm(d) { return d.px[0] / d.ppi * MM_PER_INCH; }',
    'const base = state.device >= 0 ? screenShortCss() / shortSideMm(DEVICES[state.device]) : CSS_PX_PER_MM;'
  ];
  for (const l of lines) {
    assert.ok(html.includes(l), 'page: ' + l);
    assert.ok(tutorial.includes(l), 'tutorial: ' + l);
  }
});

// ---- Fasteners ----
const METRIC = vm.runInNewContext(/const METRIC = (\[[\s\S]*?\n\]);/.exec(html)[1]);
const INCH_RAW = vm.runInNewContext(/const INCH = (\[[\s\S]*?\n\])\.map/.exec(html)[1]);

test('metric fastener data is self-consistent', () => {
  let last = 0;
  for (const f of METRIC) {
    assert.equal(f.name, 'M' + f.d, f.name);
    assert.ok(f.d > last, f.name + ' sizes ascend'); last = f.d;
    assert.ok(f.p > 0 && f.p < f.d / 4, f.name + ' pitch');
    assert.ok(f.s > 1.4 * f.d && f.s < 2.1 * f.d, f.name + ' nut across flats');
    assert.ok(f.m > 0.75 * f.d && f.m < 0.95 * f.d, f.name + " nut height (M5 is 0.94 d in ISO 4032)");
    assert.ok(f.boltK > 0.6 * f.d && f.boltK <= 0.7 * f.d, f.name + ' bolt head height');
    assert.ok(f.d1 > f.d && f.d1 < f.d + 1.2 && f.d2 > 1.8 * f.d && f.h > 0, f.name + ' washer');
    assert.ok(f.dk >= 1.5 * f.d && f.ck === f.d && f.key < f.dk / 1.5, f.name + ' cap screw');
  }
});

test('inch fastener data is self-consistent', () => {
  for (const f of INCH_RAW) {
    assert.ok(f.s > 1.4 * f.d && f.s < 1.8 * f.d && f.m > 0.8 * f.d && f.m < 0.9 * f.d, f.name);
    assert.ok(f.tpi >= 8 && f.tpi <= 20, f.name);
  }
});

test('the README fastener tables match the page', () => {
  for (const f of METRIC) {
    const row = '| ' + [f.name, f.p, f.s, f.m, f.boltK, f.d1, f.d2, f.h, f.dk, f.ck, f.key].join(' | ') + ' |';
    assert.ok(readme.includes(row), 'README is missing: ' + row);
  }
  const frac = x => { for (let den = 1; den <= 64; den *= 2) { const n = Math.round(x * den); if (Math.abs(n / den - x) < 1e-9) {
    const w = Math.floor(n / den), r = n % den; return r === 0 ? String(w) : (w ? w + ' ' : '') + r + '/' + den; } } return String(x); };
  for (const f of INCH_RAW) {
    const row = `| ${f.name.replace('"', '')} | ${f.tpi} | ${frac(f.s)} | ${frac(f.m)} |`;
    assert.ok(readme.includes(row), 'README is missing: ' + row);
  }
});

// ---- Reference cards (data is checked in the browser test; here: the document and fixed points) ----
const cardsDoc = read('CARDS.md');
test('CARDS.md lists every reference card item exactly as the page describes it', () => {
  // Notes are built in the page from its data; the browser test checks they match CARDS.md line by line.
  assert.match(cardsDoc, /## Sources/);
  for (const heading of ['Drills and taps', 'Wire gauges', 'Coins', 'Paper, cards and photos', 'Batteries', 'Rings and beads', 'Electronics', 'Pipes and tubes']) {
    assert.ok(cardsDoc.includes('### ' + heading), heading);
  }
});

test('reference numbers match published values', () => {
  // Spot checks against values printed in the sources, typed here independently of the page.
  const lines = [
    'AWG 10: 2.588 mm across', 'AWG 0: 8.251 mm across', 'AWG 24: 0.511 mm across',
    'US size 7: inside 17.3 mm across', 'Tap drill for M6 x 1: 5 mm', 'Tap drill for 1/4-20 UNC: #7 (0.2010")',
    'Quarter: 24.26 mm across, 1.75 mm thick', '2 euro: 25.75 mm across, 2.2 mm thick',
    'AA (IEC LR6): 14.5 mm across, 50.5 mm long', 'CR2032: 20 mm across, 3.2 mm thick', '18650: 18 mm across, 65 mm long',
    'A4 (ISO 216): 210 x 297 mm', '0805 (metric 2012): 2 x 1.25 mm', 'NPS 1/2 steel pipe (ASME B36.10): 21.3 mm outside'
  ];
  for (const l of lines) assert.ok(cardsDoc.includes(l), l);
});

test('instructions measure from the drawn 0 line, and placing things on the glass is always gentle', () => {
  // The glass reaches past the display and its sides can be hidden or curved, so nothing may be
  // measured from the edge of the screen; and anything laid on the glass is laid gently (DECISIONS.md D10, D11).
  for (const [name, body] of [['index.html', html], ['README.md', readme], ['TUTORIAL.md', tutorial], ['CARDS.md', cardsDoc]]) {
    const fromEdge = body.split('\n').filter(l => /(from|with|along) the left edge of the screen|left edge of the screen \(0\)/i.test(l));
    assert.deepEqual(fromEdge, [], name + ': measures from the screen edge');
    const rough = body.split('\n').filter(l => /\b(lay|place|stand|put|rest)\b[^.]{0,30}\b(on|onto)\b/i.test(l) && !/gently|Keep sharp|nothing|never|D10|D11|lesson|Design for/i.test(l));
    assert.deepEqual(rough, [], name + ': placing without "gently"');
  }
});
