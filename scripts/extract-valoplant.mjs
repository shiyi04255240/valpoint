import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root = process.argv[2] ?? 'D:/app/valoplant/ValoPlant Local/app/web';
const source = fs.readFileSync(path.join(root, 'main.dart.js'), 'utf8');
const local = JSON.parse(
  fs.readFileSync('src/data/localAgents.ts', 'utf8').split('AgentData[] = ')[1].split('];')[0] + ']',
);
const agents = local.filter((a) => a.abilities.filter((s) => s.slot !== 'Passive').length === 4);
const proto = (id) => source.split('A.' + id + '.prototype={')[1]?.split(/\nA\.\w+\.prototype=/, 1)[0] ?? '';
const names = new Map([...source.matchAll(/^(g\w+)\(\)\{return("[^"\n]*")\}/gm)].map((m) => [m[1], m[2]]));
const region = source.slice(
  source.indexOf('dH(c2){var s,r,q,p,o,n,m,l,k=this'),
  source.indexOf('agents/yoru/4.webp') + 120,
);
const assets = new Map(
  [...region.matchAll(/(\w+)="assets\/images\/agents\/(\w+\/\w+.webp)"/g)].map((m) => [m[1], m[2]]),
);
const overrides = JSON.parse(fs.readFileSync('src/data/ability_overrides.json', 'utf8'));
const rows = [];
let agent, portrait;
for (const record of region.split('A.aN(').slice(1)) {
  let depth = 0,
    field = '',
    args = [];
  for (const c of record) {
    if (c === ')' && !depth) {
      args.push(field);
      break;
    }
    if (c === ',' && !depth) {
      args.push(field);
      field = '';
      continue;
    }
    if (c === '(') depth++;
    if (c === ')') depth--;
    field += c;
  }
  assert.equal(args.length, 23);
  const getter = (args[0] === 'n' ? region.match(/n=c1\.(\w+)\(\)/) : args[0].match(/c1\.(\w+)/))?.[1];
  const name = JSON.parse(names.get(getter) ?? 'null');
  assert(name, getter);
  if (assets.has(args[7])) {
    agent = name;
    portrait = assets.get(args[7]);
    continue;
  }
  const icon = JSON.parse(args[7]).replace('assets/images/agents/', '');
  const image = args[16] === 'j' ? null : JSON.parse(args[16]).replace('assets/images/agents/', '');
  for (const file of [icon, image].filter(Boolean))
    assert(fs.existsSync(path.join(root, 'assets/assets/images/agents', file)), file);
  const branch = (expr) => proto(expr.match(/new A\.(\w+)/)?.[1]).match(/return new A\.(\w+)/)?.[1] ?? null;
  const hit = branch(args[3]);
  const constant = proto(args[1].match(/new A\.(\w+)/)?.[1]).match(/return B\.(\w+)/)?.[1];
  const paint =
    branch(args[1]) ??
    branch(args[19]) ??
    (constant ? source.split('B.' + constant + '=new A.')[1]?.split('(')[0] : null);
  const width = Number(args[17]) || null;
  const match = agents
    .find((a) => a.displayName === agent)
    ?.abilities.find((a) => a.displayName === name && a.slot !== 'Passive');
  rows.push({
    agent,
    portrait,
    name,
    id: Number(args[5]),
    icon,
    image,
    hit,
    paint,
    width,
    secondary: Number(args[18]) || null,
    local: match?.displayIcon ?? null,
  });
}
assert.equal(rows.length, 122);
assert.equal(new Set(rows.map((x) => x.id)).size, 122);
const painters = source.split('aQr(a,b){var s,r=null')[1].split('default')[0];
const maps = [
  ...source.matchAll(/new A\.hV\("assets\/images\/maps\/\w+.webp",!(\d),([\d.]+),(\d+),"(\w+)"\)/g),
].map(([, flag, scale, index, name]) => {
  const painter = painters.match(new RegExp('case ' + index + ':s=new A\\.(\\w+)'))[1];
  return { name, scale: Number(scale), flag: flag === '0', painter };
});
assert.equal(maps.length, 13);
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(
  require.resolve('playwright-core', { paths: ['node_modules/board-check', '.'] }),
);
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage();
  const uri = (file) =>
    'data:image/' + path.extname(file).slice(1) + ';base64,' + fs.readFileSync(file).toString('base64');
  for (const agent of agents) {
    const skills = agent.abilities.filter((s) => s.slot !== 'Passive');
    const records = rows.filter((r) => r.agent === agent.displayName);
    const buttons = Object.values(overrides[agent.displayName]?.iconUrl ?? {})
      .map((url) => url.split('?')[0])
      .filter((url) => fs.existsSync('public' + url));
    const scores = await page.evaluate(
      async (urls) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 48;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const masks = await Promise.all(
          urls.map(async (url) => {
            const image = new Image();
            image.src = url;
            await image.decode();
            const buf = document.createElement('canvas');
            buf.width = image.width;
            buf.height = image.height;
            const raw = buf.getContext('2d');
            raw.drawImage(image, 0, 0);
            let x = image.width,
              y = image.height,
              u = 0,
              v = 0;
            raw.getImageData(0, 0, image.width, image.height).data.forEach((alpha, i) => {
              if (i % 4 !== 3 || alpha < 90) return;
              let col = (i >> 2) % image.width,
                row = Math.floor((i >> 2) / image.width);
              x = Math.min(x, col);
              y = Math.min(y, row);
              u = Math.max(u, col);
              v = Math.max(v, row);
            });
            ctx.clearRect(0, 0, 48, 48);
            ctx.drawImage(image, x, y, u - x + 1, v - y + 1, 0, 0, 48, 48);
            return ctx.getImageData(0, 0, 48, 48).data.filter((_, i) => i % 4 === 3);
          }),
        );
        return masks.slice(4).map((mask) =>
          masks.slice(0, 4).map((other) => {
            let a = 0,
              b = 0;
            mask.forEach((v, i) => {
              a += Math.min(v, other[i]);
              b += Math.max(v, other[i]);
            });
            return a / b;
          }),
        );
      },
      [
        ...skills.map((s) => uri('public' + s.displayIcon)),
        ...records.map((r) => uri(path.join(root, 'assets/assets/images/agents', r.icon))),
        ...buttons.map((url) => uri('public' + url)),
      ],
    );
    buttons.forEach((url, i) => {
      const overlaps = scores[records.length + i];
      const best = Math.max(...overlaps);
      const target = skills[overlaps.indexOf(best)];
      if (best >= 0.75) target.button = url;
    });
    records.forEach((r, i) => {
      const best = Math.max(...scores[i]);
      const candidate = skills[scores[i].indexOf(best)];
      r.overlap = Number(best.toFixed(3));
      r.candidate = candidate.displayIcon;
      if (best > 0.78 && (!r.local || r.local === candidate.displayIcon)) r.local = candidate.displayIcon;
      else r.review = candidate.displayName;
    });
  }
} finally {
  await browser.close();
}

import { buildMap } from './valoplantMap.mjs';
const out = 'public/valoplant';
fs.mkdirSync(out + '/maps', { recursive: true });
for (const map of maps) {
  const svg = buildMap(proto(map.painter));
  fs.writeFileSync(out + '/maps/' + map.name + '.svg', svg);
}
const bend = source.match(/g=o\/\(([0-9.]+)\*a.e\*([0-9.]+)\)/);
const pathId = Number(source.match(/if\(b===(\d+)\)\{s=A.e[^}]+?\.aFa\(B\.b7/s)?.[1]);
assert(pathId === 192 && bend);
for (const r of rows) {
  const code = proto(r.paint);
  const rect = code.match(/new A.Q\(r\*([.\d]+),0,r\*([.\d]+),b.b\*([.\d]+)\)/);
  const centered = code.match(/A.dV\(new A.a\(r\*0.5,q\*([.\d]+)\),q\*([.\d]+),r\*([.\d]+)\)/);
  r.geometry = null;
  if (r.id === pathId) r.geometry = { kind: 'curve', length: +bend[1], turn: +bend[2] };
  else if (code.includes('r/2,s)') && code.includes('a.bE(new A.a(q,q)')) r.geometry = { kind: 'circle' };
  else if (code.includes('o=47/p')) r.geometry = { kind: 'parallel' };
  else if (code.includes('p=r/2-49.07/q')) r.geometry = { kind: 'fault' };
  else if (code.includes('l=m+p*0.003/n')) r.geometry = { kind: 'wire' };
  else if (r.image) r.geometry = { kind: 'image' };
  else if (!r.width) continue;
  else if (code.includes('A.b4z(')) r.geometry = { kind: 'wall', full: code.includes('new A.a(') };
  else if (code.includes('r*0.079356/1.5')) r.geometry = { kind: 'cross' };
  else if (rect)
    r.geometry = { kind: 'rect', width: +rect[2] - rect[1], height: +rect[3], offset: +rect[3] / 2 };
  else if (centered)
    r.geometry = { kind: 'rect', width: +centered[3], height: +centered[2], offset: +centered[1] };
  else if (code.includes('new A.KB(A.cQ(new A.a(r,q),r),-2.0943951023931953,1.0471975511965976'))
    r.geometry = { kind: 'sector' };
  else if (code.includes('r=r/2*0.184874')) r.geometry = { kind: 'circle', factor: 0.184874 };
  else if (code.includes('q.h(new A.ab(r*0.48,0))'))
    r.geometry = { kind: 'polygon', points: '48,0 46,2 46,46 54,46 54,2 52,0' };
  else if (code.includes('n=q/2') && code.includes('a.bE(o,n,s)')) r.geometry = { kind: 'circle' };
  else if (
    r.hit === 'eG' ||
    code.includes('r/=2\na.bE(new A.a(o,o),r,') ||
    code.includes('r*=0.5\na.bE(new A.a(r,r),r,')
  )
    r.geometry = { kind: 'circle' };
}
for (const file of new Set(rows.flatMap((r) => [r.icon, r.image, r.portrait]).filter(Boolean))) {
  assert(/^[a-z0-9_]+\/[a-zA-Z0-9_]+\.(webp|png)$/.test(file));
  fs.mkdirSync(path.dirname(out + '/' + file), { recursive: true });
  fs.copyFileSync(path.join(root, 'assets/assets/images/agents', file), out + '/' + file);
}
for (const a of agents) {
  const group = rows.filter((r) => r.agent === a.displayName);
  const left = a.abilities.filter(
    (s) => s.slot !== 'Passive' && !group.some((r) => r.local === s.displayIcon),
  );
  const unpaired = group.filter((r) => !r.local);
  if (left.length === 1 && unpaired.length === 1 && left[0].displayIcon === unpaired[0].candidate) {
    unpaired[0].local = left[0].displayIcon;
    unpaired[0].provisional = true;
  }
}
for (const row of rows) {
  const local = agents
    .find((a) => a.displayName === row.agent)
    .abilities.find((s) => s.displayIcon === row.local);
  row.button = local?.button ?? null;
}
console.log(
  'button matches',
  rows.filter((r) => r.button).length,
  rows.filter((r) => ['盖可', '钢锁', '海神', '不死鸟'].includes(r.agent)).map((r) => [r.name, r.button]),
);
console.log(
  'Review',
  rows.filter((r) => r.width && !r.geometry).map((r) => r.name),
);
fs.writeFileSync('src/valoplant/catalog.json', JSON.stringify({ maps, rows }, null, 2) + '\n');
const linked = rows.filter((row) => row.local);
assert.equal(new Set(linked.map((r) => r.local)).size, 120);
assert.equal(new Set(rows.map((r) => r.icon)).size, 122);
const summary = [
  '# ValoPlant Local 0.4.4 技能与地图核对表',
  '',
  '本地战术板使用实体 ID 对应的原版图标和绘制参数。项目技能名与槽位只用于核对。图标相似度按去除透明边缘后的透明度交并比计算，不能单独证明技能相同。',
  '',
  '共 ' +
    agents.length +
    ' 名英雄、' +
    linked.length +
    ' 个项目技能。另有 ' +
    rows
      .filter((r) => !r.local)
      .map((r) => r.agent + '「' + r.name + '」')
      .join('、') +
    '。' +
    rows.filter((r) => r.geometry).length +
    ' 条实体有绘制规则，另 ' +
    rows.filter((r) => !r.geometry).length +
    ' 条仅显示图标。仅图标表示本次未提取到可用范围，不能据此推断游戏没有范围。',
  '',
  '标为待核对的条目存在低相似度、名称冲突或额外变体。海神「爆泉」对「怒涛」仅为候选关系。尚未逐项完成原版画面对照、游戏内实测或历史点位校准。地图使用主要矢量轮廓和项目配色，局部曲线、动态机关与文字标注尚未完整复现。',
  '',
  '## 复现',
  '',
  '在仓库根目录执行以下命令。浏览器检查使用本机 Edge。',
  '',
  '~~~powershell',
  'npm.cmd install --prefix node_modules/board-check --no-audit --no-fund --ignore-scripts playwright-core',
  'node scripts/extract-valoplant.mjs',
  'node scripts/calibrate-valoplant.cjs',
  'npm.cmd run build',
  'node scripts/check-valoplant.cjs',
  'node scripts/check-skill-map.cjs',
  'node scripts/check-skill-integration.cjs',
  '~~~',
  '',
  '## 地图',
  '',
  '|地图|绘制器|缩放系数|',
  '|---|---|---|',
  ...maps.map((m) => '|' + [m.name, m.painter, m.scale].join('|') + '|'),
  '',
  '## 实体',
  '',
  '|英雄|ID|原版名|项目名|槽位|图标相似度|绘制分支|范围|尺寸系数|核对|',
  '|---|---|---|---|---|---|---|---|---|---|',
  ...rows.map((r) => {
    const local = agents
      .find((a) => a.displayName === r.agent)
      .abilities.find((s) => s.displayIcon === r.local);
    return (
      '|' +
      [
        r.agent,
        r.id,
        r.name,
        local?.displayName ?? '—',
        local?.slot ?? '—',
        r.overlap,
        r.paint ?? r.image ?? '—',
        r.geometry?.kind ?? '仅图标',
        r.width ?? r.geometry?.length ?? '—',
        r.review ? '待核对' : '自动匹配',
      ].join('|') +
      '|'
    );
  }),
];
fs.writeFileSync('docs/dev/ValoPlant核对表.md', summary.join('\n') + '\n');
