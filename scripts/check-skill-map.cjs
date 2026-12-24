const assert = require('node:assert/strict');
const { chromium } = require(
  require.resolve('playwright-core', { paths: ['node_modules/board-check', '.'] }),
);
const esbuild = require('esbuild');
(async () => {
  const { outputFiles } = await esbuild.build({
    stdin: {
      resolveDir: process.cwd(),
      loader: 'tsx',
      contents: `
import React from 'react';
import {createRoot} from 'react-dom/client';
import {SkillMap} from './src/features/skill-map/SkillMap';
import {projection,resolveSkill} from './src/features/skill-map/model';
import {CUSTOM_MAP_URLS} from './src/constants/maps';
import catalog from './src/valoplant/catalog.json';
import {LOCAL_AGENTS} from './src/data/localAgents';
window.check=()=>{
for(const {name} of catalog.maps)for(const side of ['attack','defense']){
 const map=name[0].toUpperCase()+name.slice(1);
 const {world,screen,background}=projection({map,side});
 if(background!==CUSTOM_MAP_URLS[map][side])throw Error('map '+map);
 const pt=screen({lat:215,lng:392});
 if(pt.x!==(side==='attack'?392:608)||pt.y!==(side==='attack'?785:215))throw Error('alignment '+name);
 for(const n of [0,245,500,980,1000]){
 const {x,y}=screen({lat:n,lng:1000-n});
 const pos=world(x,y);
 if(Math.abs(pos.lat-n)>.0001||Math.abs(pos.lng-1000+n)>.0001)throw Error(name);
 }
}
const gaps=[];
for(const agent of LOCAL_AGENTS.filter(a=>a.abilities.filter(b=>b.slot!=='Passive').length===4)){
 for(let abilityIndex=0;abilityIndex<4;abilityIndex++){
 if(!resolveSkill({agentName:agent.displayName,abilityIndex}))gaps.push([agent.displayName,abilityIndex]);
 }
}
const expected=[['钢锁',0,211],['钢锁',1,212],['钢锁',2,213],['不死鸟',0,61],['不死鸟',1,62],['盖可',1,202],['海神',1,192],['海神',2,193],['蝰蛇',2,113]];
for (const [agentName,abilityIndex,id] of expected) if(resolveSkill({agentName,abilityIndex})?.id!==id)gaps.push([agentName,abilityIndex,id]);
return gaps;
};
const base={agentName:'不死鸟',mapName:'Ascent',side:'attack',abilityIndex:0};
const stand={...base,id:'s',kind:'stand',pos:{lat:730,lng:380}};
const lands=Array.from({length:7},(_,i)=>({...base,id:String(i),kind:'land',title:'落点'+i,pos:{lat:i<4?520:220,lng:140+(i%4)*215},landDesc:'描述'+i}));
const links=[0,0,1,2,3,4,5].map((id,i)=>({...base,id:'l'+i,standId:'s',landId:String(id),title:'路线'+i,agentPos:stand.pos,skillPos:lands[id].pos,standImg:'/agents/universal.png',aimImg:'/agents/universal.png',landImg:'/agents/universal.png'}));
lands[5].agentName="海神"; lands[5].abilityIndex=1;
function Test({shared}){
 const [points,set]=React.useState([stand,...lands]);
 return <SkillMap scope={{map:'Ascent',side:'attack'}} links={links} points={shared?undefined:points} move={shared?undefined:(id,pos)=>{window.saved=pos;set(prev=>prev.map(p=>p.id===id?{...p,pos}:p))}} exit={()=>{}}/>
}
const root=createRoot(document.getElementById('root'));
window.start=shared=>root.render(<Test shared={shared} key={String(shared)}/>);
`,
    },
    bundle: true,
    jsx: 'automatic',
    outdir: 'tmp',
    write: false,
  });
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    for (const mobile of [false, true]) {
      const p = await browser.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1400, height: 850 },
        hasTouch: mobile,
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.setDefaultTimeout(2500);
      await p.route('http://localhost/**', (r) =>
        r.request().url() === 'http://localhost/'
          ? r.fulfill({
              contentType: 'text/html',
              body: '<style>*{box-sizing:border-box}body{margin:0}#root{display:flex;height:100vh}</style><div id="root"></div>',
            })
          : r.fulfill({ path: 'public' + decodeURIComponent(new URL(r.request().url()).pathname) }),
      );
      await p.goto('http://localhost/');
      for (const f of outputFiles)
        if (f.path.endsWith('.css')) await p.addStyleTag({ content: f.text });
        else await p.addScriptTag({ content: f.text });
      const gaps = await p.evaluate(() => window.check());
      assert.deepEqual(gaps, []);
      const mark = (i) => p.locator('.sm-land').nth(i);
      const click = async (l) => (mobile ? l.tap() : l.click());
      const btn = (t) => p.getByText(t, { exact: true });
      const count = async (s, n) => assert.equal(await p.locator(s).count(), n, s);
      for (const shared of [false, true]) {
        await p.evaluate((v) => window.start(v), shared);
        await mark(0).waitFor();
        await count('.sm-land', shared ? 6 : 7);
        await count('.sm-stand', 0);
        const normal = await mark(0).locator('image').boundingBox();
        assert(Math.abs(normal.width - 22.4) < 0.1);
        await click(mark(0));
        await count('[data-range=wall]', 1);
        const svg = p.locator('.sm-view svg');
        const icon = mark(0).locator('image');
        const before = await icon.boundingBox();
        assert(Math.abs(before.width - normal.width * 1.2) < 0.1);
        const center = (box) => [box.x + box.width / 2, box.y + box.height / 2];
        const anchor = center(before);
        await p.mouse.move(...anchor);
        await p.mouse.wheel(0, -240);
        await p.waitForFunction(() => document.querySelector('.sm-view svg').viewBox.baseVal.width < 999);
        const after = await icon.boundingBox();
        assert(after.width < before.width * 0.9);
        assert(Math.hypot(...center(after).map((x, i) => x - anchor[i])) < 2);
        const box = await svg.boundingBox();
        await p.mouse.move(box.x + 14, box.y + 22);
        await p.mouse.down();
        await p.mouse.move(box.x + 68, box.y + 42, { steps: 5 });
        await p.mouse.up();
        const moved = await icon.boundingBox();
        assert(Math.abs(moved.x - after.x - 54) < 2);
        await count('[data-range=wall]', 1);
        await p.mouse.wheel(0, 240);
        await p.waitForFunction(() => document.querySelector('.sm-view svg').viewBox.baseVal.width > 999);
        await p.getByTitle('复位地图').click();
        assert(Math.abs((await icon.boundingBox()).x - before.x) < 1);
        if (mobile) {
          const cdp = await p.context().newCDPSession(p);
          const touch = (type, xs) =>
            cdp.send('Input.dispatchTouchEvent', {
              type,
              touchPoints: xs.map((x, id) => ({ id, x: box.x + x, y: box.y + 40 })),
            });
          await touch('touchStart', [115, 215]);
          await touch('touchMove', [80, 250]);
          await touch('touchEnd', []);
          await p.waitForFunction(() => document.querySelector('.sm-view svg').viewBox.baseVal.width < 800);
          await p.getByTitle('复位地图').click();
          await cdp.detach();
        }

        await click(mark(0));
        await count('.sm-link', 1);
        await count('.sm-detail', 0);
        await click(p.locator('.sm-stand'));
        await count('.sm-detail img', 3);
        await count('.sm-detail option', 2);
        const blank = () => p.locator('svg').click({ position: { x: 10, y: 12 } });
        await blank();
        await count('.sm-detail', 0);
        await count('[data-range]', 1);
        await blank();
        await count('[data-range]', 0);
        for (let i = 0; i < 6; i++) await click(mark(i));
        await count('[data-active=true]', 5);
        assert.equal(await mark(0).getAttribute('data-active'), 'false');
        await click(btn('隐藏模式'));
        await click(mark(1));
        await count('[data-active=true]', 4);
        await click(btn('退出隐藏模式'));
        await click(mark(1));
        await count('[data-active=true]', 4);
        await click(mark(1));
        await count('[data-active=true]', 5);
        await blank();
        if (shared) {
          await count('.sm-direction', 0);
          assert.equal(await btn('移动模式').count(), 0);
          continue;
        }
        await click(mark(6));
        await count('.sm-detail', 1);
        await click(p.locator('.sm-close'));
        await blank();
        await blank();
        await click(btn('移动模式'));
        await click(mark(0));
        const drag = async (l, dx, dy) => {
          const { x, y, width, height } = await l.boundingBox();
          await p.mouse.move(x + width / 2, y + height / 2);
          await p.mouse.down();
          await p.mouse.move(x + width / 2 + dx, y + height / 2 + dy, { steps: 5 });
          await p.mouse.up();
        };
        await drag(p.locator('.sm-direction'), 38, 10);
        const pos = await p.evaluate(() => window.saved);
        assert.equal(pos.lng, 140);
        assert.equal(pos.lat, 520);
        assert(Number.isFinite(pos.angle));
        await drag(mark(0), 20, 10);
        const next = await p.evaluate(() => window.saved);
        assert(next.lng > 140);
        assert.equal(next.angle, pos.angle);
        await blank();
        await click(mark(5));
        await drag(p.locator('.sm-direction'), 55, -24);
        const curve = await p.evaluate(() => window.saved);
        assert(curve.waveOffsets.length > 2);
        assert.equal(curve.lng, 355);
        const len = await p.locator('[data-range=curve]').evaluate((e) => e.getTotalLength());
        assert(len > 0 && len <= 375 * 1.19 + 0.01);
        await drag(mark(5), 20, 10);
        assert.deepEqual(await p.evaluate(() => window.saved.waveOffsets), curve.waveOffsets);
      }
      assert.deepEqual(errors, []);
      console.log('PASS', mobile ? 'mobile' : 'desktop');
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
