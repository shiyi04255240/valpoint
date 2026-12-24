import { useMemo, useReducer, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { SkillArea, extendWave } from '../../valoplant/SkillArea';
import { getLineupIdsBetween } from '../../utils/lineupGraph';
import { initial, projection, reduce, resolveSkill, scopedGraph } from './model';
import { SkillDetails } from './SkillDetails';
import type { Scope } from './model';
import type { PointGroup } from '../../utils/lineupGraph';
import type { BaseLineup, LineupPoint, LineupPosition } from '../../types/lineup';
import { useMapViewport } from './useMapViewport';
import './skillMap.css';

type Props = {
  scope: Scope;
  links: BaseLineup[];
  points?: LineupPoint[];
  move?: (id: string, pos: LineupPosition) => void;
  exit: () => void;
  children: ReactNode;
};
type Drag = {
  land: PointGroup;
  pointer: number;
  rotate: boolean;
  time: number;
  x: number;
  y: number;
  pos?: LineupPosition;
};
export function SkillMap({ scope, links, points, move, exit, children }: Props) {
  const [state, send] = useReducer(reduce, initial);

  const [preview, setPreview] = useState<{ id: string; pos: LineupPosition }>();
  const drag = useRef<Drag>();
  const canvas = useRef<SVGSVGElement>(null);
  const viewport = useMapViewport(canvas);
  const { map, agent, side, author } = scope;
  const data = useMemo(
    () => scopedGraph({ map, agent, side, author }, links, points),
    [map, agent, side, author, links, points],
  );
  const { graph } = data;
  const skills = useMemo(
    () => new Map(graph.lands.map((land) => [land.key, resolveSkill(land)])),
    [graph],
  );
  const projectionMap = projection(scope);
  if (!projectionMap)
    return (
      <div className="sm-root">
        <button onClick={exit}>返回点位地图</button>当前地图暂无技能底图
      </div>
    );
  const { screen, world, source, rotation, background, fit } = projectionMap;
  const position = (group: PointGroup) => (preview?.id === group.key ? preview.pos : group.pos);
  const lands = graph.lands.map((land) => {
    const skill = skills.get(land.key);
    const pos = position(land);
    const center = screen(pos);
    return {
      land,
      skill,
      icon: skill ? '/valoplant/' + skill.icon : land.icon,
      active: state.active.includes(land.key),
      hidden: state.hidden.includes(land.key),
      angle: (pos.angle ?? 0) + rotation,
      path: Array.isArray(pos.waveOffsets)
        ? pos.waveOffsets.map((offset) => ({
            x: center.x + (rotation ? -offset.x : offset.x) / fit,
            y: center.y + (rotation ? -offset.y : offset.y) / fit,
          }))
        : undefined,
      ...center,
    };
  });
  const expanded = state.expanded.map((id) => graph.groups[id]).filter(Boolean);
  const stands = [...new Set(expanded.flatMap((l) => l.linkedKeys))]
    .map((id) => graph.groups[id])
    .filter(Boolean);
  const choose = (stand: PointGroup, targets: PointGroup[]) =>
    send({
      type: 'detail',
      detail: {
        lands: targets.map((t) => t.key),
        routes: targets.flatMap((t) => getLineupIdsBetween(graph, stand.key, t.key)),
      },
    });
  function pointer(e: PointerEvent) {
    const matrix = canvas.current!.getScreenCTM()!;
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
  }
  function start(e: PointerEvent<SVGGElement>, land: PointGroup, rotate = false) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { land, pointer: e.pointerId, rotate, time: e.timeStamp, x: e.clientX, y: e.clientY };
  }
  function update(e: PointerEvent) {
    const d = drag.current;
    if (
      !d ||
      d.pointer !== e.pointerId ||
      !move ||
      state.mode === 'hide' ||
      state.hidden.includes(d.land.key)
    )
      return;
    if (!d.pos && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    if (state.mode !== 'move' && e.timeStamp - d.time < 450) return;
    const { x, y } = pointer(e),
      center = screen(d.land.pos);
    const geometry = skills.get(d.land.key)?.geometry;
    if (d.rotate && geometry?.kind === 'curve' && geometry.length && geometry.turn) {
      const direction = rotation ? -fit : fit;
      const offset = { x: direction * (x - center.x), y: direction * (y - center.y) };
      const waveOffsets = extendWave(
        d.pos?.waveOffsets ?? [{ x: 0, y: 0 }],
        offset,
        1000 * source.scale * geometry.length,
        geometry.turn,
      );
      if (waveOffsets.length < 2) return;
      d.pos = {
        ...d.land.pos,
        waveOffsets,
        angle: ((Math.atan2(waveOffsets[1].y, waveOffsets[1].x) * 180) / Math.PI + 450) % 360,
      };
      setPreview({ id: d.land.key, pos: d.pos });
      return;
    }
    const next = d.rotate
      ? {
          ...d.land.pos,
          angle: ((Math.atan2(y - center.y, x - center.x) * 180) / Math.PI + 450 - rotation) % 360,
        }
      : { ...d.land.pos, ...world(x, y) };
    if ([next.lat, next.lng].some((v) => !Number.isFinite(v) || v < 0 || v > 1000)) return;
    if (!d.pos) send({ type: 'focus', id: d.land.key });
    d.pos = next;
    setPreview({ id: d.land.key, pos: next });
  }
  function finish(e: PointerEvent) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    update(e);
    drag.current = undefined;
    setPreview(undefined);
    if (d.pos) move?.(d.land.key, d.pos);
    else if (!d.rotate && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6)
      send({ type: 'land', land: d.land });
  }
  const detail = state.detail;
  const wave = lands.find((l) => l.active && l.skill?.geometry?.kind === 'curve');
  return (
    <div className="sm-root">
      <div className="sm-main">
        <div className="sm-bar">
          <button onClick={exit}>点位地图</button>
          <button aria-pressed="true">技能地图</button>
          <button aria-pressed={state.mode === 'hide'} onClick={() => send({ type: 'mode', mode: 'hide' })}>
            {state.mode === 'hide' ? '退出隐藏模式' : '隐藏模式'}
          </button>
          {move && (
            <button aria-pressed={state.mode === 'move'} onClick={() => send({ type: 'mode', mode: 'move' })}>
              {state.mode === 'move' ? '退出移动模式' : '移动模式'}
            </button>
          )}
          {children}
        </div>
        <div
          className="sm-view"
          onClick={(e) => {
            if (e.target === e.currentTarget) send({ type: 'blank' });
          }}
        >
          <svg
            ref={canvas}
            viewBox={viewport.viewBox}
            onPointerDown={viewport.start}
            onPointerMove={(e) => {
              viewport.pan(e);
              update(e);
            }}
            onPointerUp={(e) => {
              if (viewport.end(e)) send({ type: 'blank' });
              finish(e);
            }}
            onPointerCancel={(e) => {
              viewport.end(e);
              if (drag.current?.pointer !== e.pointerId) return;
              drag.current = undefined;
              setPreview(undefined);
            }}
          >
            <image href={background} width="1000" height="1000" pointerEvents="none" />
            {lands.map(
              ({ land, icon, x, y, angle, active, path }) =>
                active &&
                icon && (
                  <SkillArea key={land.key} scale={source.scale / fit} mark={{ icon, x, y, angle, path }} />
                ),
            )}
            {expanded.flatMap((land) =>
              land.linkedKeys.map((id) => {
                const stand = graph.groups[id],
                  a = screen(position(land)),
                  b = screen(stand.pos);
                return (
                  <g key={land.key + id} onClick={() => choose(stand, [land])} className="sm-link">
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="#f4cc73"
                      strokeWidth={3 / viewport.zoom}
                    />
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="transparent"
                      strokeWidth={18 / viewport.zoom}
                    />
                  </g>
                );
              }),
            )}
            {stands.map((stand) => {
              const { x, y } = screen(stand.pos);
              return (
                <g
                  className="sm-stand"
                  transform={`translate(${x} ${y}) scale(${viewport.markerScale}) translate(${-x} ${-y})`}
                  key={stand.key}
                  onClick={() =>
                    choose(
                      stand,
                      expanded.filter((l) => l.linkedKeys.includes(stand.key)),
                    )
                  }
                >
                  <circle cx={x} cy={y} r={15} fill="#253749" stroke="#f4cc73" strokeWidth={2} />
                  {stand.icon ? (
                    <image x={x - 14} y={y - 14} width={28} height={28} href={stand.icon} />
                  ) : (
                    <text x={x} y={y + 5} fill="white" textAnchor="middle" fontSize={15}>
                      站
                    </text>
                  )}
                </g>
              );
            })}
            {lands.map(({ land, skill, icon, active, hidden, x, y, angle }) => {
              const badge = land.label || (land.linkedKeys.length > 1 ? land.linkedKeys.length : null);
              return (
                <g
                  key={land.key}
                  transform={`translate(${x} ${y}) scale(${viewport.markerScale})`}
                  opacity={hidden ? 0.26 : !active && state.active.length ? 0.43 : 1}
                >
                  <g
                    className="sm-land"
                    role="button"
                    tabIndex={0}
                    aria-label={land.agentName + ' ' + (skill?.name || land.title || '落点')}
                    aria-pressed={active}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        send({ type: 'land', land });
                      }
                    }}
                    data-id={land.key}
                    data-active={active}
                    transform={hidden ? 'scale(.64)' : active ? 'scale(1.2)' : undefined}
                    onPointerDown={(e) => start(e, land)}
                  >
                    <title>
                      {land.agentName} · {skill?.name || land.title || '落点'}
                    </title>
                    <circle r={viewport.hitRadius / viewport.markerScale} fill="transparent" />
                    <circle
                      r={15}
                      fill="#1f2326"
                      stroke={active ? '#53efd0' : '#c6ced7'}
                      strokeWidth={2}
                    />
                    {icon ? (
                      <image href={icon} x={-11.2} y={-11.2} width={22.4} height={22.4} />
                    ) : (
                      <text fill="white" textAnchor="middle" y={5} fontSize={16}>
                        ?
                      </text>
                    )}
                    {badge && (
                      <>
                        <circle cx={13} cy={-13} r={9} fill="#bc3245" />
                        <text fill="white" textAnchor="middle" x={13} y={-8.5} fontSize={13}>
                          {badge}
                        </text>
                      </>
                    )}
                  </g>
                  {active && move && state.mode === 'move' && skill?.geometry && (
                    <g transform={`rotate(${angle})`}>
                      <path d="M0 -19V-46" stroke="#fff" strokeWidth={3} pointerEvents="none" />
                      <circle
                        className="sm-direction"
                        r={15}
                        cy={-47}
                        fill="#ffc96b"
                        stroke="#172431"
                        strokeWidth={4}
                        onPointerDown={(e) => start(e, land, true)}
                      />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <div className="sm-foot">
          <span>
            {wave && !wave.path?.length
              ? move
                ? '进入移动模式，拖动黄点绘制水墙'
                : '未记录水墙路径'
              : !lands.length
                ? '当前选择暂无落点'
                : state.mode === 'move'
                  ? '拖动图标移动，拖动黄点旋转'
                  : state.mode === 'hide'
                    ? '点按落点隐藏，退出后点按恢复'
                    : '点按显示范围，再次点按展开站位'}
          </span>
          <button onClick={() => viewport.zoomBy(1 / 1.3)} aria-label="缩小">
            −
          </button>
          <button title="复位地图" onClick={viewport.reset}>
            {Math.round(viewport.zoom * 100)}%
          </button>
          <button onClick={() => viewport.zoomBy(1.3)} aria-label="放大">
            +
          </button>
        </div>
      </div>
      <div className={'sm-side' + (detail ? ' sm-open' : '')}>
        {detail && (
          <SkillDetails
            key={JSON.stringify(detail)}
            routes={data.routes.filter((l) => detail.routes.includes(l.id))}
            solo={detail.routes.length ? undefined : data.points?.find((p) => p.id === detail.lands[0])}
            close={() => send({ type: 'detail' })}
          />
        )}
      </div>
    </div>
  );
}
