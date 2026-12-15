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
