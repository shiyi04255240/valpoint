const { chromium } = require(
  require.resolve('playwright-core', { paths: ['node_modules/board-check', '.'] }),
);
const fs = require('fs');
const { maps } = require('../src/valoplant/catalog.json');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const page = await browser.newPage();
    const result = {};
    for (const { name } of maps) {
      const urls = ['maps/attack/attack-' + name, 'valoplant/maps/' + name].map(
        (file) =>
          'data:image/svg+xml;base64,' + fs.readFileSync('public/' + file + '.svg').toString('base64'),
      );
      result[name] = await page.evaluate(async (urls) => {
        const n = 240,
          masks = await Promise.all(
            urls.map(async (url) => {
              const img = new Image(n, n);
              img.src = url;
              await img.decode();
              const canvas = document.createElement('canvas');
              canvas.width = canvas.height = n;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, n, n);
              return ctx
                .getImageData(0, 0, n, n)
                .data.filter((_, i) => i % 4 === 3)
                .map((a) => (a > 127 ? 1 : 0));
            }),
          );
        const [old, vp] = masks;
        const total = vp.reduce((a, b) => a + b, 0);
        const pts = [];
        old.forEach((v, i) => {
          if (v) pts.push([(i % n) + 0.5 - n / 2, Math.floor(i / n) + 0.5 - n / 2]);
        });
        function score(s, x, y, step) {
          let hit = 0;
          for (let i = 0; i < pts.length; i += step) {
            const p = pts[i],
              u = Math.floor(p[0] * s + x + n / 2),
              v = Math.floor(p[1] * s + y + n / 2);
            if (u >= 0 && v >= 0 && u < n && v < n) hit += vp[v * n + u];
          }
          return (hit * step * 2) / (pts.length + total / (s * s));
        }
        let best = { score: 0 };
        function test(s, x, y, step) {
          const v = score(s, x, y, step);
          if (v > best.score) best = { score: v, s, x, y };
        }
        for (const sign of [-1, 1])
          for (let s = 0.75; s < 1.46; s += 0.05)
            for (let x = -30; x <= 30; x += 5) for (let y = -30; y <= 30; y += 5) test(s * sign, x, y, 23);
        for (const [ds, dx, step] of [
          [0.01, 1, 7],
          [0.002, 0.25, 1],
        ]) {
          const { s, x, y } = best;
          best.score = 0;
          for (let i = -4; i <= 4; i++)
            for (let j = -4; j <= 4; j++)
              for (let k = -4; k <= 4; k++) test(s + i * ds, x + j * dx, y + k * dx, step);
        }
        return {
          scale: +best.s.toFixed(4),
          x: +((best.x * 1000) / n).toFixed(2),
          y: +((best.y * 1000) / n).toFixed(2),
          dice: +best.score.toFixed(3),
        };
      }, urls);
      console.log(name, result[name]);
    }
    fs.writeFileSync('src/valoplant/alignment.json', JSON.stringify(result, null, 2) + '\n');
  } finally {
    await browser.close();
  }
})();
