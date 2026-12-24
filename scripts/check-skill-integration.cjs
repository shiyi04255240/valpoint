const { chromium } = require(
  require.resolve('playwright-core', { paths: ['node_modules/board-check', '.'] }),
);
const fs = require('fs'),
  assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  try {
    const user = {
      id: '22222222-2222-4222-8222-222222222222',
      email: 'test@example.invalid',
      user_metadata: {},
      app_metadata: {},
      role: 'authenticated',
      aud: 'authenticated',
    };
    const base = {
      user_id: user.id,
      agent_name: '不死鸟',
      map_name: 'Ascent',
      side: 'attack',
      ability_index: 0,
      title: '落点测试',
      agent_icon: '/agents/不死鸟.png',
      skill_icon: '/abilities/skills/06_c.png',
      created_at: '2026-01-01T00:00:00Z',
    };
    const pic = 'http://localhost/agents/universal.png';
    const stand = {
      ...base,
      id: '11111111-1111-4111-8111-111111111111',
      kind: 'stand',
      pos: { lat: 370, lng: 260 },
      stand_img: pic,
    };
    const land = {
      ...base,
      id: '33333333-3333-4333-8333-333333333333',
      kind: 'land',
      pos: { lat: 570, lng: 640 },
      land_img: pic,
    };
    const link = {
      ...base,
      id: '44444444-4444-4444-8444-444444444444',
      agent_pos: stand.pos,
      skill_pos: land.pos,
      stand_id: stand.id,
      land_id: land.id,
      stand_img: pic,
      aim_img: pic,
      land_img: pic,
    };
    for (const mobile of [false, true])
      for (const shared of [false, true]) {
        const p = await b.newPage({
          viewport: mobile ? { width: 390, height: 844 } : { width: 1450, height: 900 },
          isMobile: mobile,
          hasTouch: mobile,
        });
        p.setDefaultTimeout(3500);
        const errors = [];
        p.on('pageerror', (e) => errors.push(e.message));
        await p.addInitScript((user) => {
          if (!localStorage.getItem('sb-fixture-auth-token'))
            localStorage.setItem(
              'sb-fixture-auth-token',
              JSON.stringify({
                user,
                access_token: 'local.fixture.session',
                refresh_token: 'local',
                expires_at: Math.floor(Date.now() / 1000) + 3600,
                token_type: 'bearer',
              }),
            );
        }, user);
        let skillRequests = 0;
        await p.route('**/*', async (r) => {
          const req = r.request(),
            u = new URL(req.url()),
            file = decodeURIComponent(u.pathname);
          if (
            u.hostname === 'cdn.tailwindcss.com' &&
            fs.existsSync('D:/dsh-plugins/cf-audit/tailwind-cdn.js')
          )
            return r.fulfill({ path: 'D:/dsh-plugins/cf-audit/tailwind-cdn.js' });
          if (file === '/env-config.js')
            return r.fulfill({
              contentType: 'application/javascript',
              body: "window.__ENV__={VITE_SUPABASE_URL:'https://fixture.supabase.co',VITE_SUPABASE_ANON_KEY:'local-fixture'}",
            });
          if (file.startsWith('/assets/SkillMap-') && file.endsWith('.js')) skillRequests++;
          if (u.hostname === 'localhost') {
            const f = 'dist' + (file === '/' ? '/index.html' : file);
            if (fs.existsSync(f) && fs.statSync(f).isFile()) return r.fulfill({ path: f });
          }
          if (file.startsWith('/rest/v1/') || file.startsWith('/auth/v1/')) {
            const table = file.split('/').pop();
            let json =
              table === 'user'
                ? user
                : table === 'user_profiles'
                  ? { id: user.id, custom_id: '123456', username: 'Test' }
                  : table === 'valorant_points'
                    ? [stand, land]
                    : ['valorant_lineups', 'valorant_shared'].includes(table)
                      ? [link]
                      : [];
            if (req.method() === 'PATCH') {
              console.log('update', table);
              if (table === 'valorant_points') json = Object.assign(land, req.postDataJSON());
              if (table === 'valorant_lineups') json = Object.assign(link, req.postDataJSON());
            }
            return r.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
          }
          return r.abort();
        });
        await p.goto('http://localhost/' + (shared ? 'index' : 'user') + '.html?map=Ascent');
        await p.waitForTimeout(1200);
        if (process.env.SHOW_BOARD && !shared)
          await p.screenshot({ path: 'node_modules/board-check/point' + mobile + '.png' });

        assert.equal(skillRequests, 0);
        if (shared && mobile) {
          await p.route('**/assets/SkillMap-*.js', (route) => route.abort(), { times: 1 });
          await p.locator('.sm-entry button').last().click();
          await p.locator('.sm-root [role=alert] button').click();
          await p.locator('.sm-entry').waitFor();
          await p.reload();
          await p.locator('.sm-entry').waitFor();
          assert.equal(skillRequests, 0);
        }
        await p.locator('.sm-entry button').last().click();
        await p.locator('.sm-land').first().waitFor();
        assert.equal(skillRequests, 1);

        await p.locator('.sm-land').first().click();
        await p.locator('[data-range=wall]').waitFor({ state: 'attached' });
        await p.locator('.sm-land').first().click();
        await p.locator('.sm-stand').first().click();
        assert.equal(await p.locator('.sm-detail img').count(), 3);
        if (process.env.SHOW_BOARD && !shared)
          await p.screenshot({ path: 'node_modules/board-check/skill' + mobile + '.png' });
        if (!shared && !mobile) {
          await p.getByText('移动模式', { exact: true }).click();
          const handle = p.locator('.sm-direction');
          const { x, y, width, height } = await handle.boundingBox();
          await p.mouse.move(x + width / 2, y + height / 2);
          await p.mouse.down();
          await p.mouse.move(x + 80, y + 45, { steps: 4 });
          await p.mouse.up();
          await p.waitForTimeout(400);
          assert(land.pos.angle > 0);
          assert.deepEqual(land.pos, link.skill_pos);
          await p.reload();
          await p.locator('.sm-entry button').last().click();
          await p.locator('.sm-land').click();
          assert(
            (await p.locator('[data-range]').getAttribute('transform')).includes(
              'rotate(' + land.pos.angle + ')',
            ),
          );
        }
        if (!shared && !mobile) {
          await p.getByText('点位地图', { exact: true }).click();
          await p.locator('.custom-marker').first().click();
          await p.getByLabel('编辑连线 落点测试').click();
          await p.waitForTimeout(550);
          for (let i = 0; i < 3; i++) {
            const fields = p.locator('button:visible').filter({ hasText: '编辑器' });
            console.log('editor', i, await fields.count());
            await fields.nth(i).click();
            await p.waitForURL('**/reticle.html*', { timeout: 7000 });
            await p.waitForFunction(() => typeof state !== 'undefined' && state.image?.width > 0, null, {
              timeout: 9000,
            });
            await p.locator('#save-return-btn-header').click();
            await p.waitForURL('**/user.html*', { timeout: 8000 });
            await p.getByText('已从图片编辑器返回', { exact: false }).first().waitFor({ timeout: 5000 });
            assert((await p.getByText('编辑连线', { exact: false }).count()) > 0);
            assert(!(await p.getByText('读取当前图片失败', { exact: false }).count()));
            console.log('returned', i);
            await p.getByText('关闭', { exact: true }).first().click();
            await p.waitForTimeout(500);
          }
        }
        if (shared) assert.equal(await p.getByText('移动模式', { exact: true }).count(), 0);
        console.log('PASS', shared ? 'shared' : 'personal', mobile ? 'mobile' : 'desktop');
        assert.deepEqual(errors, []);
        await p.close();
      }
  } finally {
    await b.close();
  }
})();
