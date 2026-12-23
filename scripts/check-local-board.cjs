const { chromium } = require(
  require.resolve('playwright-core', { paths: ['node_modules/board-check', '.'] }),
);
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1080, height: 740 } });
    const failures = [];
    p.on('pageerror', (e) => failures.push(e.message.slice(0, 140)));
    p.on('response', (r) => {
      if (r.status() >= 400) failures.push(r.url());
    });
    const base = process.argv[2] || 'http://localhost';
    await p.route('**/*', (r) => {
      const url = new URL(r.request().url());
      if (url.origin !== base || url.pathname.startsWith('/__local/')) {
        failures.push(url.origin+url.pathname);
        return r.abort();
      }
      if (process.argv[2]) return r.continue();
      return r.fulfill({ path: 'dist' + decodeURIComponent(url.pathname) }).catch(() => {
        failures.push(url.origin+url.pathname);
        return r.abort();
      });
    });
    async function open() {
      await p.goto(base + '/board.html');
      const f = await p.frameLocator('iframe').locator('body').elementHandle({ timeout: 6000 });
      const frame = await f.ownerFrame();
      await frame.waitForFunction(() => performance.getEntriesByName('vp-run-app').length > 0, null, {
        timeout: 16000,
      });
      await frame.waitForTimeout(1900);
      return frame;
    }
    const state = (frame) =>
      frame.evaluate(
        async () =>
          Object.keys((await import('/board-local/local/store.js')).workspace.documents()).filter((k) =>
            k.includes('/entities/'),
          ).length,
      );
    const drag = async (x, y, u, v) => {
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(u, v, { steps: 28 });
      await p.mouse.up();
      await p.waitForTimeout(600);
    };
    const frame = await open();
    assert.equal(await state(frame), 0);
    await drag(345, 690, 515, 360);
    assert.equal(await state(frame), 1);
    await drag(276, 600, 580, 320);
    assert.equal(await state(frame), 2);
    const next = await open();
    assert.equal(await state(next), 0);
    assert.deepEqual(failures, []);
    console.log('PASS Local board: hero, ability, temporary session, no desktop API');
  } finally {
    await browser.close();
  }
})();
