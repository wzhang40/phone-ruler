// Browser tests: detection, scale, controls and safety in real browser engines (Playwright).
// Run: npm run test:browser            (all engines installed)
//      ENGINES=chromium npm run test:browser
// Phones are simulated by setting the screen size, pixel ratio and user agent the page would see.
// That checks the page's logic, not the real devices: see README "What has been checked".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import * as pw from 'playwright';

const pagePath = fileURLToPath(new URL('../index.html', import.meta.url));
const pageUrl = pathToFileURL(pagePath).href;
const html = readFileSync(pagePath, 'utf8');
// Read the device table from the page (our own file, run in an empty sandbox with no access to anything).
const DEVICES = vm.runInNewContext(/const DEVICES = (\[[\s\S]*?\n\]);/.exec(html)[1]);
const shortMm = d => d.px[0] / d.ppi * 25.4;

const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1';
const IPAD_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15';
const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';

const engines = (process.env.ENGINES || 'chromium,firefox,webkit').split(',');

async function openPage(browser, opts, problems) {
  const ctx = await browser.newContext(opts.context);
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) problems.push('console: ' + m.text()); });
  page.on('pageerror', e => problems.push('error: ' + e.message));
  page.on('request', r => { if (r.url() !== pageUrl) problems.push('request: ' + r.url()); });
  if (opts.touchPoints) {
    // A real iPad reports 5 touch points; Playwright's touch emulation reports 1.
    await page.addInitScript(n => Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => n }), opts.touchPoints);
  }
  if (opts.model) {
    // Android Chrome gives the model name only through Client Hints; set them as the browser would.
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setUserAgentOverride', {
      userAgent: ANDROID_UA,
      userAgentMetadata: { platform: 'Android', platformVersion: '17.0.0', architecture: '', model: opts.model, mobile: true }
    });
  }
  await page.goto(pageUrl);
  await page.waitForFunction(() => document.getElementById('status').textContent !== '', null, { timeout: 5000 });
  return { ctx, page };
}

const info = page => page.evaluate(() => ({
  device: state.device, k: pxPerMm(),
  status: document.getElementById('status').textContent,
  warn: document.getElementById('warn').textContent,
  options: [...document.querySelectorAll('#model optgroup')].map(g => g.label)
}));

function iosContext(d, ua) {
  return { userAgent: ua, viewport: { width: d.pt[0], height: d.pt[1] }, screen: { width: d.pt[0], height: d.pt[1] },
    deviceScaleFactor: d.dpr, hasTouch: true };
}

