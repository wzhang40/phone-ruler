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
    // A tap about 50 mm from the left edge. WebKit rounds pointer positions to whole CSS pixels,
    // so tap on a whole pixel (302 px = 50.03 mm) and read 50.0 mm, 5.00 cm and 1.970 in.
    await page.mouse.click(Math.round(50 * k), 10);
    assert.equal(await page.textContent('#reading'), 'Mark at 50.0 mm');
    await page.check('input[value=cm]');
    assert.equal(await page.textContent('#reading'), 'Mark at 5.00 cm');
    await page.check('input[value=in]');
    assert.equal(await page.textContent('#reading'), 'Mark at 1.970 in');
    // The canvas is 20 mm tall, drawn at full device resolution.
    const c = await page.evaluate(() => { const c = document.getElementById('ruler'); return [c.getBoundingClientRect().height, c.width, c.clientWidth]; });
    assert.equal(c[0], Math.round(20 * k) + 2); // 2 px spare below the ticks
    assert.equal(c[1], Math.round(c[2] * d.dpr));
    // Fine adjustment scales the ruler and is clamped to 90%..110%.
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
