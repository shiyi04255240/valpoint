const { build } = require('esbuild');
const { chromium } = require(
  require.resolve('playwright-core', { paths: ['node_modules/board-check', '.'] }),
);
const assert = require('node:assert/strict');

(async () => {
  const result = await build({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
      import { createRoot } from 'react-dom/client';
      import { createElement } from 'react';
      import { useLineups } from './src/hooks/useLineups';
      const maps = {};
      window.queue = [];
      const root = createRoot(document.body.appendChild(document.createElement('div')));
      function App({ id }) {
        window.current = useLineups(maps, id);
        return null;
      }
      window.login = id => root.render(createElement(App, { id }));
    `,
    },
    bundle: true,
    write: false,
    plugins: [
      {
        name: 'fixtures',
        setup(builder) {
          builder.onResolve({ filter: /services\/(lineups|points)$/ }, (args) => ({
            path: args.path,
            namespace: 'mock',
          }));
          builder.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({
            contents: `
          export const fetchLineupsApi = () => new Promise((resolve, reject) => queue.push({resolve, reject}));
          export const fetchPointsApi = async id => ({ points: [{ id }], supported: true });
        `,
          }));
        },
      },
    ],
  });
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(4000);
    await p.route('**/*', (route) => route.fulfill({ contentType: 'text/html', body: '<body></body>' }));
    await p.goto('http://localhost/');
    await p.addScriptTag({ content: result.outputFiles[0].text });
    await p.evaluate(() => login('a'));
    await p.waitForFunction(() => queue.length === 1);
    await p.evaluate(() => {
      void current.fetchLineups('a');
      queue[1].resolve([{ id: 'latest' }]);
    });
    await p.waitForFunction(() => current.lineups[0]?.id === 'latest');
    await p.evaluate(() => queue[0].resolve([{ id: 'stale' }]));
    await p.evaluate(() => login('b'));
    await p.waitForFunction(
      () => queue.length === 3 && current.isLoading && !current.lineups.length && !current.points.length,
    );
    await p.evaluate(() => login('a'));
    await p.waitForFunction(() => queue.length === 4 && current.lineups[0]?.id === 'latest');
    await p.evaluate(() => {
      queue[2].resolve([{ id: 'other' }]);
      queue[3].reject(new Error('offline'));
    });
    await p.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    assert.deepEqual(
      await p.evaluate(() => [current.lineups[0].id, current.points[0].id, current.isLoading]),
      ['latest', 'a', false],
    );
    await p.evaluate(() => login(null));
    await p.waitForFunction(() => !current.lineups.length && !current.points.length && !current.isLoading);
    console.log('PASS refresh order, account switch, offline cache, logout');
  } finally {
    await browser.close();
  }
})();