for (const engine of engines) {
  const type = pw[engine];
  let browser;
  try { browser = await type.launch(); } catch (e) { test(engine + ' (not installed)', { skip: e.message.split('\n')[0] }, () => {}); continue; }
  // Firefox has no isMobile and no touch-point override, so the iPad and Pixel checks need Chromium or WebKit.
  const firefox = engine === 'firefox';

  test(engine + ': each iPhone and iPad screen size is detected, or offered as a choice', async () => {
    for (const d of DEVICES.filter(x => x.pt)) {
      if (firefox && d.os === 'ipad') continue;
      const problems = [];
      const ctxOpts = iosContext(d, d.os === 'ipad' ? IPAD_UA : IPHONE_UA);
      if (!firefox) ctxOpts.isMobile = true;
      const { ctx, page } = await openPage(browser, { context: ctxOpts, touchPoints: d.os === 'ipad' ? 5 : 0 }, problems);
      const r = await info(page);
      const same = DEVICES.filter(x => x.os === d.os && x.pt && x.pt[0] === d.pt[0] && x.pt[1] === d.pt[1] && x.dpr === d.dpr);
      const zoomSize = ['320x568@2', '320x693@3', '375x812@3'].includes(d.pt.join('x') + '@' + d.dpr);
      if (same.every(x => Math.abs(shortMm(x) - shortMm(d)) < 0.05) && !zoomSize) {
        assert.equal(DEVICES[r.device]?.name, same[0].name, d.name + ': ' + r.status);
        assert.ok(Math.abs(r.k - d.pt[0] / shortMm(d)) < 1e-9, d.name + ' scale');
        assert.match(r.status, /^Detected/);
        assert.equal(r.warn, '', d.name + ' warning');
      } else {
        assert.equal(r.device, -1, d.name + ' should ask');
        assert.ok(r.options.includes('Matches this screen'), d.name + ' should list the matches');
      }
      assert.deepEqual(problems, [], d.name);
      await ctx.close();
    }
  });

  test(engine + ': iPhone Display Zoom size asks, and lists the larger phones', { skip: firefox }, async () => {
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { ...iosContext({ pt: [375, 812], dpr: 3 }, IPHONE_UA), isMobile: true } }, problems);
    const names = await page.evaluate(() => [...document.querySelectorAll('#model optgroup')[0].children].map(o => o.textContent));
    assert.ok(names.includes('iPhone 11 Pro') && names.includes('iPhone 12 mini, 13 mini'));
    assert.ok(names.some(n => n.includes('16 Pro Max')), names.join('; '));
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': Pixel phones are detected by model name, foldables by screen shape', { skip: engine !== 'chromium' }, async () => {
    for (const d of DEVICES.filter(x => x.os === 'pixel')) {
      const dpr = 2.625;
      const w = Math.round(d.px[0] / dpr), h = Math.round(d.px[1] / dpr);
      const problems = [];
      const { ctx, page } = await openPage(browser, { model: d.model, context: {
        viewport: { width: w, height: h }, screen: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true } }, problems);
      const r = await info(page);
      assert.equal(DEVICES[r.device]?.name, d.name, r.status);
      assert.ok(Math.abs(r.k - w / shortMm(d)) < 1e-9);
      assert.deepEqual(problems, [], d.name);
      await ctx.close();
    }
  });

  test(engine + ': turning an Android phone sideways keeps the scale', { skip: engine !== 'chromium' }, async () => {
    // Android swaps screen.width and screen.height in landscape; the scale must use the short side.
    const d = DEVICES.find(x => x.name === 'Pixel 9 Pro');
    const problems = [];
    const { ctx, page } = await openPage(browser, { model: d.model, context: {
      viewport: { width: 915, height: 412 }, screen: { width: 915, height: 412 }, deviceScaleFactor: 2.8, isMobile: true, hasTouch: true } }, problems);
    const r = await info(page);
    assert.equal(DEVICES[r.device]?.name, d.name);
    assert.ok(Math.abs(r.k - 412 / shortMm(d)) < 1e-9, 'scale ' + r.k);
    assert.equal(r.warn, '');
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': an unknown computer uses the nominal size and says so', async () => {
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { viewport: { width: 1000, height: 700 } } }, problems);
    const r = await info(page);
    assert.equal(r.device, -1);
    assert.ok(Math.abs(r.k - 96 / 25.4) < 1e-9);
    assert.match(r.status, /^Could not detect/);
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': ruler, units, marks, adjustment and warnings', { skip: firefox }, async () => {
    const d = DEVICES.find(x => x.name.startsWith('iPhone 16 Pro,'));
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    const k = (await info(page)).k;
    // A tap about 50 mm from the 0 line, which is 5 mm in from the side of the display. WebKit rounds
    // pointer positions to whole CSS pixels, so tap on a whole pixel and work out the reading from it.
    const x0 = await page.evaluate(() => frame(pxPerMm()).x);
    assert.ok(Math.abs(x0 - 5 * k) < 1e-9, 'the 0 line is 5 mm in');
    const cx = Math.round(x0 + 50 * k), mm = (cx - x0) / k;
    assert.ok(Math.abs(mm - 50) < 0.1);
    await page.mouse.click(cx, 10);
    assert.equal(await page.textContent('#reading'), 'Mark at ' + mm.toFixed(1) + ' mm');
    await page.check('input[value=cm]');
    assert.equal(await page.textContent('#reading'), 'Mark at ' + (mm / 10).toFixed(2) + ' cm');
    await page.check('input[value=in]');
    assert.equal(await page.textContent('#reading'), 'Mark at ' + (mm / 25.4).toFixed(3) + ' in');
    // Nothing is drawn in the margins: the pixel 1 mm in from the side is margin grey.
    const px = await page.evaluate(() => { const c = document.getElementById('ruler'), r = devicePixelRatio, k = pxPerMm();
      return Array.from(c.getContext('2d').getImageData(Math.round(1 * k * r), Math.round(2 * k * r), 1, 1).data); });
    assert.deepEqual(px, [238, 238, 238, 255]);
    // The canvas is 20 mm tall, drawn at full device resolution.
    const c = await page.evaluate(() => { const c = document.getElementById('ruler'); return [c.getBoundingClientRect().height, c.width, c.clientWidth]; });
    assert.equal(c[0], Math.round(20 * k) + 2); // 2 px spare below the ticks
    assert.equal(c[1], Math.round(c[2] * d.dpr));
    // Fine adjustment scales the ruler and is clamped to 90%..110%. It sits in the "Screen scale"
    // section, which starts closed when the device is detected.
    assert.equal(await page.evaluate(() => document.getElementById('scale').open), false);
    await page.click('summary');
    await page.fill('#adjust', '105');
    assert.ok(Math.abs((await info(page)).k - 1.05 * k) < 1e-9);
    await page.evaluate(() => { const a = document.getElementById('adjust'); a.value = '500'; a.dispatchEvent(new Event('input')); });
    assert.ok(Math.abs((await info(page)).k - 1.10 * k) < 1e-9);
    await page.click('#reset');
    assert.ok(Math.abs((await info(page)).k - k) < 1e-9);
    // The card outline adds its height below the ruler: upright (85.60 mm) because the phone is
    // only 66.6 mm wide.
    await page.check('#card');
    const h = await page.evaluate(() => document.getElementById('ruler').getBoundingClientRect().height);
    assert.equal(h, Math.round(20 * k) + Math.round(85.60 * k) + 12 + 2);
    assert.deepEqual(problems, []);
    await ctx.close();
    // A page narrower than the screen (browser zoom, split view) warns.
    const narrow = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), viewport: { width: 300, height: 874 } } }, problems);
    assert.match((await info(narrow.page)).warn, /not as wide as the screen/);
    assert.deepEqual(problems, []);
    await narrow.ctx.close();
  });

  test(engine + ': every tool, shape and fastener part draws without errors', { skip: firefox }, async () => {
    const d = DEVICES.find(x => x.name.startsWith('iPhone 16 Pro,'));
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    const tools = await page.evaluate(() => Object.keys(TOOLS));
    assert.deepEqual(tools, ['ruler', 'square', 'protractor', 'compass', 'shapes', 'fasteners', 'drills', 'wire', 'coins', 'paper', 'batteries', 'rings', 'electronics', 'pipes', 'fonts', 'range']);
    for (const unit of ['mm', 'in']) {
      await page.check('input[value=' + unit + ']');
      for (const t of tools) {
        await page.selectOption('#tool', t);
        assert.notEqual(await page.textContent('#reading'), '', t);
      }
      await page.selectOption('#tool', 'shapes');
      for (const sh of await page.evaluate(() => Object.keys(SHAPES))) {
        await page.selectOption('#params select >> nth=0', sh);
        // Every description draws, and the reading gives the formula, then the length.
        for (const rep of await page.evaluate(sh => repsOf(sh).map(r => r.id), sh)) {
          if (rep !== 'p') await page.selectOption('#params select >> nth=1', rep);
          const r = await page.textContent('#reading');
          assert.ok(r.startsWith(await page.evaluate(sh => SHAPES[sh].formula(shapeValues(state.values.shapes)), sh) + '.'), sh + ' ' + rep + ': ' + r);
          assert.match(r, /(Perimeter|Length) /, sh + ' ' + rep);
        }
      }
      await page.selectOption('#tool', 'fasteners');
      for (const sys of ['metric', 'inch']) {
        await page.selectOption('#params label:nth-of-type(1) select', sys);
        const parts = await page.$$eval('#params label:nth-of-type(2) option', os => os.map(o => o.value));
        assert.deepEqual(parts, sys === 'metric' ? ['gauge', 'nut', 'bolt', 'washer', 'cap', 'pitch'] : ['gauge', 'nut', 'pitch']);
        const sizes = await page.$$eval('#params label:nth-of-type(3) option', os => os.map(o => o.value));
        for (const part of parts) {
          await page.selectOption('#params label:nth-of-type(2) select', part);
          for (const size of sizes) {
            await page.selectOption('#params label:nth-of-type(3) select', size);
            const r = await page.textContent('#reading');
            if (part !== 'gauge') assert.ok(r.includes(size), part + ' ' + size + ': ' + r);
            // The page grows to fit the drawing: the size gauge's last circle, or the part's views.
            const fits = await page.evaluate(() => {
              const h = document.getElementById('ruler').getBoundingClientRect().height, k = pxPerMm(), v = state.values.fasteners;
              if (v.part === 'gauge') return gaugeLayout(k, frame(k).w, v.system === 'inch' ? INCH : METRIC).height <= h;
              const f = fastener(v);
              return (8 + (f.boltK || f.ck || f.m) + Math.min(3 * f.d, 60)) * k <= h && Math.max(f.s * 1.155, f.d2 || 0, f.dk || 0) * k <= h;
            });
            assert.ok(fits, part + ' ' + size + ' fits');
          }
        }
      }
    }
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': number fields convert units, clamp, and ignore bad input', { skip: firefox }, async () => {
    const d = DEVICES.find(x => x.name.startsWith('iPhone 16 Pro,'));
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    await page.selectOption('#tool', 'compass');
    const field = '#params input[type=number]';
    const radius = () => page.evaluate(() => state.values.compass.r);
    assert.equal(await page.inputValue(field), '20');
    await page.check('input[value=cm]');
    assert.equal(await page.inputValue(field), '2');            // 20 mm shown as 2 cm
    await page.fill(field, '4');
    assert.equal(await radius(), 40);                          // 4 cm kept as 40 mm
    await page.fill(field, '9999');
    assert.equal(await radius(), 400);                         // clamped to the 400 mm maximum
    await page.fill(field, '');
    assert.equal(await radius(), 400);                         // empty: last good value stays
    await page.fill(field, '-5');
    assert.equal(await radius(), 0.5);                         // clamped to the minimum
    await page.check('input[value=in]');
    await page.fill(field, '1');
    assert.equal(await radius(), 25.4);
    assert.match(await page.textContent('#reading'), /^Radius r = 1\.000 in, diameter d = 2\.000 in/);
    // Whole-number fields round.
    await page.selectOption('#tool', 'shapes');
    await page.fill('#params label:nth-of-type(3) input', '7.6');   // after Shape and Described by
    assert.equal(await page.evaluate(() => state.values.shapes['polygon.n']), 8);
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': taps set the protractor angle and move the compass centre', { skip: firefox }, async () => {
    const d = DEVICES.find(x => x.name.startsWith('iPhone 16 Pro,'));
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    await page.selectOption('#tool', 'protractor');
    const box = await page.evaluate(() => { const r = document.getElementById('ruler').getBoundingClientRect(); return [r.width, r.height]; });
    const f = await page.evaluate(() => frame(pxPerMm()));
    const cx = f.x + f.w / 2, cy = box[1] - 6;
    await page.mouse.click(Math.round(cx + 100), Math.round(cy - 100));   // 45 degrees, up to the right
    assert.match(await page.textContent('#reading'), /^Angle 45\.0° from the right, 135\.0° from the left/);
    await page.mouse.click(Math.round(cx - 100), Math.round(cy - 173));   // about 120 degrees
    const a = Number(/^Angle ([\d.]+)/.exec(await page.textContent('#reading'))[1]);
    assert.ok(Math.abs(a - 120.03) < 0.3, String(a));
    await page.selectOption('#tool', 'compass');
    await page.mouse.click(Math.round(f.x + 20), 60);
    const tap = await page.evaluate(() => state.tap.compass);
    assert.ok(Math.abs(tap.x - (Math.round(f.x + 20) - f.x)) < 1e-9 && tap.y === 60, JSON.stringify(tap));
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': every shape fits the narrowest drawing with its default settings', { skip: firefox }, async () => {
    const d = DEVICES.find(x => x.name.startsWith('iPhone SE'));
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    await page.selectOption('#tool', 'shapes');
    const bad = await page.evaluate(() => {
      const out = [], k = pxPerMm(), w = frame(k).w;
      // The narrowest drawing of any listed screen, in mm: its short side less both margins.
      const minW = Math.min(...DEVICES.map(x => Math.min(...x.px) / x.ppi * MM_PER_INCH - 2 * (x.curved ? CURVED_EDGE_MM : EDGE_MM)));
      for (const unit of ['mm', 'in']) {
        state.unit = unit;
        for (const name of Object.keys(SHAPES)) {
          state.values.shapes = { shape: name }; state.tap.shapes = null;
          const v = values('shapes'); render();
          for (const rep of repsOf(name)) {
            v['rep.' + name] = rep.id; render();
            const bx = shapeBox(v, k), h = canvasHeight(k, w), hh = shapeHeader(v, k, w).length * 4 * k + 2 * k;
            if (bx[2] - bx[0] > minW - 2) out.push(unit + ' ' + name + ' ' + rep.id + ': ' + (bx[2] - bx[0]).toFixed(1) + ' mm wide, narrowest drawing ' + minW.toFixed(1));
            // As drawn here: centred below the formula, and inside the drawing.
            const x0 = w / 2 - (bx[2] - bx[0]) / 2 * k, y0 = hh + (h - hh) / 2 - (bx[3] - bx[1]) / 2 * k;
            if (x0 < 0 || y0 < hh || y0 + (bx[3] - bx[1]) * k > h) out.push(unit + ' ' + name + ' ' + rep.id + ': outside the drawing on iPhone SE');
          }
        }
      }
      return out;
    });
    assert.deepEqual(bad, []);
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': every description of a shape stays consistent, and uses the symbols of its formula', { skip: firefox }, async () => {
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: {} }, problems);
    const bad = await page.evaluate(() => {
      const out = [];
      for (const name of Object.keys(SHAPES)) {
        const def = SHAPES[name], s0 = Object.fromEntries(def.params.map(p => [p[0], p[5]]));
        for (const rep of repsOf(name)) {
          // Writing back a description's own values changes nothing.
          const f = repValues(name, rep, s0), fields = rep.fields.map(x => fieldOf(name, x));
          for (const p of fields) {
            const back = editRep(name, rep, s0, p[0], f[p[0]]);
            for (const id in s0) if (Math.abs(back[id] - s0[id]) > 1e-9 * Math.max(1, s0[id])) out.push(name + ' ' + rep.id + ' ' + p[0] + ': ' + id + ' ' + s0[id] + ' -> ' + back[id]);
            // Changing one field leaves the description's other fields as they were.
            const x = editRep(name, rep, s0, p[0], p[2] === 'int' ? f[p[0]] + 1 : f[p[0]] * 1.1), g = repValues(name, rep, x);
            for (const q of fields) if (q !== p && Math.abs(g[q[0]] - f[q[0]]) > 1e-6 * Math.max(1, f[q[0]])) out.push(name + ' ' + rep.id + ': changing ' + p[0] + ' moved ' + q[0]);
            if (Math.abs(g[p[0]] - (p[2] === 'int' ? f[p[0]] + 1 : f[p[0]] * 1.1)) > 1e-6 * Math.max(1, f[p[0]])) out.push(name + ' ' + rep.id + ': ' + p[0] + ' did not take');
          }
          // Every field's symbol, and every dimension line's name, appears in the formula or the list of values.
          const words = def.formula(s0) + ' ' + def.also(s0);
          for (const p of fields) if (!words.includes(symbolOf(p[1]))) out.push(name + ' ' + rep.id + ': ' + symbolOf(p[1]) + ' not in the formula');
          for (const d of DIMS[name](s0, rep.id)) if (!words.includes(d[4])) out.push(name + ' ' + rep.id + ': line ' + d[4] + ' not in the formula');
        }
      }
      return out;
    });
    assert.deepEqual(bad, []);
    // Known values: an ellipse with a = 20 and e = 0.6 has b = 16 and c = 12; a hexagon with side 10 has R = 10;
    // a chain over a 40 mm span sagging 10 mm has that sag again; a circle 100 mm round has r = 100 / 2 pi.
    const r = await page.evaluate(() => {
      const ell = editRep('ellipse', repsOf('ellipse')[1], { a: 20, b: 12 }, 'e', 0.6);
      const hex = editRep('polygon', repsOf('polygon')[2], { n: 6, R: 20 }, 's', 10);
      const cat = editRep('catenary', repsOf('catenary')[1], { a: 10, X: 20 }, 'd', 10);
      const tall = editRep('ellipse', repsOf('ellipse')[0], { a: 20, b: 12 }, 'b', 30);
      return { ell, c: Math.sqrt(ell.a ** 2 - ell.b ** 2), hex, sag: cat.a * (Math.cosh(cat.X / cat.a) - 1), tall };
    });
    assert.ok(Math.abs(r.ell.b - 16) < 1e-9 && Math.abs(r.c - 12) < 1e-9, JSON.stringify(r.ell));
    assert.ok(Math.abs(r.hex.R - 10) < 1e-9);
    assert.ok(Math.abs(r.sag - 10) < 1e-6, String(r.sag));
    assert.equal(r.tall.b, 20, 'b is kept no larger than a');
    // Through the page: the compass by circumference, then by area in sq cm.
    const d = DEVICES.find(x => x.name.startsWith('iPhone 16 Pro,'));
    const p2 = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    await p2.page.selectOption('#tool', 'compass');
    await p2.page.selectOption('#params select', 'C');
    await p2.page.fill('#params input[type=number]', '100');
    assert.ok(Math.abs(await p2.page.evaluate(() => state.values.compass.r) - 100 / (2 * Math.PI)) < 1e-9);
    await p2.page.check('input[value=cm]');
    await p2.page.selectOption('#params select', 'A');
    await p2.page.fill('#params input[type=number]', '12.5664');
    assert.ok(Math.abs(await p2.page.evaluate(() => state.values.compass.r) - 20) < 1e-3);
    // An ellipse by a and e: typing e changes b, and the a field keeps its value.
    await p2.page.selectOption('#tool', 'shapes');
    await p2.page.selectOption('#params select >> nth=0', 'ellipse');
    await p2.page.selectOption('#params select >> nth=1', 'ae');
    await p2.page.fill('#params input[type=number] >> nth=1', '0.6');
    assert.equal(await p2.page.inputValue('#params input[type=number] >> nth=0'), '2');
    assert.ok(Math.abs(await p2.page.evaluate(() => state.values.shapes['ellipse.b']) - 16) < 1e-9);
    assert.match(await p2.page.textContent('#reading'), /^x\u00b2\/a\u00b2 \+ y\u00b2\/b\u00b2 = 1/);
    await p2.ctx.close();
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': shape perimeters and areas match their formulas', { skip: firefox }, async () => {
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: {} }, problems);
    const r = await page.evaluate(() => {
      const m = (name, v) => { const s = SHAPES[name].make(v); return { len: pathLength(s.pts, s.closed), area: pathArea(s.pts) }; };
      return {
        hexagon: m('polygon', { n: 6, R: 25 }),
        rect: m('rectangle', { w: 50, h: 30, r: 5 }),
        ellipse: m('ellipse', { a: 30, b: 18 }),
        star: m('star', { n: 5, R: 30, r: 12 }),
        superellipse: m('superellipse', { a: 30, b: 20, e: 2 }),
        circleRose: m('rose', { R: 30, n: 1, d: 1 }),
        rose3: m('rose', { R: 30, n: 3, d: 1 }),
        rose2: m('rose', { R: 30, n: 2, d: 1 }),
        spiral: m('spiral', { r0: 0, gap: 5, turns: 5 }),
        parabola: m('parabola', { f: 10, X: 30 }),
        hyperbola: m('hyperbola', { a: 10, b: 10, Y: 30 }),
        involute: m('involute', { r: 10, turns: 1 }),
        evolute: m('evolute', { a: 30, b: 18 }),
        cycloid: m('cycloid', { r: 6, arches: 2 }),
        catenary: m('catenary', { a: 15, X: 30 }),
        logspiral: m('logspiral', { a: 1, b: 0.15, turns: 3 }),
        golden: m('golden', { a: 0.5, turns: 2 }),
        clothoid: m('clothoid', { A: 20, L: 30 }),
        // A clothoid's end point, against the Fresnel integrals by a much finer sum.
        clothoidEnd: (() => { const p = SHAPES.clothoid.make({ A: 20, L: 30 }).pts.slice(-1)[0]; let x = 0, y = 0; const n = 200000, ds = 30 / n;
          for (let i = 0; i < n; i++) { const u = (i + 0.5) * ds, t = u * u / 800; x += Math.cos(t) * ds; y += Math.sin(t) * ds; } return [p[0], -p[1], x, y]; })()
      };
    });
    const near = (x, y, tol, what) => assert.ok(Math.abs(x / y - 1) < tol, `${what}: ${x} vs ${y}`);
    near(r.hexagon.len, 150, 1e-12, 'hexagon perimeter (6 sides of R)');
    near(r.hexagon.area, 1.5 * Math.sqrt(3) * 625, 1e-12, 'hexagon area');
    near(r.rect.len, 2 * (50 + 30) - 8 * 5 + 2 * Math.PI * 5, 1e-4, 'rounded rectangle perimeter');
    near(r.rect.area, 50 * 30 - (4 - Math.PI) * 25, 1e-4, 'rounded rectangle area');
    const h = ((30 - 18) / (30 + 18)) ** 2;
    near(r.ellipse.len, Math.PI * (30 + 18) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h))), 1e-5, 'ellipse perimeter (Ramanujan)');
    near(r.ellipse.area, Math.PI * 30 * 18, 1e-5, 'ellipse area');
    near(r.star.area, 5 * 30 * 12 * Math.sin(Math.PI / 5), 1e-12, 'star area');
    near(r.superellipse.area, Math.PI * 30 * 20, 1e-5, 'superellipse with exponent 2 is an ellipse');
    near(r.circleRose.len, Math.PI * 30, 1e-5, 'rose n = 1 is a circle of diameter R, drawn once');
    // Rose lengths from the arc-length integral of r = R cos(n t), done separately here (Simpson's rule):
    // n odd closes after pi, n even after 2 pi.
    const roseLen = (n, T) => { const f = t => 30 * Math.hypot(Math.cos(n * t), n * Math.sin(n * t)); let sum = 0; const m = 20000;
      for (let i = 0; i <= m; i++) sum += f(T * i / m) * (i === 0 || i === m ? 1 : i % 2 ? 4 : 2); return sum * T / m / 3; };
    near(r.rose3.len, roseLen(3, Math.PI), 1e-5, 'rose n = 3 length');
    near(r.rose2.len, roseLen(2, 2 * Math.PI), 1e-5, 'rose n = 2 length');
    // Archimedean spiral r = b t: length = b/2 [t sqrt(1+t^2) + asinh t], with b = gap / 2 pi.
    const T = 10 * Math.PI, b = 5 / (2 * Math.PI);
    near(r.spiral.len, b / 2 * (T * Math.sqrt(1 + T * T) + Math.asinh(T)), 1e-4, 'spiral length');
    // Parabola y = x^2/(4f), half width X: length = 2f [p sqrt(1+p^2) + asinh p], p = X/(2f).
    const p = 30 / 20;
    near(r.parabola.len, 20 * (p * Math.sqrt(1 + p * p) + Math.asinh(p)), 1e-5, 'parabola length');
    // Involute of a circle over angle T: length = r T^2 / 2.
    near(r.involute.len, 10 * (2 * Math.PI) ** 2 / 2, 1e-5, 'involute length');
    // Evolute of an ellipse: perimeter 4 (a^3 - b^3) / (a b); area 3 pi c^2 / (8 a b) with c = a^2 - b^2.
    near(r.evolute.len, 4 * (30 ** 3 - 18 ** 3) / (30 * 18), 1e-5, 'evolute perimeter');
    near(r.evolute.area, 3 * Math.PI * (30 ** 2 - 18 ** 2) ** 2 / (8 * 30 * 18), 1e-5, 'evolute area');
    // Each cycloid arch is 8 r long.
    near(r.cycloid.len, 2 * 8 * 6, 1e-5, 'cycloid length');
    // Catenary: length = 2 a sinh(X / a).
    near(r.catenary.len, 2 * 15 * Math.sinh(2), 1e-5, 'catenary length');
    // Logarithmic spiral r = a e^(b t): length = sqrt(1 + b^2) / b x (R - a). The golden spiral has b = 2 ln(phi) / pi.
    near(r.logspiral.len, Math.sqrt(1 + 0.0225) / 0.15 * (Math.exp(2 * Math.PI * 0.15 * 3) - 1), 1e-5, 'logarithmic spiral length');
    const phi = (1 + Math.sqrt(5)) / 2, bg = 2 * Math.log(phi) / Math.PI;
    near(r.golden.len, Math.sqrt(1 + bg * bg) / bg * 0.5 * (phi ** 8 - 1), 1e-5, 'golden spiral length');
    near(r.clothoid.len, 30, 1e-6, 'clothoid length');
    near(r.clothoidEnd[0], r.clothoidEnd[2], 1e-6, 'clothoid end x');
    near(r.clothoidEnd[1], r.clothoidEnd[3], 1e-6, 'clothoid end y');
    // Hyperbola branch x = a cosh u, y = b sinh u: with a = b the speed is a sqrt(cosh 2u), integrated separately here.
    const U = Math.asinh(3), f = u => 10 * Math.sqrt(Math.cosh(2 * u)); let sum = 0; const m = 20000;
    for (let i = 0; i <= m; i++) sum += f(-U + 2 * U * i / m) * (i === 0 || i === m ? 1 : i % 2 ? 4 : 2);
    near(r.hyperbola.len, sum * 2 * U / m / 3, 1e-5, 'hyperbola branch length');
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': every dimension line is as long as the value it shows', { skip: firefox }, async () => {
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: {} }, problems);
    const bad = await page.evaluate(() => {
      const out = [];
      for (const name of Object.keys(SHAPES)) {
        // Defaults, then every setting at its minimum and at its maximum.
        const sets = ['def', 'min', 'max'].map(which => Object.fromEntries(SHAPES[name].params.map(p => [p[0], which === 'def' ? p[5] : which === 'min' ? p[3] : p[4]])))
          .map(v => Object.assign(v, SHAPES[name].fix ? SHAPES[name].fix(v) : {}));
        if (!DIMS[name]) { out.push(name + ': no dimensions'); continue; }
        for (const v of sets) for (const rep of repsOf(name)) {
          const dims = DIMS[name](v, rep.id);
          if (!dims.length && name !== 'spiral') out.push(name + ': none shown');
          for (const [x1, y1, x2, y2, label, value] of dims) {
            if (![x1, y1, x2, y2, value].every(Number.isFinite)) out.push(name + ' ' + label + ': not finite');
            else if (Math.abs(Math.hypot(x2 - x1, y2 - y1) - value) > 1e-9 * Math.max(1, value)) out.push(name + ' ' + label + ': drawn ' + Math.hypot(x2 - x1, y2 - y1) + ', says ' + value);
          }
        }
      }
      return out;
    });
    assert.deepEqual(bad, []);
    // The switch hides them.
    const d = DEVICES.find(x => x.name.startsWith('iPhone 16 Pro,'));
    const p2 = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    await p2.page.selectOption('#tool', 'shapes');
    assert.equal(await p2.page.evaluate(() => state.values.shapes.dims), true);
    await p2.page.uncheck('#params input[type=checkbox] >> nth=0');
    assert.equal(await p2.page.evaluate(() => state.values.shapes.dims), false);
    assert.deepEqual(problems, []);
    await p2.ctx.close();
    await ctx.close();
  });

  test(engine + ': a drawing taller than the screen can still be scrolled', { skip: firefox }, async () => {
    // Touches on the drawing must be allowed to scroll the page up and down (touch-action: pan-y);
    // "none" trapped the page under the size gauge and the bank card on a phone.
    const d = DEVICES.find(x => x.name.startsWith('iPhone 16 Pro,'));
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('ruler')).touchAction), 'pan-y');
    await page.selectOption('#tool', 'fasteners');
    assert.ok(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight));
    // A touch the browser turns into a scroll leaves the compass centre where it was.
    await page.selectOption('#tool', 'compass');
    await page.mouse.click(50, 60);
    const before = await page.evaluate(() => state.tap.compass);
    await page.evaluate(() => {
      const c = document.getElementById('ruler');
      c.dispatchEvent(new PointerEvent('pointerdown', { clientX: 200, clientY: 200, buttons: 1, bubbles: true }));
      c.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true }));
    });
    assert.deepEqual(await page.evaluate(() => state.tap.compass), before);
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': reference cards: every item can be tapped to read its size, and CARDS.md matches', { skip: firefox }, async () => {
    const d = DEVICES.find(x => x.name.startsWith('iPhone 16 Pro,'));
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    const doc = readFileSync(new URL('../CARDS.md', import.meta.url), 'utf8');
    const ids = await page.evaluate(() => Object.keys(CARDS));
    let count = 0;
    for (const id of ids) {
      await page.selectOption('#tool', id);
      const groups = await page.evaluate(id => CARDS[id].groups.map(g => g[0]), id);
      for (const g of groups) {
        await page.selectOption('#params select', g);
        const boxes = await page.evaluate(() => {
          const k = pxPerMm(), w = frame(k).w, v = state.values[state.tool];
          const L = cardLayout(k, w, cardItems(state.tool, v));
          return { h: document.getElementById('ruler').getBoundingClientRect().height, layout: L.height,
            boxes: L.boxes.map(b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2, note: b.it.note, inside: b.x + b.w / 2 < w })) };
        });
        assert.ok(boxes.layout <= boxes.h, id + ' ' + g + ' fits in the drawing');
        for (const b of boxes.boxes) {
          assert.ok(doc.includes('- ' + b.note + '\n'), 'CARDS.md is missing: ' + b.note);
          if (!b.inside) continue;   // centre off the page (paper larger than the screen)
          await page.evaluate(([x, y]) => { state.tap[state.tool] = { x, y }; render(); }, [b.x, b.y]);
          assert.equal(await page.textContent('#reading'), b.note + '.');
          count++;
        }
      }
    }
    assert.ok(count > 150, 'tapped ' + count + ' items');
    // CARDS.md has no items that the page doesn't have.
    const notes = await page.evaluate(() => Object.values(CARDS).flatMap(c => c.groups.flatMap(g => g[2].map(it => it.note))));
    assert.equal(doc.split('## Items')[1].split('\n').filter(l => l.startsWith('- ')).length, notes.length);
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': items are drawn at the size their note gives', { skip: firefox }, async () => {
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: {} }, problems);
    const bad = await page.evaluate(() => {
      const out = [], k = pxPerMm();
      for (const c of Object.values(CARDS)) for (const g of c.groups) for (const it of g[2]) {
        const [bw, bh] = itemBox(it, k);
        // The first number in mm in the note is the drawn width (or diameter), except for colour samples, pins and inch-only notes.
        if (it.kind === 'swatch' || it.kind === 'pins') continue;
        const want = it.kind === 'rect' ? it.w : it.d;
        if (Math.abs(bw / k - want) > 1e-9) out.push(it.note + ': drawn ' + bw / k);
        // A round part's end view is d across and its side view runs len below it; a closed part's len is its
        // length or thickness from the note.
        if (it.kind === 'rod' && Math.abs(bh / k - it.d - it.len) > 1e-9) out.push(it.note + ': height ' + bh / k);
        const along = /([\d.]+) mm (long|thick)/.exec(it.note);
        if (it.kind === 'rod' && it.closed !== !!along) out.push(it.note + ': closed ' + it.closed);
        if (along && Number(along[1]) !== it.len) out.push(it.note + ': side view ' + it.len);
        // The note's own numbers: "W x H mm" (or "W x T x H mm") for flat items, "D mm across" or "D mm outside" for round ones.
        const box = /([\d.]+) x ([\d.]+)(?: x ([\d.]+))? mm/.exec(it.note), round = /([\d.]+) mm (across|outside)/.exec(it.note);
        if (it.kind === 'rect' && box && (Number(box[1]) !== it.w || Number(box[3] || box[2]) !== it.h)) out.push(it.note + ': note says ' + box[0]);
        if (it.kind !== 'rect' && round && Math.abs(Number(round[1]) - it.d) > 0.05) out.push(it.note + ': note says ' + round[0]);
      }
      return out;
    });
    assert.deepEqual(bad, []);
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': range finder: each bar is object height x eye distance / distance tall; fonts at true point size', { skip: firefox }, async () => {
    const d = DEVICES.find(x => x.name.startsWith('iPhone 16 Pro,'));
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: { ...iosContext(d, IPHONE_UA), isMobile: true } }, problems);
    const k = (await info(page)).k;
    await page.selectOption('#tool', 'range');
    assert.match(await page.textContent('#info'), /^How to use: \(1\)/);
    assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('ruler')).touchAction), 'pan-y');
    // Defaults: a 1.70 m person, eye distance 0.36 x 1.70 m = 612 mm, ten bars from 20 to 200 m.
    const R = await page.evaluate(() => { const R = rangeSetup(state.values.range); return { H: R.H, L: R.L, dists: R.dists }; });
    assert.equal(R.H, 1700); assert.ok(Math.abs(R.L - 612) < 1e-9);
    assert.deepEqual(R.dists.map(x => Math.round(x)), [20, 40, 60, 80, 100, 120, 140, 160, 180, 200]);
    // Each bar's drawn height, read from the canvas pixels: the band colour ends within a pixel of
    // H x L / D above the base line.
    const bars = await page.evaluate(() => {
      const k = pxPerMm(), f = frame(k), v = state.values.range, R = rangeSetup(v), Lay = rangeLayout(k, f.w, R), r = window.devicePixelRatio;
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      return R.dists.map(D => {
        const X = Math.round((f.x + Lay.x(D)) * r);
        let y = Math.round(Lay.base * r) - 3;
        // Up from the base line while the pixel is painted and not white (the band is pale yellow).
        while (y > 0 && img[(y * canvas.width + X) * 4 + 3] > 0 && img[(y * canvas.width + X) * 4 + 2] < 200) y--;
        return { D, want: R.s(D), got: (Lay.base * r - y) / r / k };
      });
    });
    for (const b of bars) assert.ok(Math.abs(b.got - b.want) < 2 / k, b.D + ' m: drawn ' + b.got + ' mm, want ' + b.want);
    // A tap between bars reads the distance there.
    const tap = await page.evaluate(() => { const k = pxPerMm(), R = rangeSetup(state.values.range), Lay = rangeLayout(k, frame(k).w, R);
      state.tap.range = { x: Lay.x(50), y: 10 }; render(); return format(R.s(50)); });
    assert.equal(await page.textContent('#reading'), 'At 50 m it looks ' + tap + ' tall (eye to screen about ' + await page.evaluate(() => format(612)) + ', from your height).');
    // A measured eye distance, typed: 1700 x 500 / 50 m = 17 mm.
    await page.evaluate(() => { state.values.range.eye = 'typed'; buildParams(); render(); });
    await page.fill('#params label:last-of-type input', '500');
    assert.ok((await page.textContent('#reading')).startsWith('At 50 m it looks ' + await page.evaluate(() => format(17)) + ' tall (eye to screen ' + await page.evaluate(() => format(500)) + ')'));
    // A typed height, distances typed the wrong way round, and the cut-off for very tall bars.
    const custom = await page.evaluate(() => { Object.assign(state.values.range, { object: 'custom', size: 10000, 'from.custom': 500, 'to.custom': 100, bars: 5 }); state.tap.range = null; render();
      const R = rangeSetup(state.values.range); return { dists: R.dists, s: R.s(100) }; });
    assert.deepEqual(custom.dists, [100, 200, 300, 400, 500]); assert.equal(custom.s, 50);
    await page.evaluate(() => { state.values.range['from.custom'] = 10; render(); });
    assert.match(await page.textContent('#reading'), /are cut off/);
    assert.ok(await page.evaluate(() => document.getElementById('ruler').getBoundingClientRect().height <= 170 * pxPerMm()));
    // Fonts: each row's em is pt / 72 inch.
    const rows = await page.evaluate(() => fontRows(pxPerMm()).map(r => [r.pt, r.em]));
    for (const [pt, em] of rows) assert.ok(Math.abs(em / k - pt / 72 * 25.4) < 1e-9, pt + ' pt');
    assert.deepEqual(problems, []);
    await ctx.close();
  });

  test(engine + ': the 0 line keeps clear of the side of the display, more on curved screens', { skip: engine !== 'chromium' }, async () => {
    const problems = [];
    for (const [name, edge] of [['Pixel 7 Pro', 8], ['Pixel 8 Pro', 5]]) {
      const d = DEVICES.find(x => x.name === name);
      const w = Math.round(d.px[0] / 3.5), hh = Math.round(d.px[1] / 3.5);
      const { ctx, page } = await openPage(browser, { model: d.model, context: { viewport: { width: w, height: hh }, screen: { width: w, height: hh }, deviceScaleFactor: 3.5, isMobile: true, hasTouch: true } }, problems);
      const f = await page.evaluate(() => { const k = pxPerMm(), f = frame(k); return [f.x / k, f.w / k, f.full / k]; });
      assert.ok(Math.abs(f[0] - edge) < 1e-9, name + ': 0 line ' + edge + ' mm in');
      assert.ok(Math.abs(f[1] - (f[2] - 2 * edge)) < 1e-9, name + ': the same margin on the right');
      await ctx.close();
    }
    assert.deepEqual(problems, []);
  });

  test(engine + ': the security policy blocks injected code', async () => {
    const problems = [];
    const { ctx, page } = await openPage(browser, { context: {} }, problems);
    const ran = await page.evaluate(() => new Promise(resolve => {
      window.injected = false;
      const s = document.createElement('script');
      try { s.textContent = 'window.injected = true'; document.body.appendChild(s); } catch (e) { /* Trusted Types refuses it in Chromium */ }
      setTimeout(() => resolve(window.injected), 200);
    }));
    assert.equal(ran, false);
    await ctx.close();
  });

  test(engine + ': close', async () => { await browser.close(); });
}
