const { chromium } = require(
  require.resolve('playwright-core', { paths: ['node_modules/board-check', '.'] }),
);
const assert = require('node:assert/strict');
const { rows, maps } = require('../src/valoplant/catalog.json');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    p.on('dialog', (d) => d.accept());
    await p.route('**/*', (r) =>
      r
        .fulfill({ path: 'dist' + decodeURIComponent(new URL(r.request().url()).pathname) })
        .catch(() => r.abort()),
    );
    await p.goto('http://localhost/board.html?mode=lite');
    assert.equal(await p.locator('input[type=range]').count(), 0);
    const board = p.locator('svg');
    for (const map of maps) {
      await p.getByLabel('地图').selectOption(map.name[0].toUpperCase() + map.name.slice(1));
      assert.equal(
        await board.locator('image').first().getAttribute('href'),
        '/valoplant/maps/' + map.name + '.svg',
      );
    }
    await p.getByLabel('地图').selectOption('Ascent');
    const { x, y, width: w } = await board.boundingBox();
    const drag = async () => {
      await p.mouse.move(x + w * 0.22, y + w * 0.45);
      await p.mouse.down();
      await p.mouse.move(x + w * 0.86, y + w * 0.45);
      await p.mouse.up();
    };
    for (const r of rows) {
      await p.getByLabel('英雄',{exact:true}).selectOption(r.agent);
      await p.getByTitle(r.name, { exact: true }).click();
      await drag();
      const mark = board.locator('[data-index]').last();
      assert.equal(await mark.locator('image').last().getAttribute('href'), '/valoplant/' + r.icon);
      const layer = mark.locator('[data-range]');
      if (!r.geometry) assert.equal(await layer.count(), 0);
      else {
        assert.equal(await layer.getAttribute('data-range'), r.geometry.kind);
        if (r.id === 61 || r.id === 113)
          assert.equal(
            Number(await layer.locator('line').getAttribute('y2')),
            -(r.id === 61 ? 125 : 375) * 1.19,
          );
        if (r.id === 192)
          assert(Math.abs((await layer.evaluate((e) => e.getTotalLength())) - 375 * 1.19) < 0.01);
        if (r.image) assert.equal(await layer.locator('image').getAttribute('href'), '/valoplant/' + r.image);
      }
    }
    await p.getByText('撤销', { exact: true }).click();
    assert.equal(await p.locator('[data-index]').count(), 121);
    await p.getByText('重做', { exact: true }).click();
    assert.equal(await p.locator('[data-index]').count(), 122);
    await p.reload();
    assert.equal(await p.locator('[data-index]').count(), 0);
    const avatar = await p.locator('.board-avatar').boundingBox();
    await p.mouse.move(avatar.x + 10, avatar.y + 10);
    await p.mouse.down();
    await p.mouse.move(x + w / 2, y + w / 2, { steps: 5 });
    await p.mouse.up();
    assert.equal(await board.locator('[data-index]').count(), 1);
    await p.getByLabel('英雄',{exact:true}).selectOption('不死鸟');
    await p.getByTitle('火冒三丈').click();
    await drag();
    const fire = board.locator('[data-range=wall]');
    const before = await fire.getAttribute('transform');
    await p.getByText('转向', { exact: true }).click();
    await p.mouse.move(x + w * 0.22, y + w * 0.45);
    await p.mouse.down();
    await p.mouse.move(x + w * 0.22, y + w * 0.82);
    await p.mouse.up();
    const after = await fire.getAttribute('transform');
    assert.notEqual(before, after);
    assert.equal(before.split('rotate')[0], after.split('rotate')[0]);
    await p.reload();
    await p.setViewportSize({ width: 390, height: 844 });
    await p.getByLabel('英雄',{exact:true}).selectOption('钢锁');
    await p.getByTitle('声感陷阱').click();
    await board.click();
    assert.equal(await board.locator('[data-range=rect]').count(), 1);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
    assert.deepEqual(errors, []);
    console.log('PASS', maps.length, rows.length);
  } finally {
    await browser.close();
  }
})();
