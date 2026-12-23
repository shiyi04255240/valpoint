import catalog from './catalog.json';

export type Point = { x: number; y: number };
const byIcon = new Map(catalog.rows.map((row) => ['/valoplant/' + row.icon, row]));
export const lookup = (icon: string) => byIcon.get(icon);
export function extendWave(points: Point[], target: Point, limit: number, turn: number) {
  const last = points[points.length - 1];
  const prev = points[points.length - 2];
  const dx = target.x - last.x,
    dy = target.y - last.y;
  let length = Math.hypot(dx, dy);
  if (length < 3) return points;
  let angle = Math.atan2(dy, dx);
  if (prev) {
    const heading = Math.atan2(last.y - prev.y, last.x - prev.x);
    const delta = Math.atan2(Math.sin(angle - heading), Math.cos(angle - heading));
    const max = length / (limit * turn);
    if (Math.abs(delta) > max) {
      angle = heading + Math.sign(delta) * max;
      length = Math.min(length, dx * Math.cos(angle) + dy * Math.sin(angle));
      if (length < 3) return points;
    }
  }
  const used = points.reduce(
    (total, p, i) => (i ? total + Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) : 0),
    0,
  );
  length = Math.min(limit - used, length);
  if (length < 0.001) return points;
  return [...points, { x: last.x + Math.cos(angle) * length, y: last.y + Math.sin(angle) * length }];
}
export function SkillArea({
  mark,
  scale,
}: {
  mark: Point & { icon: string; angle?: number; path?: Point[] };
  scale: number;
}) {
  const row = lookup(mark.icon);
  const g = row?.geometry;
  if (!row || !g) return null;
  if (g.kind === 'curve')
    return (
      <polyline
        data-range="curve"
        points={mark.path?.map((p) => p.x + ',' + p.y).join(' ')}
        stroke="#6bdcff"
        strokeWidth={4}
        fill="none"
        pointerEvents="none"
      />
    );
  if (!row.width) return null;
  const d = 1000 * scale * row.width,
    r = d / 2;
  function draw() {
    switch (g?.kind) {
      case 'image':
        return <image href={'/valoplant/' + row?.image} x={-r} y={-r} width={d} height={d} />;
      case 'circle':
        return <circle r={r * (g.factor ?? 1)} />;
      case 'wall':
        return <line y1={g.full ? r : 0} y2={-r} strokeWidth={6 * scale} />;
      case 'wire':
        return <line y2={-r} strokeWidth={3 * scale} />;
      case 'parallel':
        return [-1, 1].map((i) => (
          <line key={i} x1={i * 23.5 * scale} x2={i * 23.5 * scale} y2={-r} strokeWidth={6 * scale} />
        ));
      case 'fault':
        return <rect x={-24.535 * scale} y={-r} width={49.07 * scale} height={r - 48 * scale} />;
      case 'polygon':
        return (
          <polygon transform={`translate(${-r} ${-r}) scale(${d / 100})`} stroke="none" points={g.points} />
        );
      case 'rect':
        return (
          <rect
            x={(-d * g.width!) / 2}
            y={d * (g.offset! - 0.5 - g.height! / 2)}
            width={d * g.width!}
            height={d * g.height!}
          />
        );
      case 'sector':
        return (
          <path
            d={`M0 0L${-r / 2} ${(-r * Math.sqrt(3)) / 2}A${r} ${r} 0 0 1 ${r / 2} ${(-r * Math.sqrt(3)) / 2}Z`}
          />
        );
      case 'cross':
        return (
          <>
            <path d={`M${-r} ${-r}L${r} ${r}M${-r} ${r}L${r} ${-r}`} strokeWidth={d * 0.027} />
            {[-r, r].flatMap((x) =>
              [-r, r].map((y) => (
                <circle key={x + ',' + y} cx={x} cy={y} r={(d * 0.079356) / 1.5} fill="#63e5cc" />
              )),
            )}
          </>
        );
      default:
        return null;
    }
  }
  return (
    <g
      data-range={g.kind}
      transform={`translate(${mark.x} ${mark.y}) rotate(${mark.angle ?? 0})`}
      pointerEvents="none"
      stroke="#63e5cc"
      strokeWidth={2}
      fill="#40e6bf55"
    >
      {draw()}
    </g>
  );
}
