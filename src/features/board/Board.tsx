import React, { useRef, useState } from 'react';
import { SkillArea, extendWave, lookup, type Point } from '../../valoplant/SkillArea';
import catalog from '../../valoplant/catalog.json';
import { useDraft, type Mark } from './useDraft';
import { CUSTOM_MAP_URLS, translateMapName } from '../../constants/maps';

import '../../board.css';
const maps = Object.keys(CUSTOM_MAP_URLS) as (keyof typeof CUSTOM_MAP_URLS)[];
const agents = Array.from(new Set(catalog.rows.map((r) => r.agent))).map((displayName) => {
  const abilities = catalog.rows
    .filter((row) => row.agent === displayName)
    .map((row) => ({ ...row, displayName: row.name, displayIcon: '/valoplant/' + row.icon }));
  return { displayName, displayIcon: '/valoplant/' + abilities[0].portrait, abilities };
});
const tools = ['英雄', '技能', '移动', '转向', '直线', '箭头', '圆形', '矩形', '删除'];
export function Board() {
  const [map, setMap] = useState(maps[0]);
  return <Workspace key={map} map={map} setMap={setMap} />;
}
function Workspace({
  map,
  setMap,
}: {
  map: (typeof maps)[number];
  setMap: (map: (typeof maps)[number]) => void;
}) {
  const [overview, setOverview] = useState(false);
  const [side, setSide] = useState<'attack' | 'defense'>('attack');
  const [agent, setAgent] = useState(agents[0]);
  const [slot, setSlot] = useState(0);
  const [tool, setTool] = useState('英雄');
  const [step, setStep] = useState(0);
  const scale = catalog.maps.find((item) => item.name === map.toLowerCase())!.scale;
  const { pages, setPages } = useDraft();
  const skill = agent.abilities?.[slot];
  const matches = pages.flatMap((page, index) =>
    page.now
      .filter((m) => m.tool === '技能' && m.icon === skill?.displayIcon)
      .map((m) => ({ ...m, step: index })),
  );
  const flip = (n: number) => (side === 'attack' ? n : 1000 - n);
  const [drag, setDrag] = useState<{ start: Point; index: number; id: number; preview: Mark[] }>();
  const h = pages[step];
  const update = (next: typeof h) => setPages(pages.map((page, i) => (i === step ? next : page)));
  const commit = (now: Mark[]) => update({ past: [...h.past.slice(-79), h.now], now, future: [] });
  const canvas = useRef<SVGSVGElement>(null);
  const [ghost, setGhost] = useState<Point>();
  function avatarDrop(e: React.PointerEvent<HTMLButtonElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !canvas.current) return;
    setGhost(undefined);
    const box = canvas.current.getBoundingClientRect();
    const x = ((e.clientX - box.left) * 1000) / box.width,
      y = ((e.clientY - box.top) * 1000) / box.height;
    if (x < 0 || x > 1000 || y < 0 || y > 1000) return;
    const point = { x: flip(x), y: flip(y) };
    commit([...h.now, { ...point, end: point, tool: '英雄', icon: agent.displayIcon }]);
  }
  function location(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const coord = (v: number) => Math.max(0, Math.min(1000, v * 1000));
    return { x: flip(coord((e.clientX - r.left) / r.width)), y: flip(coord((e.clientY - r.top) / r.height)) };
  }
  function down(e: React.PointerEvent<SVGSVGElement>) {
    if (overview || !e.isPrimary || e.button !== 0) return;
    const start = location(e);
    const index = Number((e.target as Element).closest('[data-index]')?.getAttribute('data-index') ?? -1);
    if (tool === '删除') {
      if (index >= 0) commit(h.now.filter((_, i) => i !== index));
      return;
    }
    if (tool === '移动' && index < 0) return;
    if (tool === '转向' && h.now[index]?.tool !== '技能') return;
    const icon = (tool === '英雄' ? agent.displayIcon : agent.abilities?.[slot]?.displayIcon) ?? '';
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      start,
      index,
      id: e.pointerId,
      preview: ['移动', '转向'].includes(tool)
        ? h.now
        : [
            ...h.now,
            {
              ...start,
              end: start,
              tool,
              icon,
              ...(tool === '技能' ? { path: [start], angle: side === 'attack' ? 0 : 180 } : {}),
            },
          ],
    });
  }
  function move(e: React.PointerEvent<SVGSVGElement>, finish = false) {
    if (!drag || drag.id !== e.pointerId) return;
    const p = location(e);

    const preview = drag.preview.map((m, i) => {
      if (tool === '转向') {
        if (i !== drag.index) return m;
        const base = h.now[i],
          dx = p.x - base.x,
          dy = p.y - base.y;
        if (Math.hypot(dx, dy) < 5) return m;
        const angle = 90 + (Math.atan2(dy, dx) * 180) / Math.PI;
        const rad = ((angle - (base.angle ?? 0)) * Math.PI) / 180;
        const path = base.path?.map((q) => ({
          x: m.x + (q.x - m.x) * Math.cos(rad) - (q.y - m.y) * Math.sin(rad),
          y: m.y + (q.x - m.x) * Math.sin(rad) + (q.y - m.y) * Math.cos(rad),
        }));
        return { ...base, angle, path };
      }
      if (tool === '移动') {
        const base = h.now[i];
        if (i !== drag.index) return m;
        const delta = (a: number, b: number, d: number) =>
          Math.max(-Math.min(a, b), Math.min(1000 - Math.max(a, b), d));
        const dx = delta(base.x, base.end.x, p.x - drag.start.x),
          dy = delta(base.y, base.end.y, p.y - drag.start.y);
        const shift = (q: Point) => ({ x: q.x + dx, y: q.y + dy });
        return { ...base, ...shift(base), end: shift(base.end), path: base.path?.map(shift) };
      }
      if (i === h.now.length && tool === '技能') {
        const g = lookup(m.icon)?.geometry;
        if (g?.kind === 'curve' && g.length && g.turn)
          return { ...m, path: extendWave(m.path ?? [m], p, 1000 * scale * g.length, g.turn) };
        const dx = p.x - m.x,
          dy = p.y - m.y;
        return Math.hypot(dx, dy) > 5 ? { ...m, angle: 90 + (Math.atan2(dy, dx) * 180) / Math.PI } : m;
      }
      return i === h.now.length ? { ...m, ...(['英雄', '技能'].includes(tool) ? p : {}), end: p } : m;
    });
    if (finish) {
      commit(preview);
      setDrag(undefined);
    } else setDrag({ ...drag, preview });
  }
  return (
    <main>
      <header>
        <strong>
          VALPOINT <small>v2.0</small>
        </strong>{' '}
        战术板
        <select
          aria-label="地图"
          value={map}
          onChange={(e) => {
            if (!pages.some((p) => p.now.length) || window.confirm('切换地图将清空所有步骤，继续吗？'))
              setMap(e.target.value as typeof map);
          }}
        >
          {maps.map((m) => (
            <option key={m} value={m}>
              {translateMapName(m)}
            </option>
          ))}
        </select>
        <button onClick={() => setSide(side === 'attack' ? 'defense' : 'attack')}>
          {side === 'attack' ? '进攻' : '防守'} ⇄
        </button>
        <button aria-pressed={overview} onClick={() => setOverview(!overview)}>
          {overview ? '返回战术板' : '技能地图'}
        </button>
        <span>临时战术 · 刷新或换图清空</span>
      </header>
      <aside>
        {!overview && (
          <button
            className="board-avatar"
            aria-label="拖放英雄"
            onPointerDown={(e) => {
              if (e.isPrimary && e.button === 0) {
                e.currentTarget.setPointerCapture(e.pointerId);
                setTool('英雄');
              }
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) setGhost({ x: e.clientX, y: e.clientY });
            }}
            onPointerUp={avatarDrop}
            onPointerCancel={() => setGhost(undefined)}
            onClick={() => setTool('英雄')}
          >
            <img src={agent.displayIcon} alt={agent.displayName} draggable={false} />
          </button>
        )}
        {ghost && (
          <img
            className="board-ghost"
            style={{ left: ghost.x, top: ghost.y }}
            src={agent.displayIcon}
            alt=""
          />
        )}
        <select
          aria-label="英雄"
          value={agent.displayName}
          onChange={(e) => {
            setAgent(agents[e.target.selectedIndex]);
            setSlot(0);
            setTool('英雄');
          }}
        >
          {agents.map((a) => (
            <option key={a.displayName}>{a.displayName}</option>
          ))}
        </select>
        <div>
          {agent.abilities?.map((a, i) => (
            <button
              key={i}
              title={a.displayName}
              aria-pressed={tool === '技能' && slot === i}
              onClick={() => {
                setSlot(i);
                setTool('技能');
              }}
            >
              <img src={a.displayIcon} alt={a.displayName} />
            </button>
          ))}
        </div>
        <strong>{skill?.displayName}</strong>
        {overview ? (
          <p>全部步骤中共 {matches.length} 个落点。点击图标或步骤编号返回编辑。</p>
        ) : (
          <>
            {tool === '技能' && (
              <p>
                {skill.geometry
                  ? skill.geometry.kind === 'curve'
                    ? '按住拖动绘制水墙，长度自动限制'
                    : '范围按 ValoPlant 地图比例自动绘制'
                  : '此实体暂无已核实范围'}
              </p>
            )}
            <div>
              {tools.map((t) => (
                <button key={t} aria-pressed={tool === t} onClick={() => setTool(t)}>
                  {t}
                </button>
              ))}
            </div>
            <div>
              <button
                disabled={!h.past.length}
                onClick={() =>
                  update({
                    past: h.past.slice(0, -1),
                    now: h.past[h.past.length - 1],
                    future: [h.now, ...h.future],
                  })
                }
              >
                撤销
              </button>
              <button
                disabled={!h.future.length}
                onClick={() =>
                  update({ past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) })
                }
              >
                重做
              </button>
              <button disabled={!h.now.length} onClick={() => commit([])}>
                清空本步
              </button>
            </div>
            <span>拖放英雄头像，或选工具后在地图上操作。选「转向」拖动已放置的技能可调整方向。</span>
          </>
        )}
      </aside>
      <section>
        <svg
          ref={canvas}
          viewBox="0 0 1000 1000"
          onPointerDown={down}
          onPointerMove={(e) => move(e)}
          onPointerUp={(e) => move(e, true)}
          onPointerCancel={() => setDrag(undefined)}
        >
          <image
            href={'/valoplant/maps/' + map.toLowerCase() + '.svg'}
            transform={side === 'defense' ? 'rotate(180 500 500)' : undefined}
            width="1000"
            height="1000"
          />
          <defs>
            <marker
              id="tip"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10Z" fill="#ff6475" />
            </marker>
          </defs>
          {(overview ? matches : (drag?.preview ?? h.now)).map((mark, i) => {
            const { x, y, end, tool: t, icon } = mark;
            return (
              <g
                key={i}
                transform={side === 'defense' ? 'rotate(180 500 500)' : undefined}
                onClick={() => {
                  if (overview) {
                    setStep(matches[i].step);
                    setOverview(false);
                  }
                }}
                data-index={i}
                stroke="#ff6475"
                strokeWidth="6"
                fill="#ff465528"
              >
                {t === '英雄' || t === '技能' ? (
                  <>
                    {t === '技能' && <SkillArea mark={mark} scale={scale} />}
                    <circle cx={x} cy={y} r={26} fill="transparent" stroke="none" />
                    <circle
                      cx={x}
                      cy={y}
                      r={t === '技能' ? 12 : 20}
                      fill="#111d29"
                      stroke="#63e5cc"
                      strokeWidth={1.5}
                    />
                    <g transform={side === 'defense' ? `rotate(180 ${x} ${y})` : undefined}>
                      <image
                        x={x - (t === '技能' ? 10 : 18)}
                        y={y - (t === '技能' ? 10 : 18)}
                        width={t === '技能' ? 20 : 36}
                        height={t === '技能' ? 20 : 36}
                        href={icon}
                      />
                      {overview && (
                        <text
                          x={x + 18}
                          y={y - 18}
                          fontSize="26"
                          stroke="#111d29"
                          paintOrder="stroke"
                          fill="white"
                        >
                          {matches[i].step + 1}
                        </text>
                      )}
                    </g>
                  </>
                ) : t === '圆形' ? (
                  <circle cx={x} cy={y} r={Math.hypot(end.x - x, end.y - y)} />
                ) : t === '矩形' ? (
                  <rect
                    x={Math.min(x, end.x)}
                    y={Math.min(y, end.y)}
                    width={Math.abs(end.x - x)}
                    height={Math.abs(end.y - y)}
                  />
                ) : (
                  <line
                    x1={x}
                    y1={y}
                    x2={end.x}
                    y2={end.y}
                    markerEnd={t === '箭头' ? 'url(#tip)' : undefined}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </section>
      <footer>
        {pages.map((_, i) => (
          <button
            key={i}
            disabled={overview && !matches.some((m) => m.step === i)}
            aria-pressed={!overview && i === step}
            onClick={() => {
              setStep(i);
              setOverview(false);
            }}
          >
            {i + 1}
          </button>
        ))}
      </footer>
    </main>
  );
}
